import { useMemo } from 'react';
import { ROUTE_POINTS } from '../data/songData';
import {
  buildCompletedRoutePath,
  buildFullRoutePath,
  type CursorPose,
} from '../utils/navigationMath';

interface CityMapCanvasProps {
  pose: CursorPose;
  clipTime: number;
  isPlaying: boolean;
}

const GRID_SIZE = 160;

const STREET_LABELS = [
  { text: 'Final Call Rd', x: 694, y: 1025 },
  { text: 'Silent Line Ave', x: 920, y: 854 },
  { text: 'Haunted Home Blvd', x: 880, y: 740 },
  { text: 'Silent Line Point', x: 1418, y: 528 },
];

export function CityMapCanvas({
  pose,
  clipTime: _clipTime,
  isPlaying: _isPlaying,
}: CityMapCanvasProps) {
  const fullRoutePath = useMemo(() => buildFullRoutePath(ROUTE_POINTS), []);
  const completedRoutePath = useMemo(
    () => buildCompletedRoutePath(ROUTE_POINTS, pose.progress),
    [pose.progress]
  );

  const cameraAngle = pose.cameraHeadingDeg;
  // Constrained strictly within the 8-degree maximum 3D rotation budget
  const tiltTransform = 'rotateX(8deg) scale(1.12)';
  const worldTransform = `rotateZ(${(-cameraAngle).toFixed(2)}deg) translate3d(${(-pose.x).toFixed(1)}px, ${(-pose.y).toFixed(1)}px, 0px)`;

  const dest = ROUTE_POINTS[ROUTE_POINTS.length - 1];

  return (
    <div
      className="relative w-full h-full bg-[#07080d] city-3d-viewport select-none"
      data-testid="city-map-viewport"
      data-camera-heading={cameraAngle.toFixed(1)}
    >
      <div
        className="city-3d-tilt"
        style={{
          top: '58%',
          transform: tiltTransform,
        }}
      >
        <div
          className="city-3d-world"
          style={{
            transform: worldTransform,
          }}
        >
          <svg
            width="2400"
            height="1800"
            viewBox="0 0 2400 1800"
            className="block overflow-visible"
            aria-label="Minimal night street horizon map"
          >
            <defs>
              <pattern
                id="night-city-grid"
                width={GRID_SIZE}
                height={GRID_SIZE}
                patternUnits="userSpaceOnUse"
              >
                <rect width={GRID_SIZE} height={GRID_SIZE} fill="#07080d" />
                <rect x="18" y="18" width="124" height="124" rx="4" fill="#111520" />
                <path
                  d={`M ${GRID_SIZE} 0 L 0 0 0 ${GRID_SIZE}`}
                  fill="none"
                  stroke="#181f2f"
                  strokeWidth="10"
                />
              </pattern>
            </defs>

            <rect
              x="-1400"
              y="-1400"
              width="5200"
              height="4600"
              fill="url(#night-city-grid)"
            />

            {/* Silent Blocks & River */}
            <rect x="810" y="690" width="210" height="140" rx="8" fill="#111520" />
            <circle cx="1380" cy="600" r="108" fill="#111520" />
            <path
              d="M 1220 -1200 C 1200 180, 1255 620, 1215 920 C 1185 1180, 1245 1480, 1230 2800"
              fill="none"
              stroke="#0c101a"
              strokeWidth="86"
              strokeLinecap="round"
            />

            {/* Arterial Roads */}
            <g stroke="#1b2334" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 760 120 L 760 1520" fill="none" />
              <path d="M 120 880 L 2280 880" fill="none" />
              <path d="M 120 600 L 2280 600" fill="none" />
              <path d="M 1080 120 L 1080 1520" fill="none" />
            </g>

            {/* River Bridge */}
            <rect x="1165" y="585" width="110" height="30" rx="4" fill="#252f44" />

            {/* Route Line */}
            <path
              d={fullRoutePath}
              fill="none"
              stroke="#1f293d"
              strokeWidth="16"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={fullRoutePath}
              fill="none"
              stroke="#7b8ba5"
              strokeOpacity="0.4"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Driven Active Route */}
            <path
              d={completedRoutePath}
              fill="none"
              stroke="#7b8ba5"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={completedRoutePath}
              fill="none"
              stroke="#d95d39"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Counter-rotated Readable Street Labels */}
            <g
              fill="#7b8ba5"
              fontSize="13"
              fontWeight="500"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              {STREET_LABELS.map((lbl) => (
                <text
                  key={lbl.text}
                  x={lbl.x}
                  y={lbl.y}
                  textAnchor="middle"
                  stroke="#07080d"
                  strokeWidth="4"
                  paintOrder="stroke"
                  transform={`rotate(${cameraAngle} ${lbl.x} ${lbl.y})`}
                >
                  {lbl.text}
                </text>
              ))}
            </g>

            {/* Destination Point of Light */}
            <g transform={`translate(${dest.x}, ${dest.y}) rotate(${cameraAngle})`}>
              <circle cx="0" cy="-16" r="18" fill="#d95d39" fillOpacity="0.2" />
              <circle cx="0" cy="-16" r="6" fill="#d95d39" />
              <circle cx="0" cy="-16" r="2.5" fill="#f4efe6" />
            </g>

            {/* Solitary Traveler Marker */}
            <g transform={`translate(${pose.x}, ${pose.y})`}>
              <circle r="22" fill="#7b8ba5" fillOpacity="0.16" />
              <g transform={`rotate(${pose.headingDeg})`}>
                <path
                  d="M 0 0 L -16 -38 A 40 40 0 0 1 16 -38 Z"
                  fill="#7b8ba5"
                  fillOpacity="0.18"
                />
                <circle r="10" fill="#f4efe6" />
                <circle r="5.5" fill="#d95d39" />
              </g>
            </g>
          </svg>
        </div>
      </div>

      {/* Horizon Atmospheric Fade */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#07080d] via-[#07080d]/85 to-transparent z-10"
        aria-hidden="true"
      />
    </div>
  );
}
