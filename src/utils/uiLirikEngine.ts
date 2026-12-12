import { clamp, lerp } from './navigationMath';

export type UiLirikSceneId =
  | 'maps'
  | 'spotify'
  | 'settings'
  | 'chat'
  | 'x'
  | 'editor'
  | 'wordpad'
  | 'applemusic';

export interface UiSceneWindow {
  index: number;
  id: UiLirikSceneId;
  title: string;
  start: number;
  end: number;
  cueIds: string[];
}

export interface Camera2DPose {
  tx: number;
  ty: number;
  scale: number;
  rotateZ: number;
}

export interface SceneEnvelope {
  visible: boolean;
  opacity: number;
  blurPx: number;
  localTime: number;
  progress: number;
}

export const CROSSFADE_SEC = 0.38;

export const UI_SCENE_WINDOWS: UiSceneWindow[] = [
  {
    index: 0,
    id: 'maps',
    title: 'Google Maps Dark Mode',
    start: 0.0,
    end: 13.45,
    cueIds: ['cue-0', 'cue-1', 'cue-2', 'cue-3'],
  },
  {
    index: 1,
    id: 'spotify',
    title: 'Spotify Player & Synced Lyrics',
    start: 13.45,
    end: 21.95,
    cueIds: ['cue-4', 'cue-5', 'cue-6'],
  },
  {
    index: 2,
    id: 'settings',
    title: 'iOS Settings Dark Mode',
    start: 21.95,
    end: 30.65,
    cueIds: ['cue-7', 'cue-8'],
  },
  {
    index: 3,
    id: 'chat',
    title: 'Chat / DM Dark Mode',
    start: 30.65,
    end: 35.6,
    cueIds: ['cue-9', 'cue-10'],
  },
  {
    index: 4,
    id: 'x',
    title: 'X / Twitter Dark Mode',
    start: 35.6,
    end: 43.75,
    cueIds: ['cue-11', 'cue-12'],
  },
  {
    index: 5,
    id: 'editor',
    title: 'Video Editor & Spline Graph',
    start: 43.75,
    end: 51.75,
    cueIds: ['cue-13', 'cue-14'],
  },
  {
    index: 6,
    id: 'wordpad',
    title: 'Retro WordPad on Modern Desktop',
    start: 51.75,
    end: 56.45,
    cueIds: ['cue-15', 'cue-16'],
  },
  {
    index: 7,
    id: 'applemusic',
    title: 'Deep Crimson Apple Music Lyrics',
    start: 56.45,
    end: 67.0,
    cueIds: ['cue-17', 'cue-18'],
  },
];

export function smootherstep(edge0: number, edge1: number, x: number): number {
  if (edge1 === edge0) return x >= edge1 ? 1 : 0;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

export function easeOutBack(t: number): number {
  const x = clamp(t, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function computeSceneEnvelope(
  scene: UiSceneWindow,
  clipTime: number
): SceneEnvelope {
  const halfFade = CROSSFADE_SEC * 0.5;
  const hasPrev = scene.index > 0;
  const hasNext = scene.index < UI_SCENE_WINDOWS.length - 1;

  const visStart = hasPrev ? scene.start - halfFade : scene.start;
  const visEnd = hasNext ? scene.end + halfFade : scene.end;

  if (clipTime < visStart - 0.001 || clipTime > visEnd + 0.001) {
    return {
      visible: false,
      opacity: 0,
      blurPx: 0,
      localTime: clipTime - scene.start,
      progress: 0,
    };
  }

  let opacity = 1;
  if (hasPrev && clipTime < scene.start + halfFade) {
    opacity = Math.min(
      opacity,
      smootherstep(scene.start - halfFade, scene.start + halfFade, clipTime)
    );
  }
  if (hasNext && clipTime > scene.end - halfFade) {
    opacity = Math.min(
      opacity,
      1 - smootherstep(scene.end - halfFade, scene.end + halfFade, clipTime)
    );
  }

  // Light transition blur: 0px at hold, up to 6px right at transition edges
  const blurPx = clamp((1 - opacity) * 6, 0, 6);
  const dur = Math.max(0.001, scene.end - scene.start);
  const progress = clamp((clipTime - scene.start) / dur, 0, 1);

  return {
    visible: opacity > 0.004,
    opacity,
    blurPx,
    localTime: clipTime - scene.start,
    progress,
  };
}

interface CameraKeyframe {
  t: number;
  tx: number;
  ty: number;
  scale: number;
  rotateZ: number;
}

function interpolateKeyframes(keyframes: CameraKeyframe[], t: number): Camera2DPose {
  if (keyframes.length === 0) {
    return { tx: 0, ty: 0, scale: 1, rotateZ: 0 };
  }
  if (t <= keyframes[0].t) {
    return { ...keyframes[0] };
  }
  const last = keyframes[keyframes.length - 1];
  if (t >= last.t) {
    return { ...last };
  }
  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (t >= a.t && t <= b.t) {
      const k = smootherstep(a.t, b.t, t);
      return {
        tx: lerp(a.tx, b.tx, k),
        ty: lerp(a.ty, b.ty, k),
        scale: lerp(a.scale, b.scale, k),
        rotateZ: lerp(a.rotateZ, b.rotateZ, k),
      };
    }
  }
  return { ...last };
}

/**
 * Deterministic 2D cinematic camera choreography (`translate3d(tx, ty, 0) scale(sc) rotateZ(rz)`).
 * Note: positive `tx` shifts content right so left-aligned UI lines stay comfortably inside 1080x1080 on zoom-in.
 */
export function computeSceneCamera2D(
  sceneId: UiLirikSceneId,
  clipTime: number
): Camera2DPose {
  switch (sceneId) {
    case 'maps':
      return interpolateKeyframes(
        [
          { t: 0.0, tx: 0, ty: 16, scale: 1.02, rotateZ: -0.5 },
          { t: 4.8, tx: 4, ty: 8, scale: 1.04, rotateZ: 0.2 },
          // Zoom gently onto search bar ("To the tempo of your uptight") keeping both left pin and right mic inside 1080x1080
          { t: 5.5, tx: 6, ty: 110, scale: 1.12, rotateZ: -0.7 },
          { t: 7.4, tx: 4, ty: 95, scale: 1.11, rotateZ: 0.5 },
          // Glide to streetlight pin & bottom sheet
          { t: 10.6, tx: 0, ty: -32, scale: 1.08, rotateZ: -0.4 },
          { t: 12.6, tx: 0, ty: -8, scale: 1.03, rotateZ: 0.2 },
          { t: 13.65, tx: -10, ty: -14, scale: 1.05, rotateZ: 0.8 },
        ],
        clipTime
      );

    case 'spotify':
      return interpolateKeyframes(
        [
          { t: 13.25, tx: 0, ty: 28, scale: 1.04, rotateZ: -0.9 },
          // Album player glides cleanly while keeping both left/right card edges unclipped
          { t: 14.4, tx: 6, ty: -8, scale: 1.1, rotateZ: 0.5 },
          { t: 17.2, tx: 8, ty: -24, scale: 1.12, rotateZ: -0.6 },
          { t: 19.4, tx: 6, ty: -32, scale: 1.13, rotateZ: 0.7 },
          // Brief zoom out showing full Spotify lyrics card
          { t: 21.2, tx: 0, ty: 0, scale: 1.04, rotateZ: -0.2 },
          { t: 22.15, tx: -12, ty: 12, scale: 1.06, rotateZ: -1.0 },
        ],
        clipTime
      );

    case 'settings':
      return interpolateKeyframes(
        [
          { t: 21.75, tx: 0, ty: 24, scale: 1.04, rotateZ: 0.8 },
          // Centered gentle zoom keeping both left icons and right green toggle fully inside 1080x1080
          { t: 22.6, tx: 4, ty: 28, scale: 1.1, rotateZ: -0.6 },
          { t: 26.8, tx: 4, ty: -24, scale: 1.1, rotateZ: 0.6 },
          { t: 29.8, tx: 0, ty: -6, scale: 1.03, rotateZ: -0.2 },
          { t: 30.85, tx: 10, ty: -12, scale: 1.06, rotateZ: 0.9 },
        ],
        clipTime
      );

    case 'chat':
      return interpolateKeyframes(
        [
          { t: 30.45, tx: -10, ty: 20, scale: 1.04, rotateZ: -0.9 },
          { t: 31.1, tx: 14, ty: 16, scale: 1.12, rotateZ: 0.6 },
          { t: 33.6, tx: -10, ty: -26, scale: 1.13, rotateZ: -0.7 },
          { t: 35.1, tx: 0, ty: 0, scale: 1.03, rotateZ: 0.2 },
          { t: 35.8, tx: -14, ty: 10, scale: 1.06, rotateZ: 1.0 },
        ],
        clipTime
      );

    case 'x':
      return interpolateKeyframes(
        [
          { t: 35.4, tx: 8, ty: 60, scale: 1.05, rotateZ: -0.8 },
          { t: 36.2, tx: 10, ty: 72, scale: 1.11, rotateZ: 0.6 },
          { t: 39.6, tx: 8, ty: -18, scale: 1.12, rotateZ: -0.7 },
          { t: 42.9, tx: 0, ty: -6, scale: 1.03, rotateZ: 0.2 },
          { t: 43.95, tx: 10, ty: -10, scale: 1.06, rotateZ: -1.0 },
        ],
        clipTime
      );

    case 'editor':
      return interpolateKeyframes(
        [
          { t: 43.55, tx: 0, ty: 0, scale: 1.01, rotateZ: 0.7 },
          // Keep MediaOut1, Inspector, and Spline Graph fully visible without edge clipping
          { t: 44.5, tx: 8, ty: 16, scale: 1.06, rotateZ: -0.5 },
          { t: 48.4, tx: 2, ty: -14, scale: 1.05, rotateZ: 0.5 },
          { t: 51.1, tx: 0, ty: 0, scale: 1.01, rotateZ: -0.2 },
          { t: 51.95, tx: -10, ty: 10, scale: 1.05, rotateZ: 0.9 },
        ],
        clipTime
      );

    case 'wordpad':
      return interpolateKeyframes(
        [
          { t: 51.55, tx: 18, ty: 24, scale: 1.06, rotateZ: -1.0 },
          // Zoom smoothly onto white document page ("What happened to you")
          { t: 52.1, tx: 30, ty: 18, scale: 1.2, rotateZ: 0.7 },
          { t: 54.1, tx: 22, ty: -24, scale: 1.21, rotateZ: -0.6 },
          { t: 55.9, tx: 0, ty: 0, scale: 1.04, rotateZ: 0.2 },
          { t: 56.65, tx: 0, ty: -18, scale: 1.1, rotateZ: 1.0 },
        ],
        clipTime
      );

    case 'applemusic':
    default:
      return interpolateKeyframes(
        [
          { t: 56.25, tx: 0, ty: 16, scale: 1.06, rotateZ: -0.8 },
          { t: 57.1, tx: 22, ty: -18, scale: 1.18, rotateZ: 0.6 },
          { t: 59.2, tx: 18, ty: -42, scale: 1.2, rotateZ: -0.5 },
          { t: 62.2, tx: 0, ty: 0, scale: 1.04, rotateZ: 0.0 },
          { t: 67.0, tx: 0, ty: 0, scale: 1.01, rotateZ: 0.0 },
        ],
        clipTime
      );
  }
}

export function computeCharReveal(
  charStartTime: number,
  clipTime: number,
  duration = 0.32
): { opacity: number; translateY: number; scale: number } {
  const raw = (clipTime - charStartTime) / Math.max(0.08, duration);
  if (raw <= 0) {
    return { opacity: 0, translateY: 14, scale: 0.88 };
  }
  const e = easeOutCubic(raw);
  return {
    opacity: e,
    translateY: (1 - e) * 14,
    scale: lerp(0.88, 1, e),
  };
}

export function computeWordPop(
  wordStart: number,
  wordEnd: number,
  clipTime: number
): { lit: boolean; glow: number; translateY: number; scale: number } {
  const onset = wordStart - 0.02;
  if (clipTime < onset) {
    return { lit: false, glow: 0, translateY: 8, scale: 0.95 };
  }
  const popT = clamp((clipTime - onset) / 0.3, 0, 1);
  const back = easeOutBack(popT);
  const glowT = easeOutCubic(
    clamp((clipTime - onset) / Math.max(0.18, wordEnd - wordStart), 0, 1)
  );
  return {
    lit: true,
    glow: glowT,
    translateY: (1 - back) * 14,
    scale: lerp(0.94, 1, back),
  };
}

export function formatTimecode60(seconds: number): string {
  const safe = Math.max(0, seconds);
  const totalFrames = Math.floor(safe * 60);
  const frames = totalFrames % 60;
  const totalSec = Math.floor(totalFrames / 60);
  const secs = totalSec % 60;
  const mins = Math.floor(totalSec / 60) % 60;
  return `00:${mins.toString().padStart(2, '0')}:${secs
    .toString()
    .padStart(2, '0')}:${frames.toString().padStart(2, '0')}`;
}
