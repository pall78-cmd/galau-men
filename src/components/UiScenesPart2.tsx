import {
  BadgeCheck,
  Bookmark,
  Heart,
  MessageCircle,
  Repeat2,
  Search,
  Sliders,
  TrendingUp,
} from 'lucide-react';
import hauntedHallArtwork from '../assets/images/empty_christmas_hall_1796998303444.jpg';
import snowyWindowArtwork from '../assets/images/intro_snowy_window_1796998304450.jpg';
import crimsonStageArtwork from '../assets/images/crimson_stage_silhouette_1796998305166.jpg';
import { REFF_CUES, REFF_DURATION } from '../data/songData';
import { clamp, formatTime, lerp } from '../utils/navigationMath';
import {
  easeOutCubic,
  formatTimecode60,
  smootherstep,
} from '../utils/uiLirikEngine';
import { KineticTypedText, KineticWordGlowLyrics } from './KineticLyrics';

function getCue(id: string) {
  return REFF_CUES.find((c) => c.id === id) ?? REFF_CUES[0];
}

/* ============================================================================
   SCENE 5: X / TWITTER DARK MODE (35.60s .. 43.75s)
   ============================================================================ */
export function XScene({ clipTime }: { clipTime: number }) {
  const cue11 = getCue('cue-11');
  const cue12 = getCue('cue-12');
  const showPostLyrics = clipTime >= cue12.time - 0.05;

  return (
    <div className="relative w-full h-full bg-[#000000] text-[#e7e9ea] overflow-hidden select-none px-[86px] pt-[74px]">
      {/* Search X Bar */}
      <div className="flex items-center gap-4 rounded-full bg-[#16181c] px-7 py-5 border border-[#2f3336]">
        <Search className="w-7 h-7 text-[#71767b] shrink-0" />
        <div className="flex-1 min-w-0 text-[29px] font-medium leading-[1.25] tracking-[-0.015em] text-[#e7e9ea]">
          <KineticTypedText
            words={cue11.words}
            clipTime={clipTime}
            showCaret={!showPostLyrics}
            caretColor="#1d9bf0"
            accentClassName="text-[#fb923c]"
          />
        </div>
      </div>

      {/* Trends for you Card */}
      <div className="mt-7 rounded-[24px] bg-[#16181c] border border-[#2f3336] overflow-hidden">
        <div className="px-7 py-4 border-b border-[#2f3336] flex items-center justify-between">
          <span className="text-[22px] font-bold tracking-[-0.015em] text-white">
            Trends for you
          </span>
          <TrendingUp className="w-5 h-5 text-[#71767b]" />
        </div>
        <div className="px-7 py-4 flex items-center justify-between border-b border-[#2f3336]/70">
          <div>
            <div className="text-[16px] text-[#71767b]">
              1 · Music · Trending
            </div>
            <div className="mt-0.5 text-[23px] font-bold text-white">
              iniipall
            </div>
          </div>
          <div className="text-[17px] text-[#71767b]">112.3K posts</div>
        </div>
      </div>

      {/* Highlighted Post Card (`cue-12`: But you should know that I died slow) */}
      <div
        className={`mt-7 rounded-[24px] px-8 py-8 border transition-none animate__animated animate__fadeInUp ui-beat-pop ${
          showPostLyrics
            ? 'bg-[#0b0f16] border-[#384454]'
            : 'bg-[#101319] border-[#2f3336]'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-[58px] h-[58px] rounded-full bg-gradient-to-br from-[#1d9bf0]/40 to-[#1e293b] border border-white/15 flex items-center justify-center text-[22px] font-bold text-white">
              i
            </div>
            <div>
              <div className="flex items-center gap-2 text-[23px] font-bold text-white">
                <span>iniipall</span>
                <BadgeCheck className="w-5 h-5 text-[#1d9bf0]" />
              </div>
              <div className="text-[18px] text-[#71767b]">
                @iniipall · Bleachers
              </div>
            </div>
          </div>
          <span className="text-[18px] text-[#71767b]">Dec 24</span>
        </div>

        <div className="mt-7 font-editorial text-[46px] font-medium leading-[1.2] tracking-[-0.02em]">
          <KineticWordGlowLyrics
            words={cue12.words}
            clipTime={clipTime}
            litColor="#f8fafc"
            mutedColor="rgba(113, 118, 123, 0.36)"
            accentColor="#fca5a5"
            glowColor="rgba(252, 165, 165, 0.45)"
            accentItalic
          />
        </div>

        <div className="mt-8 pt-5 border-t border-[#2f3336] flex items-center justify-between text-[#71767b] text-[18px]">
          <span className="inline-flex items-center gap-2">
            <MessageCircle className="w-5 h-5" /> 42
          </span>
          <span className="inline-flex items-center gap-2">
            <Repeat2 className="w-5 h-5" /> 184
          </span>
          <span className="inline-flex items-center gap-2 text-[#f91880]">
            <Heart className="w-5 h-5 fill-[#f91880]" /> 1.2K
          </span>
          <span className="inline-flex items-center gap-2">
            <Bookmark className="w-5 h-5" />
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   SCENE 6: VIDEO EDITOR & SPLINE GRAPH (43.75s .. 51.75s)
   ============================================================================ */
export function EditorScene({ clipTime }: { clipTime: number }) {
  const cue13 = getCue('cue-13');
  const cue14 = getCue('cue-14');

  const isCue14 = clipTime >= cue14.time - 0.05;
  const activeCue = isCue14 ? cue14 : cue13;
  const splineT = clamp((clipTime - 43.75) / (51.75 - 43.75), 0, 1);
  const playheadPct = lerp(8, 92, splineT);
  const zoomInspector = lerp(1.04, 1.2, easeOutCubic(splineT));
  const splineDraw = clamp(splineT * 1.08, 0.06, 1);

  return (
    <div className="relative w-full h-full bg-[#101218] text-[#e2e8f0] overflow-hidden select-none flex flex-col p-[44px] gap-4">
      {/* Top Studio Header Bar (`iniipall_ui_edit.drp` + live 60fps timecode) */}
      <div className="rounded-[14px] bg-[#181b24] border border-[#2a2f3d] px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#ef4444]" />
            <span className="w-3 h-3 rounded-full bg-[#f59e0b]" />
            <span className="w-3 h-3 rounded-full bg-[#22c55e]" />
          </div>
          <span className="ml-3 font-code text-[19px] font-medium text-[#cbd5e1]">
            iniipall_ui_edit.drp
          </span>
        </div>
        <div className="font-code text-[21px] font-semibold tracking-[0.04em] text-[#f87171] tabular-nums">
          {formatTimecode60(clipTime)}
        </div>
      </div>

      {/* Middle Row: MediaOut1 Viewer + Inspector */}
      <div className="flex-1 min-h-0 grid grid-cols-12 gap-4">
        {/* MediaOut1 Viewer */}
        <div className="col-span-8 rounded-[18px] bg-[#0b0d12] border border-[#2a2f3d] relative overflow-hidden flex flex-col">
          <div className="px-5 py-3 bg-[#151821] border-b border-[#252a36] flex items-center justify-between text-[16px]">
            <span className="font-code font-semibold text-[#38bdf8]">
              MediaOut1
            </span>
            <span className="font-code text-[#94a3b8]">1080×1080 · 60fps</span>
          </div>

          <div className="relative flex-1 flex items-center justify-center px-10">
            <img
              src={hauntedHallArtwork}
              alt="Haunted winter corridor"
              className="absolute inset-0 w-full h-full object-cover opacity-45"
              style={{ filter: 'brightness(0.75) contrast(1.1)' }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(11,13,18,0.45) 0%, rgba(11,13,18,0.88) 100%)',
              }}
            />

            <div
              key={activeCue.id}
              className="relative z-10 w-full text-left animate__animated animate__fadeIn ui-beat-pop"
            >
              <div className="mb-3 font-code text-[15px] uppercase tracking-[0.12em] text-[#38bdf8]">
                {isCue14 ? 'Track 2 · Chorus' : 'Track 1 · Chorus'}
              </div>
              <h2 className="font-editorial text-[46px] font-medium leading-[1.18] tracking-[-0.02em]">
                <KineticWordGlowLyrics
                  key={activeCue.id}
                  words={activeCue.words}
                  clipTime={clipTime}
                  litColor="#f8fafc"
                  mutedColor="rgba(203, 213, 225, 0.34)"
                  accentColor="#7dd3fc"
                  glowColor="rgba(56, 189, 248, 0.52)"
                  accentItalic
                />
              </h2>
            </div>
          </div>
        </div>

        {/* Inspector Panel */}
        <div className="col-span-4 rounded-[18px] bg-[#161922] border border-[#2a2f3d] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-[17px] font-semibold text-[#cbd5e1] pb-3 border-b border-[#252a36]">
              <Sliders className="w-4 h-4 text-[#38bdf8]" />
              <span>Inspector</span>
            </div>

            <div className="mt-5 space-y-4 font-code text-[15px]">
              <div>
                <div className="flex justify-between text-[#94a3b8]">
                  <span>Zoom</span>
                  <span className="text-[#38bdf8]">
                    {zoomInspector.toFixed(3)}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-[#252a36]">
                  <div
                    className="h-full rounded-full bg-[#38bdf8]"
                    style={{ width: `${(splineT * 85 + 12).toFixed(0)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[#94a3b8]">
                  <span>Glow</span>
                  <span className="text-[#f8fafc]">
                    {(0.42 + splineT * 0.48).toFixed(2)}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-[#252a36]">
                  <div
                    className="h-full rounded-full bg-[#818cf8]"
                    style={{ width: `${(42 + splineT * 48).toFixed(0)}%` }}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-[#252a36] flex justify-between text-[#94a3b8]">
                <span>Curve</span>
                <span className="text-[#e2e8f0]">Bezier</span>
              </div>
              <div className="flex justify-between text-[#94a3b8]">
                <span>Frame Rate</span>
                <span className="text-[#e2e8f0]">60 fps</span>
              </div>
            </div>
          </div>

          <div className="rounded-[10px] bg-[#101218] px-3.5 py-2.5 font-code text-[14px] text-[#64748b] border border-[#252a36]">
            Authored · iniipall
          </div>
        </div>
      </div>

      {/* Bottom Spline Graph Panel with Moving Red Playhead */}
      <div className="h-[250px] rounded-[18px] bg-[#141720] border border-[#2a2f3d] relative overflow-hidden flex flex-col">
        <div className="px-5 py-2.5 bg-[#191d28] border-b border-[#252a36] flex items-center justify-between text-[15px] font-code">
          <span className="text-[#cbd5e1]">Spline · Camera2D.Zoom</span>
          <span className="text-[#38bdf8]">Auto-Sync</span>
        </div>

        <div className="relative flex-1">
          <svg
            viewBox="0 0 980 180"
            className="w-full h-full"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {/* Subtle editor grid */}
            <g stroke="#222736" strokeWidth="1">
              <line x1="0" y1="45" x2="980" y2="45" />
              <line x1="0" y1="90" x2="980" y2="90" />
              <line x1="0" y1="135" x2="980" y2="135" />
              <line x1="196" y1="0" x2="196" y2="180" />
              <line x1="392" y1="0" x2="392" y2="180" />
              <line x1="588" y1="0" x2="588" y2="180" />
              <line x1="784" y1="0" x2="784" y2="180" />
            </g>

            {/* Ghost full spline */}
            <path
              d="M 40 148 C 210 148 250 42 480 42 C 670 42 730 124 940 28"
              fill="none"
              stroke="#38bdf8"
              strokeOpacity="0.22"
              strokeWidth="4"
            />
            {/* Animated glowing cyan spline curve */}
            <path
              d="M 40 148 C 210 148 250 42 480 42 C 670 42 730 124 940 28"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="5"
              strokeDasharray="1100"
              strokeDashoffset={(1100 * (1 - splineDraw)).toFixed(1)}
              strokeLinecap="round"
            />

            {/* Keyframe diamonds */}
            <circle cx="40" cy="148" r="7" fill="#38bdf8" />
            <circle cx="480" cy="42" r="7" fill="#38bdf8" />
            <circle cx="940" cy="28" r="7" fill="#38bdf8" />
          </svg>

          {/* Moving Red Playhead */}
          <div
            className="absolute top-0 bottom-0 w-[3px] bg-[#ef4444]"
            style={{ left: `${playheadPct.toFixed(2)}%` }}
          >
            <div className="w-3.5 h-3.5 -ml-[5.5px] bg-[#ef4444] rotate-45 -mt-1" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   SCENE 7: RETRO WORDPAD ON MODERN DESKTOP (51.75s .. 56.45s)
   ============================================================================ */
export function WordPadScene({ clipTime }: { clipTime: number }) {
  const cue15 = getCue('cue-15');
  const cue16 = getCue('cue-16');
  const showLine2 = clipTime >= cue16.time - 0.1;

  return (
    <div className="relative w-full h-full overflow-hidden select-none flex items-center justify-center p-[74px]">
      {/* Soft Modern Melancholic Winter Desktop Wallpaper */}
      <img
        src={snowyWindowArtwork}
        alt="Winter desktop wallpaper"
        className="absolute inset-0 w-full h-full object-cover scale-110"
        style={{ filter: 'blur(14px) brightness(0.58) saturate(0.9)' }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(15, 23, 42, 0.25) 0%, rgba(7, 8, 13, 0.72) 100%)',
        }}
      />

      {/* Retro WordPad Window */}
      <div className="relative z-10 w-full rounded-[10px] bg-[#d4d0c8] p-[4px] shadow-[0_32px_90px_rgba(0,0,0,0.72)] border border-[#ffffff]/60 animate__animated animate__zoomIn ui-beat-pop">
        {/* Classic Titlebar (`iniipall - WordPad`) */}
        <div
          className="px-4 py-2.5 flex items-center justify-between rounded-t-[6px] text-white"
          style={{
            background: 'linear-gradient(90deg, #0a246a 0%, #3a6ea5 100%)',
          }}
        >
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-[3px] bg-[#f8fafc] text-[#0a246a] font-editorial font-bold text-[14px] flex items-center justify-center">
              W
            </div>
            <span className="text-[19px] font-semibold tracking-[-0.01em]">
              iniipall - WordPad
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[#111827] text-[15px] font-bold">
            <span className="w-7 h-7 bg-[#d4d0c8] border border-white border-r-[#404040] border-b-[#404040] flex items-center justify-center">
              _
            </span>
            <span className="w-7 h-7 bg-[#d4d0c8] border border-white border-r-[#404040] border-b-[#404040] flex items-center justify-center">
              □
            </span>
            <span className="w-7 h-7 bg-[#d4d0c8] border border-white border-r-[#404040] border-b-[#404040] flex items-center justify-center">
              ×
            </span>
          </div>
        </div>

        {/* Classic Menu + Formatting Bar */}
        <div className="px-4 py-2 bg-[#ece9d8] border-b border-[#aca899] flex items-center gap-6 text-[16px] text-[#1f2937]">
          <span>File</span>
          <span>Edit</span>
          <span>View</span>
          <span>Insert</span>
          <span>Format</span>
          <span>Help</span>
        </div>
        <div className="px-4 py-2.5 bg-[#ece9d8] border-b border-[#aca899] flex items-center gap-3 text-[15px] text-[#1f2937]">
          <span className="px-3 py-1 bg-white border border-[#7f9db9]">
            Fraunces
          </span>
          <span className="px-2.5 py-1 bg-white border border-[#7f9db9]">
            44
          </span>
          <span className="px-2.5 py-1 bg-[#d4d0c8] border border-[#808080] font-bold">
            B
          </span>
          <span className="px-2.5 py-1 bg-[#d4d0c8] border border-[#808080] italic">
            I
          </span>
          <span className="px-2.5 py-1 bg-[#d4d0c8] border border-[#808080] underline">
            U
          </span>
        </div>

        {/* Retro Inch Ruler */}
        <div className="px-10 py-1.5 bg-[#f1efe2] border-b border-[#aca899] flex justify-between text-[13px] font-code text-[#475569]">
          <span>1</span>
          <span>·</span>
          <span>2</span>
          <span>·</span>
          <span>3</span>
          <span>·</span>
          <span>4</span>
          <span>·</span>
          <span>5</span>
          <span>·</span>
          <span>6</span>
        </div>

        {/* Crisp Off-White Document Page */}
        <div className="bg-[#fbfaf7] px-[56px] py-[76px] min-h-[450px] border-t border-[#9ca3af] flex flex-col justify-center gap-7 text-[#111827]">
          <div className="font-editorial text-[48px] font-medium leading-[1.2] tracking-[-0.02em]">
            <KineticTypedText
              words={cue15.words}
              clipTime={clipTime}
              showCaret={!showLine2}
              caretColor="#1e3a8a"
              accentClassName="text-[#991b1b] italic"
            />
          </div>

          {showLine2 && (
            <div className="font-editorial text-[48px] font-medium leading-[1.2] tracking-[-0.02em]">
              <KineticTypedText
                words={cue16.words}
                clipTime={clipTime}
                showCaret
                caretColor="#1e3a8a"
                accentClassName="text-[#991b1b] italic"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   SCENE 8: DEEP CRIMSON APPLE MUSIC LYRICS (56.45s .. 67.00s)
   ============================================================================ */
export function AppleMusicScene({ clipTime }: { clipTime: number }) {
  const cue17 = getCue('cue-17');
  const firstHalf = cue17.words.slice(0, 2); // "Merry Christmas,"
  const secondHalf = cue17.words.slice(2); // "please don't call"

  const progressRatio = clamp((clipTime - 56.45) / (REFF_DURATION - 56.45), 0, 1);
  const overallProgress = lerp(0.84, 1.0, progressRatio);
  const fadeOutBlack =
    clipTime >= 65.5 ? smootherstep(65.5, REFF_DURATION, clipTime) : 0;

  return (
    <div className="relative w-full h-full bg-[#1a0408] text-[#fff8f5] overflow-hidden select-none flex flex-col justify-between px-[88px] py-[76px]">
      {/* Rich Deep Crimson Ambient Backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 28% 24%, rgba(153, 27, 27, 0.72) 0%, rgba(88, 12, 24, 0.88) 44%, #180307 100%)',
        }}
      />
      <img
        src={crimsonStageArtwork}
        alt="Crimson winter stage"
        className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-screen"
        style={{ filter: 'blur(26px) saturate(1.25)' }}
      />

      {/* Apple Music Top Track Strip */}
      <div className="relative z-10 flex items-center gap-5">
        <img
          src={crimsonStageArtwork}
          alt="Bleachers artwork"
          className="w-[86px] h-[86px] rounded-[14px] object-cover border border-white/15"
        />
        <div className="min-w-0 flex-1">
          <div className="text-[26px] font-semibold tracking-[-0.02em] text-white truncate">
            Merry Christmas, Please Don&apos;t Call
          </div>
          <div className="mt-1 text-[20px] text-[#fecdd3]/80">Bleachers</div>
        </div>
      </div>

      {/* Hero Expressive Crimson Lyrics */}
      <div className="relative z-10 my-auto py-8 animate__animated animate__fadeInUp ui-beat-pop">
        <div className="font-editorial text-[68px] font-semibold leading-[1.15] tracking-[-0.03em]">
          <KineticWordGlowLyrics
            words={firstHalf}
            clipTime={clipTime}
            litColor="#fff7f2"
            mutedColor="rgba(254, 205, 211, 0.34)"
            accentColor="#ffe4e6"
            glowColor="rgba(255, 228, 230, 0.55)"
          />
        </div>
        <div className="mt-4 font-editorial text-[72px] font-medium italic leading-[1.14] tracking-[-0.025em]">
          <KineticWordGlowLyrics
            words={secondHalf}
            clipTime={clipTime}
            litColor="#fff1f2"
            mutedColor="rgba(254, 205, 211, 0.28)"
            accentColor="#fda4af"
            glowColor="rgba(251, 113, 133, 0.68)"
          />
        </div>
      </div>

      {/* Bottom Scrubber + Diegetic `Lirik · iniipall` Footer */}
      <div className="relative z-10">
        <div className="h-2 w-full rounded-full bg-white/20 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#fff5f5]"
            style={{ width: `${(overallProgress * 100).toFixed(1)}%` }}
          />
        </div>
        <div className="mt-3.5 flex items-center justify-between text-[18px] font-medium text-[#fecdd3]/75 tabular-nums">
          <span>{formatTime(clipTime)}</span>
          <span className="tracking-[0.04em] text-[#ffe4e6]/85">
            Lirik · iniipall
          </span>
          <span>-{formatTime(Math.max(0, REFF_DURATION - clipTime))}</span>
        </div>
      </div>

      {/* Smooth 1.5s Visual Black Fade-out Overlay (65.50s .. 67.00s) */}
      {fadeOutBlack > 0 && (
        <div
          className="pointer-events-none absolute inset-0 z-30 bg-[#000000]"
          style={{ opacity: fadeOutBlack }}
        />
      )}
    </div>
  );
}
