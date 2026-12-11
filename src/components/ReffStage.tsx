import { useState } from 'react';
import { PhoneMissed, Search } from 'lucide-react';
import { SONG_METADATA, type WordTiming } from '../data/songData';
import {
  computeStreetlightIntensity,
  evaluateCubicBezier,
  type ReffSnapshot,
} from '../utils/navigationMath';
import { CityMapCanvas } from './CityMapCanvas';
import { ManeuverIcon } from './ManeuverIcon';
import {
  AcousticSignalTraceArtwork,
  AngryAcousticSlitArtwork,
  CedarBotanicalMargin,
  EchoVinylArtwork,
  EmberAshArtwork,
  MetronomePendulumArtwork,
  MoonlightBlindsArtwork,
  PhotographicBackdrop,
  SCENE_ART_ASSETS,
  SplineHorizonRings,
  usePreloadSceneArtwork,
  WinterRainParticles,
} from './SceneArtwork';

interface ReffStageProps {
  snapshot: ReffSnapshot;
  isPlaying: boolean;
}

const LYRIC_TEXT_SHADOW = '0 2px 18px rgba(7, 8, 13, 0.72)';

function WordSyncedLyrics({
  words,
  clipTime,
  litClass = 'text-[#faf7f2]',
  dimClass = 'text-[#eef0f5]/60',
  accentClass,
}: {
  words: WordTiming[];
  clipTime: number;
  litClass?: string;
  dimClass?: string;
  accentClass?: string;
}) {
  return (
    <>
      {words.map((word, idx) => {
        // 40ms acoustic anticipation so visual highlight lands precisely on human perception of onset
        const isLit = clipTime >= word.start - 0.04;
        const useAccent = Boolean(word.italic && accentClass);
        return (
          <span key={`${word.text}-${idx}`}>
            <span
              className={`inline transition-colors duration-75 ${
                useAccent ? 'font-editorial font-medium' : ''
              } ${isLit ? (useAccent ? accentClass : litClass) : dimClass}`}
              style={{ textShadow: LYRIC_TEXT_SHADOW }}
            >
              {word.text}
            </span>
            {idx < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </>
  );
}

function EditorialLetterPhoto({ sceneProgress }: { sceneProgress: number }) {
  const [failed, setFailed] = useState(false);
  const scale = 1 + Math.min(1, Math.max(0, sceneProgress)) * 0.05;

  return (
    <div className="relative h-36 sm:h-44 md:h-auto md:col-span-2 overflow-hidden bg-[#161210] border-b md:border-b-0 md:border-r border-[#e8b86d]/12">
      {!failed ? (
        <img
          src={SCENE_ART_ASSETS.burntLetterDesk}
          alt="Unopened cream paper letter beside a cold mug and cedar sprig"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover will-change-transform opacity-85"
          style={{ transform: `scale(${scale.toFixed(4)})` }}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#231d19] to-[#120f0d] p-6 text-xs text-[#a3a9b8]">
          Winter Monograph
        </div>
      )}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14100e]/60 via-transparent to-transparent"
        aria-hidden="true"
      />
    </div>
  );
}

export function ReffStage({ snapshot, isPlaying }: ReffStageProps) {
  usePreloadSceneArtwork();
  const {
    sceneId,
    sceneCues,
    activeCue,
    sceneProgress,
    camera3D,
    mapPose,
    clipTime,
  } = snapshot;

  const firstCue = sceneCues[0] ?? activeCue;
  const secondCue = sceneCues.length > 1 ? sceneCues[1] : null;

  const sceneAnim = 'animate__animated animate-scene-enter animate__fadeIn';

  const cameraTransform = `translate3d(${camera3D.translateX.toFixed(1)}px, ${camera3D.translateY.toFixed(1)}px, 0px) scale(${camera3D.scale.toFixed(4)}) rotateX(${camera3D.rotateX.toFixed(2)}deg) rotateY(${camera3D.rotateY.toFixed(2)}deg) rotateZ(${camera3D.rotateZ.toFixed(2)}deg)`;

  // Scene: 3D Night-Mode Maps Finale
  if (sceneId === 'maps') {
    return (
      <div
        className={`relative w-full h-full ${sceneAnim}`}
        data-testid="scene-maps"
        data-playing={isPlaying ? 'true' : 'false'}
      >
        <CityMapCanvas
          pose={mapPose}
          clipTime={clipTime}
          isPlaying={isPlaying}
        />

        <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center px-4 pt-6 sm:px-6 sm:pt-8">
          <div className="w-full max-w-xl rounded-2xl bg-[#11141c]/95 border border-[#eef0f5]/12 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
            <div className="flex items-center gap-3 px-2 py-1">
              <div className="shrink-0 w-10 h-10 rounded-lg bg-[#1a1e28] border border-[#eef0f5]/8 flex items-center justify-center text-[#60a5fa]">
                <ManeuverIcon maneuver={activeCue.maneuver} className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-editorial text-xl sm:text-2xl font-medium leading-snug text-[#eef0f5]">
                  {activeCue.lyric}
                </h2>
                <p className="mt-1 text-xs text-[#a3a9b8]">
                  {activeCue.streetName} · {activeCue.secondaryText}
                </p>
              </div>
            </div>
          </div>
        </header>
      </div>
    );
  }

  const isChorusIos = sceneId === 'ios' && firstCue.id === 'cue-13';
  const isChorusSpotlight = sceneId === 'spotlight' && activeCue.id === 'cue-17';
  const isChorusNotes = sceneId === 'notes' && firstCue.id === 'cue-15';
  const isBridgeTempo = sceneId === 'tempo' && activeCue.id === 'cue-8';
  const isDiedSlow = sceneId === 'ember' && activeCue.id === 'cue-12';

  const sceneSurfaceClass =
    sceneId === 'notes'
      ? 'bg-[#120f0d]'
      : sceneId === 'spotlight' || (sceneId === 'ember' && !isDiedSlow)
        ? 'bg-[#18080e]'
        : 'bg-[#0b0d14]';

  const beatPhase = (clipTime * SONG_METADATA.bpm) / 60;
  const beatStep = Math.floor(beatPhase) % 8;
  const lampIntensity = computeStreetlightIntensity(clipTime);

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden stage-3d-viewport ${sceneSurfaceClass}`}
      data-testid={`scene-${sceneId}`}
      data-playing={isPlaying ? 'true' : 'false'}
    >
      {/* Scene Backdrops & Melancholic Illustrations */}
      {sceneId === 'intro' && (
        <>
          <PhotographicBackdrop
            key="intro-window"
            src={SCENE_ART_ASSETS.introSnowyWindow}
            alt="Condensation-misted night apartment window looking onto wet winter snow"
            sceneProgress={sceneProgress}
            baseOpacity={0.76}
            scrimTone="amber"
            zoomStart={1.0}
            zoomEnd={1.06}
          />
          <WinterRainParticles clipTime={clipTime} />
        </>
      )}

      {sceneId === 'tempo' && !isBridgeTempo && (
        <MetronomePendulumArtwork clipTime={clipTime} />
      )}

      {isBridgeTempo && (
        <>
          <PhotographicBackdrop
            key="bridge-streetlamp"
            src={SCENE_ART_ASSETS.streetlampWetAsphalt}
            alt="Lone amber streetlamp fading into winter fog above dark pavement"
            sceneProgress={sceneProgress}
            baseOpacity={0.44}
            scrimTone="crimson"
            zoomStart={1.06}
            zoomEnd={1.01}
          />
          <EchoVinylArtwork clipTime={clipTime} />
        </>
      )}

      {sceneId === 'cinema' && (
        <>
          <PhotographicBackdrop
            key="cinema-streetlamp"
            src={SCENE_ART_ASSETS.streetlampWetAsphalt}
            alt="Flickering vintage sodium streetlamp in December night mist"
            sceneProgress={sceneProgress}
            baseOpacity={0.38 + lampIntensity * 0.54}
            scrimTone="amber"
            zoomStart={1.01}
            zoomEnd={1.07}
          />
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              opacity: lampIntensity * 0.45,
              background:
                'radial-gradient(circle at 31% 29%, rgba(232, 184, 109, 0.24) 0%, rgba(232, 184, 109, 0.06) 28%, transparent 62%)',
            }}
          />
        </>
      )}

      {sceneId === 'search' && (
        <>
          <PhotographicBackdrop
            key="search-window"
            src={SCENE_ART_ASSETS.introSnowyWindow}
            alt="Cold winter glass behind midnight lyric moment"
            sceneProgress={sceneProgress}
            baseOpacity={0.42}
            scrimTone="ink"
            zoomStart={1.04}
            zoomEnd={1.09}
          />
          <WinterRainParticles clipTime={clipTime} />
        </>
      )}

      {sceneId === 'ios' && !isChorusIos && <MoonlightBlindsArtwork />}

      {isChorusIos && (
        <PhotographicBackdrop
          key="chorus-hall"
          src={SCENE_ART_ASSETS.emptyChristmasHall}
          alt="Empty moonlit Victorian hallway with an unlit Christmas tree"
          sceneProgress={sceneProgress}
          baseOpacity={0.72}
          scrimTone="ink"
          zoomStart={1.01}
          zoomEnd={1.07}
        />
      )}

      {sceneId === 'notes' && !isChorusNotes && (
        <PhotographicBackdrop
          key="notes-letter-verse"
          src={SCENE_ART_ASSETS.burntLetterDesk}
          alt="Unopened cream letter and cedar sprig in warm night shadow"
          sceneProgress={sceneProgress}
          baseOpacity={0.46}
          scrimTone="amber"
          zoomStart={1.01}
          zoomEnd={1.06}
        />
      )}

      {sceneId === 'spotlight' && !isChorusSpotlight && (
        <AngryAcousticSlitArtwork clipTime={clipTime} />
      )}

      {isChorusSpotlight && (
        <PhotographicBackdrop
          key="chorus-sax"
          src={SCENE_ART_ASSETS.crimsonStageSilhouette}
          alt="Solitary brass saxophone silhouette under a deep crimson spotlight"
          sceneProgress={sceneProgress}
          baseOpacity={0.8}
          scrimTone="crimson"
          zoomStart={1.0}
          zoomEnd={1.08}
        />
      )}

      {sceneId === 'calllog' && (
        <>
          <PhotographicBackdrop
            key="calllog-mist"
            src={SCENE_ART_ASSETS.streetlampWetAsphalt}
            alt="Wet December asphalt outside an empty window"
            sceneProgress={sceneProgress}
            baseOpacity={0.36}
            scrimTone="ink"
            zoomStart={1.03}
            zoomEnd={1.08}
          />
          <AcousticSignalTraceArtwork clipTime={clipTime} />
        </>
      )}

      {sceneId === 'ember' && (
        <>
          <PhotographicBackdrop
            key={isDiedSlow ? 'ember-ash' : 'ember-burn'}
            src={SCENE_ART_ASSETS.burntLetterDesk}
            alt="Folded letter beside cedar sprig in fading night light"
            sceneProgress={sceneProgress}
            baseOpacity={isDiedSlow ? 0.38 : 0.6}
            scrimTone={isDiedSlow ? 'ink' : 'crimson'}
            zoomStart={isDiedSlow ? 1.04 : 1.0}
            zoomEnd={isDiedSlow ? 1.09 : 1.06}
          />
          <EmberAshArtwork clipTime={clipTime} cooling={isDiedSlow} />
        </>
      )}

      {sceneId === 'spline' && (
        <>
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(238,240,245,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(238,240,245,0.03) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />
          <SplineHorizonRings />
        </>
      )}

      {/* Continuous 60fps Audio-Locked 3D Camera Rig (zero CSS transition lag) */}
      <div
        className="stage-3d-camera relative z-10 w-full max-w-5xl px-4 sm:px-8"
        style={{ transform: cameraTransform }}
      >
        {/* SCENE: Opening Synth Pulse Intro (0.00..3.05s) */}
        {sceneId === 'intro' && (
          <div key={activeCue.id} className={`mx-auto max-w-3xl text-center px-2 ${sceneAnim}`}>
            <div className="mx-auto mb-8 flex items-center justify-center gap-2 h-6" aria-hidden="true">
              {Array.from({ length: 8 }).map((_, i) => (
                <span
                  key={i}
                  className={`w-1 h-6 rounded origin-bottom ${
                    i === beatStep
                      ? 'bg-[#e8b86d] opacity-100'
                      : i < beatStep
                        ? 'bg-[#7a8296] opacity-70'
                        : 'bg-[#1a1e28] opacity-100'
                  }`}
                  style={{
                    transform: `scaleY(${i === beatStep ? 1 : i < beatStep ? 0.5 : 0.35})`,
                  }}
                />
              ))}
            </div>
            <h2
              className="font-editorial text-3xl sm:text-5xl font-medium tracking-[-0.02em] leading-[1.1] text-[#faf7f2]"
              style={{ textWrap: 'balance', textShadow: LYRIC_TEXT_SHADOW }}
            >
              {activeCue.lyric}
            </h2>
            {activeCue.secondaryText && (
              <p className="mt-3 text-sm font-normal text-[#cbd2e0]">
                {activeCue.secondaryText}
              </p>
            )}
          </div>
        )}

        {/* SCENE: Tempo Bars / Vinyl Turn ("To the tempo..." / "You were mine...") */}
        {sceneId === 'tempo' && (
          <div key={activeCue.id} className={`mx-auto max-w-4xl text-center px-2 ${sceneAnim}`}>
            <div className="mx-auto mb-8 flex items-center justify-center gap-2 h-6" aria-hidden="true">
              {Array.from({ length: 8 }).map((_, i) => (
                <span
                  key={i}
                  className={`w-1 h-6 rounded origin-bottom ${
                    i === beatStep
                      ? isBridgeTempo
                        ? 'bg-[#fb7185] opacity-100'
                        : 'bg-[#eef0f5] opacity-100'
                      : i < beatStep
                        ? 'bg-[#7a8296] opacity-70'
                        : 'bg-[#1a1e28] opacity-100'
                  }`}
                  style={{
                    transform: `scaleY(${i === beatStep ? 1 : i < beatStep ? 0.5 : 0.35})`,
                  }}
                />
              ))}
            </div>
            <h2
              className="font-editorial text-4xl sm:text-6xl font-medium tracking-[-0.02em] leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              <WordSyncedLyrics
                words={activeCue.words}
                clipTime={clipTime}
                litClass="text-[#faf7f2]"
                dimClass="text-[#eef0f5]/60"
                accentClass={isBridgeTempo ? 'text-[#fb7185]' : 'text-[#e8b86d]'}
              />
            </h2>
          </div>
        )}

        {/* SCENE: Streetlight Flicker ("Is the flicker of a streetlight") */}
        {sceneId === 'cinema' && (
          <div key={activeCue.id} className={`mx-auto max-w-4xl text-center px-2 ${sceneAnim}`}>
            <h2
              className="font-editorial text-4xl sm:text-6xl font-medium tracking-[-0.02em] leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              <WordSyncedLyrics
                words={activeCue.words}
                clipTime={clipTime}
                litClass="text-[#faf7f2]"
                dimClass="text-[#eef0f5]/60"
                accentClass="text-[#e8b86d]"
              />
            </h2>
          </div>
        )}

        {/* SCENE: Midnight Glass Prompt ("You know this moment, don't you?") */}
        {sceneId === 'search' && (
          <div key={firstCue.id} className={`mx-auto max-w-2xl ${sceneAnim}`}>
            <div className="flex items-center gap-4 rounded-xl bg-[#11141c]/90 border border-[#eef0f5]/12 px-6 py-5 sm:px-8 sm:py-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <Search className="w-5 h-5 text-[#93a0b8] shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <h2
                className="font-editorial text-2xl sm:text-4xl font-medium tracking-[-0.02em] leading-snug"
                style={{ textWrap: 'balance' }}
              >
                <WordSyncedLyrics
                  words={firstCue.words}
                  clipTime={clipTime}
                  litClass="text-[#faf7f2]"
                  dimClass="text-[#eef0f5]/62"
                  accentClass="text-[#e8b86d]"
                />
              </h2>
            </div>
          </div>
        )}

        {/* SCENE: Midnight Conversation (Verse "And time is strangely calm..." / Chorus "Running through the halls...") */}
        {sceneId === 'ios' && (
          <div
            key={firstCue.id}
            className={`mx-auto max-w-xl rounded-2xl bg-[#11141c]/92 p-5 sm:p-7 border border-[#eef0f5]/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ${sceneAnim}`}
          >
            <div className="flex items-center justify-between px-1 pb-3 border-b border-[#eef0f5]/8 text-xs font-medium text-[#a3a9b8] tabular-nums">
              <span>{isChorusIos ? 'Haunted Home' : '11:58 PM'}</span>
              <span>{isChorusIos ? 'Chorus I' : 'Quiet Night'}</span>
            </div>

            <div className="mt-4 space-y-4">
              <div className="rounded-xl bg-[#1a1e28]/95 px-4 py-3.5 border border-[#eef0f5]/6">
                <p
                  className="font-editorial text-2xl sm:text-3xl font-medium leading-snug"
                  style={{ textWrap: 'balance' }}
                >
                  <WordSyncedLyrics
                    words={firstCue.words}
                    clipTime={clipTime}
                    litClass="text-[#faf7f2]"
                    dimClass="text-[#eef0f5]/60"
                    accentClass={isChorusIos ? 'text-[#fb7185]' : 'text-[#e8b86d]'}
                  />
                </p>
              </div>

              {secondCue && (
                <div
                  className={`rounded-xl px-4 py-3.5 border ${
                    clipTime >= secondCue.time
                      ? 'bg-[#1f2942]/95 border-[#60a5fa]/30 animate__animated animate-scene-enter animate__fadeIn'
                      : 'bg-[#141822]/75 border-[#eef0f5]/5'
                  }`}
                >
                  <p
                    className="font-editorial text-2xl sm:text-3xl font-medium leading-snug"
                    style={{ textWrap: 'balance' }}
                  >
                    <WordSyncedLyrics
                      words={secondCue.words}
                      clipTime={clipTime}
                      litClass="text-[#faf7f2]"
                      dimClass="text-[#eef0f5]/52"
                      accentClass="text-[#e8b86d]"
                    />
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SCENE: Pre-Chorus Call Log ("So don't tell them..." / "Don't hold me...") */}
        {sceneId === 'calllog' && (
          <div
            key={firstCue.id}
            className={`mx-auto max-w-xl rounded-2xl bg-[#11141c]/94 border border-[#eef0f5]/12 p-5 sm:p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ${sceneAnim}`}
          >
            <div className="flex items-center justify-between border-b border-[#eef0f5]/8 pb-3 text-xs text-[#a3a9b8]">
              <div className="flex items-center gap-2.5">
                <PhoneMissed className="w-4 h-4 text-[#fb7185] shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span className="font-medium text-[#eef0f5]">Unanswered Line</span>
              </div>
              <span className="tabular-nums">11:59 PM</span>
            </div>

            <div className="mt-5 space-y-5">
              <h2
                className="font-editorial text-2xl sm:text-4xl font-medium tracking-[-0.02em] leading-[1.15]"
                style={{ textWrap: 'balance' }}
              >
                <WordSyncedLyrics
                  words={firstCue.words}
                  clipTime={clipTime}
                  litClass="text-[#faf7f2]"
                  dimClass="text-[#eef0f5]/60"
                  accentClass="text-[#fb7185]"
                />
              </h2>

              {secondCue && (
                <div
                  className={`border-t border-[#eef0f5]/8 pt-4 ${
                    clipTime >= secondCue.time ? 'opacity-100' : 'opacity-75'
                  }`}
                >
                  <p
                    className="font-editorial text-2xl sm:text-4xl font-medium tracking-[-0.02em] leading-[1.15]"
                    style={{ textWrap: 'balance' }}
                  >
                    <WordSyncedLyrics
                      words={secondCue.words}
                      clipTime={clipTime}
                      litClass="text-[#faf7f2]"
                      dimClass="text-[#eef0f5]/58"
                      accentClass="text-[#e8b86d]"
                    />
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SCENE: Pre-Chorus Ember & Cooling Ash ("burn forever" -> "I died slow") */}
        {sceneId === 'ember' && (
          <div key={activeCue.id} className={`mx-auto max-w-4xl text-center px-2 ${sceneAnim}`}>
            <h2
              className="font-editorial text-4xl sm:text-6xl font-medium tracking-[-0.02em] leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              <WordSyncedLyrics
                words={activeCue.words}
                clipTime={clipTime}
                litClass="text-[#faf7f2]"
                dimClass="text-[#faf7f2]/58"
                accentClass={isDiedSlow ? 'text-[#cbd5e1]' : 'text-[#fb7185]'}
              />
            </h2>
            <div
              className={`mx-auto mt-8 w-52 h-px origin-center ${
                isDiedSlow ? 'bg-[#a3a9b8]/45' : 'bg-[#fb7185]/55'
              }`}
              style={{ transform: `scaleX(${(0.2 + sceneProgress * 0.8).toFixed(3)})` }}
              aria-hidden="true"
            />
          </div>
        )}

        {/* SCENE: Full-Viewport Bezier Curve Stage with Path-Tracing */}
        {sceneId === 'spline' && (
          <div key={firstCue.id} className={`mx-auto max-w-4xl text-center ${sceneAnim}`}>
            <h2
              className="font-editorial text-4xl sm:text-6xl font-medium tracking-[-0.02em] leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              <WordSyncedLyrics
                words={activeCue.words}
                clipTime={clipTime}
                litClass="text-[#faf7f2]"
                dimClass="text-[#eef0f5]/60"
                accentClass="text-[#60a5fa]"
              />
            </h2>

            <div className="mt-8 sm:mt-10 mx-auto max-w-xl px-2">
              {(() => {
                const pt = evaluateCubicBezier(
                  sceneProgress,
                  { x: 24, y: 126 },
                  { x: 190, y: 126 },
                  { x: 220, y: 24 },
                  { x: 536, y: 24 }
                );
                return (
                  <svg viewBox="0 0 560 150" className="w-full h-28 sm:h-36 overflow-visible">
                    <defs>
                      <clipPath id="spline-trace-clip">
                        <rect x="0" y="0" width={pt.x} height="150" />
                      </clipPath>
                    </defs>
                    <line x1="0" y1="126" x2="560" y2="126" stroke="#1c2231" strokeWidth="1" strokeDasharray="4 6" />
                    <line x1="0" y1="24" x2="560" y2="24" stroke="#1c2231" strokeWidth="1" strokeDasharray="4 6" />
                    <line x1="24" y1="126" x2="190" y2="126" stroke="#7a8296" strokeWidth="1.5" />
                    <circle cx="190" cy="126" r="4.5" fill="#0b0d14" stroke="#3b82f6" strokeWidth="2" />
                    <line x1="536" y1="24" x2="220" y2="24" stroke="#7a8296" strokeWidth="1.5" />
                    <circle cx="220" cy="24" r="4.5" fill="#0b0d14" stroke="#3b82f6" strokeWidth="2" />
                    <path
                      d="M 24 126 C 190 126, 220 24, 536 24"
                      fill="none"
                      stroke="#1a1e28"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 24 126 C 190 126, 220 24, 536 24"
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="3"
                      strokeLinecap="round"
                      clipPath="url(#spline-trace-clip)"
                    />
                    <rect x="19" y="121" width="10" height="10" fill="#eef0f5" transform="rotate(45 24 126)" />
                    <rect x="531" y="19" width="10" height="10" fill="#eef0f5" transform="rotate(45 536 24)" />
                    <line x1={pt.x} y1="6" x2={pt.x} y2="144" stroke="#e11d48" strokeWidth="2" />
                    <circle cx={pt.x} cy={pt.y} r="6" fill="#e11d48" stroke="#eef0f5" strokeWidth="2" />
                  </svg>
                );
              })()}
            </div>
          </div>
        )}

        {/* SCENE: Warm Espresso-Parchment Editorial Folio (Verse Single vs Chorus Letter Spread) */}
        {sceneId === 'notes' && !isChorusNotes && (
          <div
            key={firstCue.id}
            className={`relative mx-auto max-w-3xl rounded-xl bg-[#161311]/92 text-[#f5efe6] border border-[#e8b86d]/16 overflow-hidden p-7 sm:p-12 ${sceneAnim}`}
          >
            <CedarBotanicalMargin />
            <h2
              className="relative font-editorial text-3xl sm:text-5xl font-medium tracking-[-0.02em] leading-snug"
              style={{ textWrap: 'balance' }}
            >
              <WordSyncedLyrics
                words={firstCue.words}
                clipTime={clipTime}
                litClass="text-[#f5efe6]"
                dimClass="text-[#f5efe6]/58"
                accentClass="text-[#e8b86d]"
              />
            </h2>
          </div>
        )}

        {isChorusNotes && (
          <div
            key={firstCue.id}
            className={`mx-auto max-w-4xl rounded-xl bg-[#161311]/94 text-[#f5efe6] border border-[#e8b86d]/16 overflow-hidden ${sceneAnim}`}
          >
            <div className="grid grid-cols-1 md:grid-cols-5 items-stretch">
              <EditorialLetterPhoto sceneProgress={sceneProgress} />
              <div className="md:col-span-3 p-6 sm:p-10 min-h-44 md:min-h-64 flex flex-col justify-center space-y-4">
                <p
                  className="font-editorial text-2xl sm:text-4xl font-medium tracking-[-0.02em] leading-snug"
                  style={{ textWrap: 'balance' }}
                >
                  <WordSyncedLyrics
                    words={firstCue.words}
                    clipTime={clipTime}
                    litClass="text-[#f5efe6]"
                    dimClass="text-[#f5efe6]/60"
                    accentClass="text-[#e8b86d]"
                  />
                </p>

                {secondCue && (
                  <p
                    className={`font-editorial text-2xl sm:text-4xl font-medium tracking-[-0.02em] leading-snug ${
                      clipTime >= secondCue.time ? 'opacity-100' : 'opacity-75'
                    }`}
                    style={{ textWrap: 'balance' }}
                  >
                    <WordSyncedLyrics
                      words={secondCue.words}
                      clipTime={clipTime}
                      litClass="text-[#fda4af]"
                      dimClass="text-[#f5efe6]/52"
                      accentClass="text-[#fb7185]"
                    />
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SCENE: Crimson Chorus Vocal Stage ("anger" slit vs saxophone climax) */}
        {sceneId === 'spotlight' && (
          <div key={activeCue.id} className={`mx-auto max-w-4xl text-center px-2 ${sceneAnim}`}>
            <h2
              className="font-editorial text-4xl sm:text-6xl font-medium tracking-[-0.02em] leading-[1.08]"
              style={{ textWrap: 'balance' }}
            >
              <WordSyncedLyrics
                words={activeCue.words}
                clipTime={clipTime}
                litClass="text-[#faf7f2]"
                dimClass="text-[#faf7f2]/58"
                accentClass="text-[#fb7185]"
              />
            </h2>
            <div
              className="mx-auto mt-8 w-56 h-px bg-[#fb7185]/45 origin-center"
              style={{ transform: `scaleX(${(0.15 + sceneProgress * 0.85).toFixed(3)})` }}
              aria-hidden="true"
            />
          </div>
        )}
      </div>
    </div>
  );
}
