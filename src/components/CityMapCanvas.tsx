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
  { text: 'Final Call Rd', x: 700, y: 1010 },
  { text: 'Silent Line Ave', x: 920, y: 862 },
  { text: 'Haunted Home Blvd', x: 1020, y: 740 },
  { text: 'Silent Line Point', x: 1355, y: 545 },
];

export function CityMapCanvas({
  pose,
  clipTime,
  isPlaying,
}: CityMapCanvasProps) {
  const fullRoutePath = useMemo(() => buildFullRoutePath(ROUTE_POINTS), []);
  const completedRoutePath = useMemo(
    () => buildCompletedRoutePath(ROUTE_POINTS, pose.progress),
    [pose.progress]
  );

  const cameraAngle = pose.cameraHeadingDeg;
  const tiltTransform = 'rotateX(55deg) scale(1.28)';
  const worldTransform = `rotateZ(${(-cameraAngle).toFixed(2)}deg) translate3d(${(-pose.x).toFixed(1)}px, ${(-pose.y).toFixed(1)}px, 0px)`;

  const dest = ROUTE_POINTS[ROUTE_POINTS.length - 1];

  return (
    <div
      className="relative w-full h-full bg-[#0b0d14] city-3d-viewport select-none"
      data-testid="city-map-viewport"
      data-camera-heading={cameraAngle.toFixed(1)}
    >
      <div
        className="city-3d-tilt"
        style={{
          top: '60%',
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
            aria-label="3D night-mode maps finale"
          >
            <defs>
              <pattern
                id="night-city-grid"
                width={GRID_SIZE}
                height={GRID_SIZE}
                patternUnits="userSpaceOnUse"
              >
                <rect width={GRID_SIZE} height={GRID_SIZE} fill="#0e111a" />
                <rect x="18" y="18" width="124" height="124" rx="4" fill="#131722" />
                <path
                  d={`M ${GRID_SIZE} 0 L 0 0 0 ${GRID_SIZE}`}
                  fill="none"
                  stroke="#1c2231"
                  strokeWidth="11"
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

            {/* Parks & River */}
            <rect x="810" y="690" width="210" height="140" rx="10" fill="#12211d" />
            <circle cx="1380" cy="600" r="108" fill="#12211d" />
            <path
              d="M 1220 -1200 C 1200 180, 1255 620, 1215 920 C 1185 1180, 1245 1480, 1230 2800"
              fill="none"
              stroke="#0d1726"
              strokeWidth="88"
              strokeLinecap="round"
            />

            {/* Arterial Roads */}
            <g stroke="#22293a" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 760 120 L 760 1520" fill="none" />
              <path d="M 120 880 L 2280 880" fill="none" />
              <path d="M 120 600 L 2280 600" fill="none" />
              <path d="M 1080 120 L 1080 1520" fill="none" />
            </g>

            {/* River Bridge */}
            <rect x="1165" y="585" width="110" height="30" rx="4" fill="#2c3548" />

            {/* Route Line */}
            <path
              d={fullRoutePath}
              fill="none"
              stroke="#1e3a6d"
              strokeWidth="18"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={fullRoutePath}
              fill="none"
              stroke="#2d5aa8"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Driven Active Route */}
            <path
              d={completedRoutePath}
              fill="none"
              stroke="#1d4ed8"
              strokeWidth="18"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={completedRoutePath}
              fill="none"
              stroke="#60a5fa"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Counter-rotated Readable Street Labels */}
            <g
              fill="#a3a9b8"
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
                  stroke="#0e111a"
                  strokeWidth="4"
                  paintOrder="stroke"
                  transform={`rotate(${cameraAngle} ${lbl.x} ${lbl.y})`}
                >
                  {lbl.text}
                </text>
              ))}
            </g>

            {/* Destination Pin */}
            <g transform={`translate(${dest.x}, ${dest.y}) rotate(${cameraAngle})`}>
              <ellipse cx="0" cy="2" rx="11" ry="4" fill="#000" opacity="0.4" />
              <path
                d="M 0 0 C -13 -16 -18 -26 -18 -36 A 18 18 0 1 1 18 -36 C 18 -26 13 -16 0 0 Z"
                fill="#e11d48"
              />
              <circle cx="0" cy="-36" r="7" fill="#6b0f24" />
            </g>

            {/* Navigation Cursor */}
            <g transform={`translate(${pose.x}, ${pose.y})`}>
              <circle r="24" fill="#3b82f6" fillOpacity="0.16" />
              <g transform={`rotate(${pose.headingDeg})`}>
                <path
                  d="M 0 0 L -20 -44 A 46 46 0 0 1 20 -44 Z"
                  fill="#3b82f6"
                  fillOpacity="0.18"
                />
                <circle r="12" fill="#eef0f5" />
                <circle r="8" fill="#2563eb" />
              </g>
            </g>
          </svg>
        </div>
      </div>

      {/* Horizon Atmospheric Fade */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#0b0d14] via-[#0b0d14]/80 to-transparent z-10"
        aria-hidden="true"
      />
    </div>
  );
}
