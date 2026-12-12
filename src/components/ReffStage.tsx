import { useEffect, useRef, useState } from 'react';
import { type ReffSnapshot } from '../utils/navigationMath';
import {
  computeSceneCamera2D,
  computeSceneEnvelope,
  UI_SCENE_WINDOWS,
  type UiLirikSceneId,
} from '../utils/uiLirikEngine';
import {
  ChatScene,
  MapsScene,
  SettingsScene,
  SpotifyScene,
} from './UiScenesPart1';
import {
  AppleMusicScene,
  EditorScene,
  WordPadScene,
  XScene,
} from './UiScenesPart2';

interface ReffStageProps {
  snapshot: ReffSnapshot;
  isPlaying: boolean;
  renderMode?: boolean;
}

function renderSceneById(id: UiLirikSceneId, clipTime: number) {
  switch (id) {
    case 'maps':
      return <MapsScene clipTime={clipTime} />;
    case 'spotify':
      return <SpotifyScene clipTime={clipTime} />;
    case 'settings':
      return <SettingsScene clipTime={clipTime} />;
    case 'chat':
      return <ChatScene clipTime={clipTime} />;
    case 'x':
      return <XScene clipTime={clipTime} />;
    case 'editor':
      return <EditorScene clipTime={clipTime} />;
    case 'wordpad':
      return <WordPadScene clipTime={clipTime} />;
    case 'applemusic':
      return <AppleMusicScene clipTime={clipTime} />;
  }
}

export function ReffStage({
  snapshot,
  isPlaying,
  renderMode = false,
}: ReffStageProps) {
  const { clipTime, activeCue } = snapshot;
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [stageScale, setStageScale] = useState(renderMode ? 1 : 0.6);

  useEffect(() => {
    if (renderMode) {
      setStageScale(1);
      return;
    }
    const el = hostRef.current;
    if (!el) return;

    const updateScale = () => {
      const w = el.clientWidth;
      if (w > 0) {
        setStageScale(w / 1080);
      }
    };
    updateScale();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateScale);
      ro.observe(el);
      return () => ro.disconnect();
    }
  }, [renderMode]);

  const activeWindow =
    UI_SCENE_WINDOWS.find(
      (w) => clipTime >= w.start && clipTime <= w.end
    ) ?? UI_SCENE_WINDOWS[0];

  return (
    <div
      ref={hostRef}
      className="relative w-full h-full overflow-hidden bg-[#07080d]"
      data-testid={`ui-scene-${activeWindow.id}`}
      data-playing={isPlaying ? 'true' : 'false'}
      data-render-mode={renderMode ? 'true' : 'false'}
      data-cue-id={activeCue.id}
    >
      {/* Hidden semantic mirror of current lyric line for accessibility & DOM testing */}
      <h2 className="sr-only">{activeCue.lyric}</h2>

      {/* Native 1080x1080 coordinate canvas scaled proportionally to fit 1:1 stage */}
      <div
        className="absolute top-0 left-0 w-[1080px] h-[1080px] overflow-hidden bg-[#07080d]"
        style={{
          transform: renderMode ? 'none' : `scale(${stageScale.toFixed(6)})`,
          transformOrigin: 'top left',
        }}
      >
        {UI_SCENE_WINDOWS.map((win) => {
          const env = computeSceneEnvelope(win, clipTime);
          if (!env.visible) return null;

          const cam = computeSceneCamera2D(win.id, clipTime);
          const camTransform = `translate3d(${cam.tx.toFixed(2)}px, ${cam.ty.toFixed(
            2
          )}px, 0px) scale(${cam.scale.toFixed(4)}) rotateZ(${cam.rotateZ.toFixed(2)}deg)`;

          return (
            <div
              key={win.id}
              data-ui-layer={win.id}
              className="stage-1080-layer absolute inset-0"
              style={{
                opacity: env.opacity,
                filter:
                  env.blurPx > 0.05 ? `blur(${env.blurPx.toFixed(2)}px)` : 'none',
                transform: camTransform,
                zIndex: win.index + 1,
              }}
            >
              {renderSceneById(win.id, clipTime)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
