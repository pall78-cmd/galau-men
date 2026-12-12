import {
  BellOff,
  ChevronRight,
  Compass,
  Heart,
  MapPin,
  Mic,
  Moon,
  MoreHorizontal,
  Pause,
  PhoneOff,
  Search,
  Share,
  SkipBack,
  SkipForward,
  User,
  Video,
  Wifi,
} from 'lucide-react';
import streetlampArtwork from '../assets/images/streetlamp_wet_asphalt_1796998306053.jpg';
import { REFF_CUES } from '../data/songData';
import {
  clamp,
  computeStreetlightIntensity,
  lerp,
} from '../utils/navigationMath';
import { easeOutBack, easeOutCubic, smootherstep } from '../utils/uiLirikEngine';
import { KineticTypedText, KineticWordGlowLyrics } from './KineticLyrics';

function getCue(id: string) {
  return REFF_CUES.find((c) => c.id === id) ?? REFF_CUES[0];
}

/* ============================================================================
   SCENE 1: GOOGLE MAPS DARK MODE (0.00s .. 13.45s)
   ============================================================================ */
export function MapsScene({ clipTime }: { clipTime: number }) {
  const cue1 = getCue('cue-1');
  const cue2 = getCue('cue-2');
  const cue3 = getCue('cue-3');

  const isCue2 = clipTime >= cue2.time - 0.05;
  const activeSearchCue = isCue2 ? cue2 : cue1;
  const showIntroPlaceholder = clipTime < cue1.time;

  const lampIntensity = computeStreetlightIntensity(clipTime);
  const routeProgress = clamp((clipTime - 0.4) / 11.8, 0.08, 0.96);

  // Smooth marker position along stylized dark winter road path
  const pinX = lerp(310, 748, easeOutCubic(routeProgress));
  const pinY = lerp(640, 410, easeOutCubic(routeProgress));

  return (
    <div className="relative w-full h-full bg-[#0d121b] text-[#e8edf5] overflow-hidden select-none">
      {/* Dark Winter City Grid Map Vector Canvas */}
      <svg
        viewBox="0 0 1080 1080"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="mapsWinterGlow" cx="68%" cy="40%" r="48%">
            <stop
              offset="0%"
              stopColor="#f59e0b"
              stopOpacity={0.22 * lampIntensity}
            />
            <stop offset="55%" stopColor="#1e3a5f" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#0d121b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="routeCyan" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#60a5fa" />
          </linearGradient>
        </defs>

        <rect width="1080" height="1080" fill="#0e141f" />
        {/* Subtle river / winter bay */}
        <path
          d="M -60 820 Q 340 730 560 810 T 1140 760 L 1140 1120 L -60 1120 Z"
          fill="#0b1526"
        />
        {/* Subtle city blocks */}
        <g fill="#151d2b" stroke="#1b2638" strokeWidth="2">
          <rect x="70" y="210" width="190" height="140" rx="14" />
          <rect x="295" y="210" width="220" height="140" rx="14" />
          <rect x="550" y="210" width="210" height="140" rx="14" />
          <rect x="795" y="210" width="210" height="140" rx="14" />
          <rect x="70" y="385" width="190" height="180" rx="14" />
          <rect x="295" y="385" width="220" height="180" rx="14" />
          <rect x="550" y="385" width="210" height="180" rx="14" />
          <rect x="795" y="385" width="210" height="180" rx="14" />
          <rect x="70" y="600" width="190" height="165" rx="14" />
          <rect x="295" y="600" width="220" height="165" rx="14" />
          <rect x="550" y="600" width="210" height="165" rx="14" />
          <rect x="795" y="600" width="210" height="165" rx="14" />
        </g>

        {/* Secondary roads */}
        <g stroke="#202c3f" strokeWidth="10" fill="none">
          <path d="M 0 368 H 1080" />
          <path d="M 0 582 H 1080" />
          <path d="M 278 120 V 860" />
          <path d="M 532 120 V 860" />
          <path d="M 778 120 V 860" />
        </g>

        {/* Streetlamp flicker glow synced to cue-2 */}
        <rect width="1080" height="1080" fill="url(#mapsWinterGlow)" />

        {/* Subtle road labels */}
        <text
          x="312"
          y="358"
          fill="#64748b"
          fontSize="16"
          fontWeight="600"
          letterSpacing="0.06em"
        >
          UPTIGHT AVE
        </text>
        <text
          x="568"
          y="572"
          fill="#64748b"
          fontSize="16"
          fontWeight="600"
          letterSpacing="0.06em"
        >
          STREETLIGHT BLVD
        </text>

        {/* Route shadow + glowing route line */}
        <path
          d="M 278 680 L 278 582 L 532 582 L 532 368 L 778 368"
          fill="none"
          stroke="#1d4ed8"
          strokeOpacity="0.32"
          strokeWidth="22"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 278 680 L 278 582 L 532 582 L 532 368 L 778 368"
          fill="none"
          stroke="url(#routeCyan)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Origin dot */}
        <circle cx="278" cy="680" r="14" fill="#1e293b" stroke="#60a5fa" strokeWidth="5" />

        {/* Moving winter cursor ring */}
        <circle
          cx={pinX}
          cy={pinY}
          r="24"
          fill="#60a5fa"
          fillOpacity="0.2"
        />
        <circle cx={pinX} cy={pinY} r="10" fill="#93c5fd" stroke="#0f172a" strokeWidth="3" />

        {/* Red Destination Pin */}
        <g transform="translate(778, 368)">
          <circle
            cx="0"
            cy="0"
            r="34"
            fill="#ef4444"
            fillOpacity={0.18 * lampIntensity}
          />
          <path
            d="M 0 -46 C -16 -46 -28 -34 -28 -18 C -28 2 0 22 0 22 C 0 22 28 2 28 -18 C 28 -34 16 -46 0 -46 Z"
            fill="#ea4335"
            stroke="#0f172a"
            strokeWidth="3"
          />
          <circle cx="0" cy="-19" r="9" fill="#0f172a" />
        </g>
      </svg>

      {/* Top Search Bar + Category Pills (generous 88px left padding against zoom clipping) */}
      <div className="relative z-10 px-[88px] pt-[74px]">
        <div className="flex items-center gap-4 rounded-full bg-[#1a2232]/95 px-7 py-5 shadow-[0_18px_48px_rgba(0,0,0,0.55)] border border-[#334155]/60">
          <MapPin className="w-7 h-7 text-[#ea4335] shrink-0" />
          <div className="flex-1 min-w-0 text-[28px] font-medium tracking-[-0.015em] leading-[1.25] text-[#f8fafc]">
            {showIntroPlaceholder ? (
              <span className="text-[#94a3b8]">Search winter streets…</span>
            ) : (
              <KineticTypedText
                key={activeSearchCue.id}
                words={activeSearchCue.words}
                clipTime={clipTime}
                showCaret
                caretColor="#60a5fa"
                accentClassName="text-[#fbbf24]"
              />
            )}
          </div>
          <Mic className="w-6 h-6 text-[#94a3b8] shrink-0" />
        </div>

        {/* Floating Category Pills with Diegetic `iniipall` Watermark */}
        <div className="mt-5 flex items-center gap-3.5">
          <div className="rounded-full bg-[#1a2232]/90 px-5 py-2.5 text-[18px] font-medium text-[#cbd5e1] border border-[#334155]/55">
            Coffee
          </div>
          <div className="rounded-full bg-[#1a2232]/90 px-5 py-2.5 text-[18px] font-medium text-[#cbd5e1] border border-[#334155]/55">
            Streetlights
          </div>
          <div className="rounded-full bg-[#24324a]/95 px-5 py-2.5 text-[18px] font-semibold text-[#93c5fd] border border-[#3b82f6]/40">
            iniipall
          </div>
          <div className="rounded-full bg-[#1a2232]/90 px-5 py-2.5 text-[18px] font-medium text-[#cbd5e1] border border-[#334155]/55">
            Transit
          </div>
        </div>
      </div>

      {/* Bottom Sheet */}
      <div className="absolute inset-x-0 bottom-0 z-10 px-[64px] pb-[44px] animate__animated animate__fadeInUp ui-beat-pop">
        <div className="rounded-[34px] bg-[#141b27]/96 px-10 pt-5 pb-9 border border-[#334155]/60 shadow-[0_-18px_60px_rgba(0,0,0,0.65)]">
          <div className="mx-auto mb-5 h-1.5 w-14 rounded-full bg-[#475569]/70" />
          <div className="flex items-start justify-between gap-6">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3 text-[19px] font-semibold text-[#60a5fa]">
                <Compass className="w-5 h-5" />
                <span>Bleachers · 4 min (1.2 mi)</span>
              </div>
              <h2 className="mt-2.5 font-editorial text-[34px] font-medium leading-[1.2] tracking-[-0.02em] text-[#f8fafc]">
                {clipTime >= cue3.time - 0.05 ? (
                  <KineticTypedText
                    words={cue3.words}
                    clipTime={clipTime}
                    accentClassName="text-[#fca5a5] italic"
                  />
                ) : (
                  <span>Merry Christmas, Please Don&apos;t Call</span>
                )}
              </h2>
              <p className="mt-2 text-[19px] text-[#94a3b8]">
                Streetlight Blvd · Saved by iniipall
              </p>
            </div>
            <div className="shrink-0 rounded-full bg-[#2563eb] px-6 py-3.5 text-[20px] font-semibold text-white">
              Start
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   SCENE 2: SPOTIFY PLAYER & SYNCED LYRICS (13.45s .. 21.95s)
   ============================================================================ */
export function SpotifyScene({ clipTime }: { clipTime: number }) {
  const cue4 = getCue('cue-4');
  const cue5 = getCue('cue-5');
  const cue6 = getCue('cue-6');

  const scrollT = smootherstep(13.55, 14.85, clipTime);
  const headerOffsetY = lerp(0, -138, scrollT);
  const songProgress = clamp((clipTime - 13.45) / (21.95 - 13.45), 0.18, 0.88);

  return (
    <div className="relative w-full h-full bg-gradient-to-b from-[#131b2b] via-[#0c111c] to-[#07090f] text-[#f8fafc] overflow-hidden select-none">
      {/* Subtle melancholic winter ambient glow */}
      <div
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[780px] h-[520px] rounded-full opacity-35"
        style={{
          background:
            'radial-gradient(circle, rgba(96, 165, 250, 0.35) 0%, rgba(15, 23, 42, 0) 72%)',
        }}
      />

      <div
        className="relative z-10 px-[86px] pt-[66px]"
        style={{ transform: `translate3d(0, ${headerOffsetY.toFixed(1)}px, 0)` }}
      >
        {/* Spotify Top Bar with Diegetic `Lirik - iniipall` */}
        <div className="flex items-center justify-between text-[#cbd5e1]">
          <div className="text-[18px] font-semibold uppercase tracking-[0.14em] text-[#94a3b8]">
            Playing from Winter Mix
          </div>
          <div className="rounded-full bg-[#1e293b]/80 px-4 py-1.5 text-[18px] font-semibold text-[#e2e8f0] border border-[#334155]/50">
            Lirik - iniipall
          </div>
        </div>

        {/* Brief Album Player Header */}
        <div className="mt-7 flex items-center gap-6 rounded-[24px] bg-[#161f30]/85 p-5 border border-[#334155]/40">
          <img
            src={streetlampArtwork}
            alt="Album cover"
            className="w-[104px] h-[104px] rounded-[14px] object-cover shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="text-[26px] font-bold tracking-[-0.02em] text-white truncate">
              Merry Christmas, Please Don&apos;t Call
            </div>
            <div className="mt-1 text-[20px] font-medium text-[#94a3b8]">
              Bleachers
            </div>
            <div className="mt-3.5 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#f8fafc]"
                style={{ width: `${(songProgress * 100).toFixed(1)}%` }}
              />
            </div>
          </div>
          <div className="flex items-center gap-4 pr-2 text-white/85">
            <SkipBack className="w-6 h-6" />
            <div className="w-12 h-12 rounded-full bg-white text-[#0b101b] flex items-center justify-center">
              <Pause className="w-6 h-6 fill-current" />
            </div>
            <SkipForward className="w-6 h-6" />
          </div>
        </div>

        {/* Synced Lyrics Card */}
        <div className="mt-8 rounded-[28px] bg-[#1b293e] px-[64px] py-[56px] border border-white/10 animate__animated animate__fadeInUp ui-beat-pop">
          <div className="flex items-center justify-between mb-9">
            <span className="text-[20px] font-bold uppercase tracking-[0.12em] text-[#93c5fd]">
              Lyrics
            </span>
            <MoreHorizontal className="w-6 h-6 text-[#94a3b8]" />
          </div>

          <div className="space-y-10">
            <div className="text-[44px] font-bold leading-[1.22] tracking-[-0.025em]">
              <KineticWordGlowLyrics
                words={cue4.words}
                clipTime={clipTime}
                litColor="#ffffff"
                mutedColor="rgba(148, 163, 184, 0.36)"
                accentColor="#93c5fd"
                glowColor="rgba(147, 197, 253, 0.42)"
              />
            </div>

            <div className="text-[44px] font-bold leading-[1.22] tracking-[-0.025em]">
              <KineticWordGlowLyrics
                words={cue5.words}
                clipTime={clipTime}
                litColor="#ffffff"
                mutedColor="rgba(148, 163, 184, 0.32)"
                accentColor="#cbd5e1"
                glowColor="rgba(248, 250, 252, 0.34)"
              />
            </div>

            <div className="text-[46px] font-bold leading-[1.22] tracking-[-0.025em]">
              <KineticWordGlowLyrics
                words={cue6.words}
                clipTime={clipTime}
                litColor="#ffffff"
                mutedColor="rgba(148, 163, 184, 0.28)"
                accentColor="#f87171"
                glowColor="rgba(248, 113, 113, 0.48)"
                accentItalic
              />
            </div>
          </div>

          <div className="mt-11 flex items-center justify-between pt-6 border-t border-white/10 text-[18px] text-[#94a3b8]">
            <span>Bleachers · Merry Christmas, Please Don&apos;t Call</span>
            <Share className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   SCENE 3: iOS SETTINGS DARK MODE (21.95s .. 30.65s)
   ============================================================================ */
export function SettingsScene({ clipTime }: { clipTime: number }) {
  const cue7 = getCue('cue-7');
  const cue8 = getCue('cue-8');

  const toggleProgress = easeOutBack(clamp((clipTime - 22.7) / 0.55, 0, 1));
  const toggleOn = clipTime >= 22.7;

  return (
    <div className="relative w-full h-full bg-[#000000] text-[#ffffff] overflow-hidden select-none px-[84px] pt-[74px]">
      <div className="flex items-end justify-between">
        <h2 className="text-[48px] font-bold tracking-[-0.03em] leading-none">
          Settings
        </h2>
      </div>

      {/* Search Field */}
      <div className="mt-6 flex items-center gap-3 rounded-[16px] bg-[#1c1c1e] px-5 py-3.5 text-[#8e8e93]">
        <Search className="w-6 h-6" />
        <span className="text-[22px]">Search</span>
      </div>

      {/* Apple ID Profile Card (`iniipall`) */}
      <div className="mt-7 flex items-center gap-5 rounded-[22px] bg-[#1c1c1e] px-6 py-5 border border-[#2c2c2e]/70 animate__animated animate__fadeIn ui-beat-pop">
        <div className="w-[74px] h-[74px] rounded-full bg-gradient-to-br from-[#334155] to-[#1e293b] flex items-center justify-center text-[30px] font-semibold text-[#e2e8f0] shrink-0">
          <User className="w-9 h-9 text-[#cbd5e1]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[28px] font-semibold tracking-[-0.02em] text-white">
            iniipall
          </div>
          <div className="mt-0.5 text-[19px] text-[#8e8e93]">
            Apple Account, iCloud+, Media &amp; Purchases
          </div>
        </div>
        <ChevronRight className="w-6 h-6 text-[#636366]" />
      </div>

      {/* Grouped Section 1: Wi-Fi / Golden Boy Row */}
      <div className="mt-7 rounded-[22px] bg-[#1c1c1e] border border-[#2c2c2e]/70 divide-y divide-[#2c2c2e]">
        <div className="flex items-center justify-between gap-5 px-6 py-6">
          <div className="flex items-start gap-5 min-w-0 flex-1">
            <div className="w-11 h-11 rounded-[11px] bg-[#0a84ff] flex items-center justify-center shrink-0 mt-1">
              <Wifi className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[17px] font-semibold uppercase tracking-[0.06em] text-[#8e8e93]">
                Wi-Fi · Connected
              </div>
              <div className="mt-1.5 text-[30px] font-semibold leading-[1.24] tracking-[-0.02em] text-white">
                <KineticTypedText
                  words={cue7.words}
                  clipTime={clipTime}
                  accentClassName="text-[#fbbf24]"
                />
              </div>
            </div>
          </div>

          {/* Animated Green Toggle Switch */}
          <div
            className="w-[84px] h-[48px] rounded-full p-1 shrink-0 transition-none"
            style={{
              backgroundColor: toggleOn ? '#30d158' : '#39393d',
            }}
          >
            <div
              className="w-[40px] h-[40px] rounded-full bg-white shadow-md"
              style={{
                transform: `translate3d(${(toggleProgress * 36).toFixed(1)}px, 0, 0)`,
              }}
            />
          </div>
        </div>

        {/* Focus / Do Not Disturb Row */}
        <div className="flex items-center justify-between gap-5 px-6 py-5">
          <div className="flex items-center gap-5">
            <div className="w-11 h-11 rounded-[11px] bg-[#5e5ce6] flex items-center justify-center shrink-0">
              <Moon className="w-6 h-6 text-white" />
            </div>
            <span className="text-[24px] font-medium text-white">
              Focus · Silence Calls
            </span>
          </div>
          <span className="text-[22px] text-[#8e8e93]">On</span>
        </div>
      </div>

      {/* Grouped Section 2: Awful Every Time Row */}
      <div className="mt-7 rounded-[22px] bg-[#1c1c1e] border border-[#2c2c2e]/70 px-6 py-6">
        <div className="flex items-start gap-5">
          <div className="w-11 h-11 rounded-[11px] bg-[#ff453a] flex items-center justify-center shrink-0 mt-1">
            <BellOff className="w-6 h-6 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[17px] font-semibold uppercase tracking-[0.06em] text-[#8e8e93]">
              Notifications · Muted
            </div>
            <div className="mt-1.5 text-[30px] font-semibold leading-[1.24] tracking-[-0.02em] text-white">
              <KineticTypedText
                words={cue8.words}
                clipTime={clipTime}
                accentClassName="text-[#fca5a5]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   SCENE 4: CHAT / DM DARK MODE (30.65s .. 35.60s)
   ============================================================================ */
export function ChatScene({ clipTime }: { clipTime: number }) {
  const cue9 = getCue('cue-9');
  const cue10 = getCue('cue-10');

  const inPop = easeOutBack(clamp((clipTime - (cue9.time - 0.05)) / 0.42, 0, 1));
  const outPop = easeOutBack(clamp((clipTime - (cue10.time - 0.05)) / 0.42, 0, 1));
  const heartPop = easeOutBack(clamp((clipTime - 34.65) / 0.36, 0, 1));

  return (
    <div className="relative w-full h-full bg-[#090b10] text-[#f8fafc] overflow-hidden select-none flex flex-col">
      {/* Frosted Contact Header (`iniipall`) */}
      <div className="px-[80px] pt-[68px] pb-6 bg-[#111520]/90 border-b border-[#1e293b]/70 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-[62px] h-[62px] rounded-full bg-gradient-to-br from-[#3b4c6b] to-[#1e293b] flex items-center justify-center text-[24px] font-bold text-[#f1f5f9] border border-white/10">
            i
          </div>
          <div>
            <div className="text-[26px] font-semibold tracking-[-0.015em] text-white">
              iniipall
            </div>
            <div className="text-[17px] text-[#94a3b8]">
              December · Last seen 11:42 PM
            </div>
          </div>
        </div>
        <div className="flex items-center gap-5 text-[#64748b]">
          <PhoneOff className="w-6 h-6" />
          <Video className="w-6 h-6" />
        </div>
      </div>

      {/* Chat Thread */}
      <div className="flex-1 px-[84px] py-[66px] flex flex-col justify-center gap-12">
        <div className="text-center text-[17px] font-medium tracking-[0.04em] text-[#64748b]">
          Today · 11:58 PM
        </div>

        {/* Incoming Bubble */}
        <div
          className="self-start max-w-[780px] rounded-[30px] rounded-bl-[10px] bg-[#1f2430] px-9 py-7 border border-[#334155]/45 shadow-[0_18px_42px_rgba(0,0,0,0.45)]"
          style={{
            opacity: clamp(inPop, 0, 1),
            transform: `translate3d(0, ${((1 - inPop) * 26).toFixed(1)}px, 0) scale(${lerp(0.88, 1, inPop).toFixed(3)})`,
            transformOrigin: 'left bottom',
          }}
        >
          <div className="text-[36px] font-semibold leading-[1.24] tracking-[-0.02em]">
            <KineticWordGlowLyrics
              words={cue9.words}
              clipTime={clipTime}
              litColor="#f8fafc"
              mutedColor="rgba(148, 163, 184, 0.42)"
              accentColor="#93c5fd"
              glowColor="rgba(147, 197, 253, 0.35)"
            />
          </div>
        </div>

        {/* Outgoing Bubble with Heart Reaction Pop */}
        {clipTime >= cue10.time - 0.15 && (
          <div
            className="relative self-end max-w-[780px] rounded-[30px] rounded-br-[10px] bg-gradient-to-br from-[#284b7e] to-[#1d365d] px-9 py-7 border border-[#60a5fa]/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
            style={{
              opacity: clamp(outPop, 0, 1),
              transform: `translate3d(0, ${((1 - outPop) * 26).toFixed(1)}px, 0) scale(${lerp(0.88, 1, outPop).toFixed(3)})`,
              transformOrigin: 'right bottom',
            }}
          >
            <div className="text-[36px] font-semibold leading-[1.24] tracking-[-0.02em]">
              <KineticWordGlowLyrics
                words={cue10.words}
                clipTime={clipTime}
                litColor="#ffffff"
                mutedColor="rgba(203, 213, 225, 0.45)"
                accentColor="#fde68a"
                glowColor="rgba(253, 230, 138, 0.42)"
              />
            </div>

            {clipTime >= 34.65 && (
              <div
                className="absolute -top-6 -left-5 rounded-full bg-[#161922] px-3.5 py-2 border border-[#ef4444]/40 shadow-lg flex items-center gap-1.5 animate__animated animate__heartBeat ui-beat-heart"
                style={{
                  opacity: clamp(heartPop, 0, 1),
                  transform: `scale(${lerp(0.3, 1, heartPop).toFixed(3)})`,
                }}
              >
                <Heart className="w-6 h-6 text-[#ef4444] fill-[#ef4444]" />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Message Input Bar */}
      <div className="px-[84px] pb-[56px]">
        <div className="rounded-full bg-[#141924] px-7 py-4 border border-[#263145] flex items-center justify-between text-[#64748b] text-[22px]">
          <span>Message…</span>
          <span className="text-[18px] font-medium text-[#475569]">
            Delivered
          </span>
        </div>
      </div>
    </div>
  );
}
