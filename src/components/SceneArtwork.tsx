import { useEffect, useState } from 'react';
import introSnowyWindow from '../assets/images/intro_snowy_window_1796998304450.jpg';
import streetlampWetAsphalt from '../assets/images/streetlamp_wet_asphalt_1796998306053.jpg';
import emptyChristmasHall from '../assets/images/empty_christmas_hall_1796998303444.jpg';
import burntLetterDesk from '../assets/images/burnt_letter_desk_1796998306208.jpg';
import crimsonStageSilhouette from '../assets/images/crimson_stage_silhouette_1796998305166.jpg';

export const SCENE_ART_ASSETS = {
  introSnowyWindow,
  streetlampWetAsphalt,
  emptyChristmasHall,
  burntLetterDesk,
  crimsonStageSilhouette,
} as const;

export function usePreloadSceneArtwork() {
  useEffect(() => {
    const urls = Object.values(SCENE_ART_ASSETS);
    for (const url of urls) {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.src = url;
    }
  }, []);
}

interface PhotographicBackdropProps {
  src: string;
  alt: string;
  sceneProgress: number;
  baseOpacity?: number;
  scrimTone?: 'ink' | 'crimson' | 'amber';
  zoomStart?: number;
  zoomEnd?: number;
}

export function PhotographicBackdrop({
  src,
  alt,
  sceneProgress,
  baseOpacity = 0.72,
  scrimTone = 'ink',
  zoomStart = 1.01,
  zoomEnd = 1.07,
}: PhotographicBackdropProps) {
  const [failed, setFailed] = useState(false);
  const scale = zoomStart + (zoomEnd - zoomStart) * Math.min(1, Math.max(0, sceneProgress));

  const scrimClass =
    scrimTone === 'crimson'
      ? 'bg-gradient-to-t from-[#12060a]/95 via-[#18080e]/60 to-[#0b0407]/55'
      : scrimTone === 'amber'
        ? 'bg-gradient-to-t from-[#07080d]/92 via-[#0b0d14]/55 to-[#07080d]/45'
        : 'bg-gradient-to-t from-[#07080d]/94 via-[#0b0d14]/65 to-[#07080d]/50';

  const fallbackClass =
    scrimTone === 'crimson'
      ? 'from-[#280b14] via-[#18080e] to-[#0a0407]'
      : 'from-[#161b26] via-[#0b0d14] to-[#07080d]';

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden animate-iris-reveal" aria-hidden="true">
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover will-change-transform"
          style={{
            opacity: baseOpacity,
            transform: `scale(${scale.toFixed(4)})`,
          }}
        />
      ) : (
        <div className={`h-full w-full bg-gradient-to-b ${fallbackClass}`} />
      )}
      <div className={`absolute inset-0 ${scrimClass}`} />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, transparent 32%, rgba(7, 8, 13, 0.58) 100%)',
        }}
      />
    </div>
  );
}

const SNOW_PARTICLES = [
  { x: 12, speed: 14, delay: 0.1, r: 1.4, o: 0.35 },
  { x: 24, speed: 11, delay: 1.7, r: 1.1, o: 0.25 },
  { x: 37, speed: 16, delay: 0.8, r: 1.6, o: 0.38 },
  { x: 48, speed: 12, delay: 2.3, r: 1.2, o: 0.26 },
  { x: 61, speed: 15, delay: 0.5, r: 1.5, o: 0.32 },
  { x: 74, speed: 13, delay: 1.9, r: 1.1, o: 0.28 },
  { x: 86, speed: 17, delay: 1.1, r: 1.5, o: 0.36 },
  { x: 92, speed: 12, delay: 2.8, r: 1.2, o: 0.22 },
];

export function WinterRainParticles({ clipTime }: { clipTime: number }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {SNOW_PARTICLES.map((p, idx) => {
        const y = ((clipTime * p.speed + p.delay * 17) % 108) - 4;
        const drift = Math.sin(clipTime * 1.1 + idx) * 1.2;
        return (
          <circle
            key={idx}
            cx={(p.x + drift).toFixed(2)}
            cy={y.toFixed(2)}
            r={p.r * 0.22}
            fill="#eef0f5"
            fillOpacity={p.o}
          />
        );
      })}
    </svg>
  );
}

export function MetronomePendulumArtwork({ clipTime }: { clipTime: number }) {
  // 112 BPM pendulum sweep left-right across bottom arc
  const beatAngle = Math.sin((clipTime * 112 * Math.PI) / 60) * 24;
  return (
    <svg
      viewBox="0 0 800 500"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
      aria-hidden="true"
    >
      <circle cx="400" cy="420" r="240" fill="none" stroke="#1c2231" strokeWidth="1" strokeDasharray="3 8" />
      <circle cx="400" cy="420" r="170" fill="none" stroke="#262e40" strokeWidth="1" />
      <path d="M 220 260 A 220 220 0 0 1 580 260" fill="none" stroke="#e8b86d" strokeOpacity="0.22" strokeWidth="1.5" />
      <g transform={`rotate(${beatAngle.toFixed(2)} 400 420)`}>
        <line x1="400" y1="420" x2="400" y2="128" stroke="#e8b86d" strokeOpacity="0.5" strokeWidth="1.5" />
        <polygon points="392,162 408,162 404,186 396,186" fill="#e8b86d" fillOpacity="0.6" />
        <circle cx="400" cy="128" r="4" fill="#eef0f5" fillOpacity="0.7" />
      </g>
      <circle cx="400" cy="420" r="5" fill="#e8b86d" fillOpacity="0.75" />
    </svg>
  );
}

export function MoonlightBlindsArtwork() {
  return (
    <svg
      viewBox="0 0 1000 700"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <g opacity="0.22" transform="rotate(-14 500 350)">
        {Array.from({ length: 11 }).map((_, idx) => (
          <rect
            key={idx}
            x="-100"
            y={idx * 68}
            width="1200"
            height="24"
            fill="#1f293d"
          />
        ))}
      </g>
      <rect x="64" y="64" width="220" height="320" fill="none" stroke="#eef0f5" strokeOpacity="0.06" strokeWidth="1" />
      <line x1="174" y1="64" x2="174" y2="384" stroke="#eef0f5" strokeOpacity="0.05" strokeWidth="1" />
      <line x1="64" y1="224" x2="284" y2="224" stroke="#eef0f5" strokeOpacity="0.05" strokeWidth="1" />
    </svg>
  );
}

export function AngryAcousticSlitArtwork({ clipTime }: { clipTime: number }) {
  const waveShift = Math.sin(clipTime * 7) * 5;
  return (
    <svg
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <rect x="396" y="0" width="8" height="500" fill="#9f1239" fillOpacity="0.14" />
      <line x1="400" y1="0" x2="400" y2="500" stroke="#fb7185" strokeOpacity="0.32" strokeWidth="1" />
      <path
        d={`M 120 250 Q 260 ${228 + waveShift} 400 250 T 680 250`}
        fill="none"
        stroke="#fb7185"
        strokeOpacity="0.24"
        strokeWidth="1.2"
      />
      <path
        d={`M 160 250 Q 280 ${274 - waveShift} 400 250 T 640 250`}
        fill="none"
        stroke="#e8b86d"
        strokeOpacity="0.18"
        strokeWidth="1"
      />
    </svg>
  );
}

export function EchoVinylArtwork({ clipTime }: { clipTime: number }) {
  const spin = (clipTime * 22) % 360;
  return (
    <svg
      viewBox="0 0 600 600"
      className="pointer-events-none absolute inset-0 m-auto h-[82%] w-[82%] opacity-45"
      aria-hidden="true"
    >
      <g transform={`rotate(${spin.toFixed(1)} 300 300)`}>
        <circle cx="300" cy="300" r="240" fill="none" stroke="#eef0f5" strokeOpacity="0.09" strokeWidth="1" />
        <circle cx="300" cy="300" r="196" fill="none" stroke="#eef0f5" strokeOpacity="0.07" strokeWidth="1" strokeDasharray="16 10" />
        <circle cx="300" cy="300" r="152" fill="none" stroke="#e8b86d" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="8 14" />
        <circle cx="300" cy="300" r="108" fill="none" stroke="#eef0f5" strokeOpacity="0.08" strokeWidth="1" />
        <circle cx="300" cy="300" r="46" fill="none" stroke="#9f1239" strokeOpacity="0.28" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

export function CedarBotanicalMargin() {
  return (
    <svg
      viewBox="0 0 120 120"
      className="pointer-events-none absolute bottom-3 right-4 h-24 w-24 text-[#e8b86d] opacity-28"
      aria-hidden="true"
    >
      <path d="M 16 104 Q 54 68 96 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M 40 80 L 24 62 M 40 80 L 58 74" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <path d="M 58 62 L 42 42 M 58 62 L 78 54" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <path d="M 76 42 L 62 24 M 76 42 L 96 36" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <circle cx="34" cy="86" r="2.2" fill="#fb7185" fillOpacity="0.65" />
      <circle cx="44" cy="92" r="1.8" fill="#fb7185" fillOpacity="0.55" />
    </svg>
  );
}

export function SplineHorizonRings() {
  return (
    <svg
      viewBox="0 0 800 500"
      className="pointer-events-none absolute inset-0 m-auto h-full w-full opacity-40"
      aria-hidden="true"
    >
      <circle cx="400" cy="250" r="160" fill="none" stroke="#1c2231" strokeWidth="1" />
      <circle cx="400" cy="250" r="245" fill="none" stroke="#1c2231" strokeWidth="1" strokeDasharray="4 10" />
      <circle cx="400" cy="250" r="330" fill="none" stroke="#9f1239" strokeOpacity="0.22" strokeWidth="1" />
    </svg>
  );
}

const EMBER_SPARKS = [
  { x: 18, speed: 12, delay: 0.2, r: 1.8, o: 0.62, crimson: true },
  { x: 29, speed: 15, delay: 1.4, r: 1.3, o: 0.45, crimson: false },
  { x: 41, speed: 10, delay: 0.7, r: 2.0, o: 0.58, crimson: true },
  { x: 54, speed: 14, delay: 2.1, r: 1.4, o: 0.42, crimson: false },
  { x: 66, speed: 11, delay: 0.9, r: 1.9, o: 0.54, crimson: true },
  { x: 77, speed: 16, delay: 1.8, r: 1.2, o: 0.4, crimson: false },
  { x: 85, speed: 13, delay: 0.4, r: 1.7, o: 0.52, crimson: true },
];

export function EmberAshArtwork({ clipTime, cooling = false }: { clipTime: number; cooling?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <line
        x1="14"
        y1="82"
        x2="86"
        y2="82"
        stroke={cooling ? '#7a8296' : '#fb7185'}
        strokeOpacity={cooling ? 0.16 : 0.26}
        strokeWidth="0.18"
      />
      {EMBER_SPARKS.map((p, idx) => {
        // Rising slow embers when burning, drifting downward slowly as ash when cooling ("died slow")
        const rawPhase = (clipTime * p.speed + p.delay * 19) % 102;
        const y = cooling ? 6 + rawPhase * 0.92 : 98 - rawPhase * 0.92;
        const sway = Math.sin(clipTime * 1.4 + idx * 1.7) * 1.6;
        return (
          <circle
            key={idx}
            cx={(p.x + sway).toFixed(2)}
            cy={y.toFixed(2)}
            r={p.r * 0.22}
            fill={cooling ? '#a3a9b8' : p.crimson ? '#fb7185' : '#e8b86d'}
            fillOpacity={cooling ? p.o * 0.65 : p.o}
          />
        );
      })}
    </svg>
  );
}

export function AcousticSignalTraceArtwork({ clipTime }: { clipTime: number }) {
  const pulse = (Math.sin(clipTime * 3.1) + 1) * 0.5;
  return (
    <svg
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
      aria-hidden="true"
    >
      <line x1="80" y1="250" x2="720" y2="250" stroke="#1c2231" strokeWidth="1" strokeDasharray="3 7" />
      <circle
        cx="400"
        cy="250"
        r={110 + pulse * 18}
        fill="none"
        stroke="#fb7185"
        strokeOpacity="0.18"
        strokeWidth="1"
      />
      <circle
        cx="400"
        cy="250"
        r={195 + pulse * 10}
        fill="none"
        stroke="#7a8296"
        strokeOpacity="0.12"
        strokeWidth="1"
        strokeDasharray="6 10"
      />
    </svg>
  );
}
