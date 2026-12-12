import {
  REFF_DURATION,
  type ReffCue,
  type ReffSceneId,
  type RoutePoint,
} from '../data/songData';

export interface CursorPose {
  x: number;
  y: number;
  headingDeg: number;
  cameraHeadingDeg: number;
  progress: number;
}

export interface Camera3DPose {
  rotateX: number;
  rotateY: number;
  rotateZ: number;
  scale: number;
  translateX: number;
  translateY: number;
}

export interface ReffSnapshot {
  clipTime: number;
  clipDuration: number;
  activeIndex: number;
  activeCue: ReffCue;
  nextCue: ReffCue | null;
  sceneId: ReffSceneId;
  sceneCues: ReffCue[];
  cueProgress: number;
  sceneProgress: number;
  camera3D: Camera3DPose;
  mapPose: CursorPose;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

export function lerpAngleDeg(fromDeg: number, toDeg: number, t: number): number {
  const diff = ((((toDeg - fromDeg) % 360) + 540) % 360) - 180;
  return fromDeg + diff * clamp(t, 0, 1);
}

export function computePolylineLengths(points: RoutePoint[]): {
  segmentLengths: number[];
  cumulativeLengths: number[];
  segmentAngles: number[];
  totalLength: number;
} {
  if (points.length === 0) {
    return { segmentLengths: [], cumulativeLengths: [], segmentAngles: [], totalLength: 0 };
  }
  const segmentLengths: number[] = [];
  const cumulativeLengths: number[] = [0];
  const segmentAngles: number[] = [];
  let totalLength = 0;

  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dy = points[i].y - points[i - 1].y;
    const len = Math.hypot(dx, dy);
    const angle = (Math.atan2(dx, -dy) * 180) / Math.PI;
    segmentLengths.push(len);
    segmentAngles.push(angle);
    totalLength += len;
    cumulativeLengths.push(totalLength);
  }

  return { segmentLengths, cumulativeLengths, segmentAngles, totalLength };
}

export function interpolatePolylinePose(
  points: RoutePoint[],
  progress: number
): CursorPose {
  if (points.length === 0) {
    return { x: 0, y: 0, headingDeg: 0, cameraHeadingDeg: 0, progress: 0 };
  }
  if (points.length === 1) {
    return { x: points[0].x, y: points[0].y, headingDeg: 0, cameraHeadingDeg: 0, progress: 0 };
  }

  const p = clamp(progress, 0, 1);
  const { segmentLengths, cumulativeLengths, segmentAngles, totalLength } =
    computePolylineLengths(points);
  if (totalLength === 0) {
    return { x: points[0].x, y: points[0].y, headingDeg: 0, cameraHeadingDeg: 0, progress: p };
  }

  const targetDist = p * totalLength;

  for (let i = 0; i < segmentLengths.length; i++) {
    const startDist = cumulativeLengths[i];
    const endDist = cumulativeLengths[i + 1];
    if (targetDist <= endDist || i === segmentLengths.length - 1) {
      const segLen = segmentLengths[i] || 1;
      const localT = clamp((targetDist - startDist) / segLen, 0, 1);
      const a = points[i];
      const b = points[i + 1];
      const x = a.x + (b.x - a.x) * localT;
      const y = a.y + (b.y - a.y) * localT;
      const headingDeg = segmentAngles[i];

      let cameraHeadingDeg = headingDeg;
      const prevAngle = i > 0 ? segmentAngles[i - 1] : headingDeg;
      const nextAngle = i < segmentAngles.length - 1 ? segmentAngles[i + 1] : headingDeg;

      if (localT < 0.3 && i > 0) {
        cameraHeadingDeg = lerpAngleDeg(prevAngle, headingDeg, 0.5 + (localT / 0.3) * 0.5);
      } else if (localT > 0.7 && i < segmentAngles.length - 1) {
        cameraHeadingDeg = lerpAngleDeg(headingDeg, nextAngle, ((localT - 0.7) / 0.3) * 0.5);
      }

      return { x, y, headingDeg, cameraHeadingDeg, progress: p };
    }
  }

  const last = points[points.length - 1];
  const lastAngle = segmentAngles[segmentAngles.length - 1] ?? 0;
  return { x: last.x, y: last.y, headingDeg: lastAngle, cameraHeadingDeg: lastAngle, progress: 1 };
}

export function buildCompletedRoutePath(points: RoutePoint[], progress: number): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  const p = clamp(progress, 0, 1);
  const { segmentLengths, cumulativeLengths, totalLength } = computePolylineLengths(points);
  if (totalLength === 0) return `M ${points[0].x} ${points[0].y}`;

  const targetDist = p * totalLength;
  const parts: string[] = [`M ${points[0].x} ${points[0].y}`];

  for (let i = 0; i < segmentLengths.length; i++) {
    const startDist = cumulativeLengths[i];
    const endDist = cumulativeLengths[i + 1];
    const b = points[i + 1];

    if (targetDist >= endDist) {
      parts.push(`L ${b.x} ${b.y}`);
    } else {
      const segLen = segmentLengths[i] || 1;
      const localT = clamp((targetDist - startDist) / segLen, 0, 1);
      const a = points[i];
      const ix = a.x + (b.x - a.x) * localT;
      const iy = a.y + (b.y - a.y) * localT;
      parts.push(`L ${ix.toFixed(1)} ${iy.toFixed(1)}`);
      break;
    }
  }

  return parts.join(' ');
}

export function buildFullRoutePath(points: RoutePoint[]): string {
  if (points.length === 0) return '';
  return points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');
}

export function findActiveCueIndex(cues: ReffCue[], clipTime: number): number {
  if (cues.length === 0) return 0;
  if (clipTime <= cues[0].time) return 0;

  for (let i = cues.length - 1; i >= 0; i--) {
    if (clipTime >= cues[i].time) {
      return i;
    }
  }
  return 0;
}

export function evaluateCubicBezier(
  t: number,
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  p3: { x: number; y: number }
): { x: number; y: number } {
  const s = clamp(t, 0, 1);
  const u = 1 - s;
  return {
    x:
      u * u * u * p0.x +
      3 * u * u * s * p1.x +
      3 * u * s * s * p2.x +
      s * s * s * p3.x,
    y:
      u * u * u * p0.y +
      3 * u * u * s * p1.y +
      3 * u * s * s * p2.y +
      s * s * s * p3.y,
  };
}

export function typedTextFromWords(
  words: { text: string; start: number; end: number }[],
  fallbackText: string,
  clipTime: number
): string {
  if (words.length === 0) return fallbackText;
  const parts: string[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (clipTime < w.start) break;
    const dur = Math.max(0.08, w.end - w.start);
    const ratio = clamp((clipTime - w.start) / dur, 0, 1);
    const chars = Math.max(1, Math.ceil(ratio * w.text.length));
    parts.push(w.text.slice(0, chars));
  }
  return parts.join(' ');
}

export function computeStreetlightIntensity(clipTime: number): number {
  // Deterministic 1/4-beat flicker bursts (60/112.3/4 = 0.133s) locked to "of a streetlight" (8.15s..9.65s)
  if (clipTime >= 8.15 && clipTime <= 9.65) {
    const quarterBeatPhase = ((clipTime - 8.15) / (60 / 112.3)) * 4;
    const wave = Math.sin(quarterBeatPhase * Math.PI * 1.5);
    return wave < -0.1 ? 0.35 : 1.0;
  }
  return 0.84;
}

export function computeSceneCamera3D(
  sceneId: ReffSceneId,
  sceneProgress: number
): Camera3DPose {
  const e = easeInOutCubic(sceneProgress);
  switch (sceneId) {
    case 'intro':
      return {
        rotateX: lerp(3, 0, e),
        rotateY: lerp(-2, 1, e),
        rotateZ: lerp(-0.4, 0.2, e),
        scale: lerp(0.98, 1.02, e),
        translateX: 0,
        translateY: lerp(4, 0, e),
      };
    case 'tempo':
      return {
        rotateX: lerp(4, 0, e),
        rotateY: lerp(4, -3, e),
        rotateZ: lerp(0.6, -0.4, e),
        scale: lerp(0.97, 1.02, e),
        translateX: 0,
        translateY: lerp(6, -2, e),
      };
    case 'cinema':
      return {
        rotateX: lerp(4, 0, e),
        rotateY: lerp(-5, 4, e),
        rotateZ: lerp(-0.8, 0.5, e),
        scale: lerp(0.97, 1.03, e),
        translateX: 0,
        translateY: lerp(6, -4, e),
      };
    case 'moment':
      return {
        rotateX: lerp(5, 1, e),
        rotateY: lerp(5, -4, e),
        rotateZ: lerp(0.8, -0.6, e),
        scale: lerp(0.98, 1.03, e),
        translateX: lerp(-4, 4, e),
        translateY: lerp(4, -4, e),
      };
    case 'calm':
      return {
        rotateX: lerp(3, 0, e),
        rotateY: lerp(-3, 2, e),
        rotateZ: lerp(-0.5, 0.2, e),
        scale: lerp(0.98, 1.01, e),
        translateX: lerp(3, -3, e),
        translateY: lerp(4, -2, e),
      };
    case 'empty':
      return {
        rotateX: lerp(5, 1, e),
        rotateY: lerp(4, -3, e),
        rotateZ: lerp(-0.6, 0.4, e),
        scale: lerp(1.0, 0.96, e),
        translateX: 0,
        translateY: lerp(4, -4, e),
      };
    case 'fracture':
      return {
        rotateX: lerp(6, 0, e),
        rotateY: lerp(-5, 3, e),
        rotateZ: lerp(-1.2, 0.4, e),
        scale: lerp(0.97, 1.04, e),
        translateX: 0,
        translateY: lerp(4, -2, e),
      };
    case 'halo':
      return {
        rotateX: lerp(5, 1, e),
        rotateY: lerp(6, -4, e),
        rotateZ: lerp(-1.0, 0.8, e),
        scale: lerp(0.97, 1.03, e),
        translateX: lerp(-4, 4, e),
        translateY: lerp(6, -4, e),
      };
    case 'echo':
      return {
        rotateX: lerp(4, 0, e),
        rotateY: lerp(-6, 5, e),
        rotateZ: lerp(0.8, -0.8, e),
        scale: lerp(0.98, 1.03, e),
        translateX: lerp(4, -4, e),
        translateY: lerp(4, -4, e),
      };
    case 'whisper':
      return {
        rotateX: lerp(6, 2, e),
        rotateY: lerp(-6, 5, e),
        rotateZ: lerp(-1.0, 0.6, e),
        scale: lerp(0.97, 1.03, e),
        translateX: lerp(6, -4, e),
        translateY: lerp(4, -4, e),
      };
    case 'tangents':
      return {
        rotateX: lerp(5, 1, e),
        rotateY: lerp(6, -5, e),
        rotateZ: lerp(0.8, -0.6, e),
        scale: lerp(0.98, 1.03, e),
        translateX: lerp(-5, 5, e),
        translateY: lerp(4, -4, e),
      };
    case 'ember':
      return {
        rotateX: lerp(6, 0, e),
        rotateY: lerp(4, -3, e),
        rotateZ: lerp(0.8, -0.4, e),
        scale: lerp(0.97, 1.05, e),
        translateX: 0,
        translateY: lerp(8, -4, e),
      };
    case 'ash':
      return {
        rotateX: lerp(4, 1, e),
        rotateY: lerp(-4, 3, e),
        rotateZ: lerp(-0.6, 0.4, e),
        scale: lerp(1.02, 0.98, e),
        translateX: 0,
        translateY: lerp(-4, 6, e),
      };
    case 'corridor':
      return {
        rotateX: lerp(7, 1, e),
        rotateY: lerp(-6, 5, e),
        rotateZ: lerp(-1.2, 0.8, e),
        scale: lerp(0.96, 1.04, e),
        translateX: lerp(5, -5, e),
        translateY: lerp(6, -6, e),
      };
    case 'spline':
      return {
        rotateX: lerp(7, 2, e),
        rotateY: lerp(-6, 5, e),
        rotateZ: lerp(-1.0, 0.6, e),
        scale: lerp(0.97, 1.03, e),
        translateX: lerp(4, -4, e),
        translateY: lerp(-5, 4, e),
      };
    case 'folio':
      return {
        rotateX: lerp(6, 2, e),
        rotateY: lerp(5, -4, e),
        rotateZ: lerp(-1.0, 0.6, e),
        scale: lerp(0.97, 1.03, e),
        translateX: lerp(-4, 4, e),
        translateY: lerp(6, -4, e),
      };
    case 'bridge':
      return {
        rotateX: lerp(5, 1, e),
        rotateY: lerp(-5, 4, e),
        rotateZ: lerp(0.6, -0.4, e),
        scale: lerp(0.98, 1.03, e),
        translateX: 0,
        translateY: lerp(5, -3, e),
      };
    case 'finale':
      return {
        rotateX: lerp(5, 0, e),
        rotateY: lerp(-4, 2, e),
        rotateZ: lerp(-0.6, 0.2, e),
        scale: lerp(0.98, 1.04, e),
        translateX: 0,
        translateY: lerp(6, -2, e),
      };
    case 'maps':
    default:
      return {
        rotateX: lerp(3, 0, e),
        rotateY: lerp(2, 0, e),
        rotateZ: 0,
        scale: lerp(0.99, 1.02, e),
        translateX: 0,
        translateY: 0,
      };
  }
}

export function computeReffSnapshot(
  cues: ReffCue[],
  routePoints: RoutePoint[],
  rawClipTime: number
): ReffSnapshot {
  const clipTime = clamp(rawClipTime, 0, REFF_DURATION);
  const activeIndex = findActiveCueIndex(cues, clipTime);
  const activeCue = cues[activeIndex];
  const nextCue = activeIndex < cues.length - 1 ? cues[activeIndex + 1] : null;

  const cueDuration = Math.max(0.001, activeCue.endTime - activeCue.time);
  const cueProgress = clamp((clipTime - activeCue.time) / cueDuration, 0, 1);

  let runStartIdx = activeIndex;
  while (runStartIdx > 0 && cues[runStartIdx - 1].sceneId === activeCue.sceneId) {
    runStartIdx--;
  }
  let runEndIdx = activeIndex;
  while (
    runEndIdx < cues.length - 1 &&
    cues[runEndIdx + 1].sceneId === activeCue.sceneId
  ) {
    runEndIdx++;
  }
  const sceneCues = cues.slice(runStartIdx, runEndIdx + 1);
  const sceneStart = sceneCues[0]?.time ?? activeCue.time;
  const sceneEnd = sceneCues[sceneCues.length - 1]?.endTime ?? activeCue.endTime;
  const sceneProgress = clamp(
    (clipTime - sceneStart) / Math.max(0.001, sceneEnd - sceneStart),
    0,
    1
  );

  const camera3D = computeSceneCamera3D(activeCue.sceneId, sceneProgress);

  const mapPose = interpolatePolylinePose(
    routePoints,
    activeCue.sceneId === 'maps' ? sceneProgress : 0.15
  );

  return {
    clipTime,
    clipDuration: REFF_DURATION,
    activeIndex,
    activeCue,
    nextCue,
    sceneId: activeCue.sceneId,
    sceneCues,
    cueProgress,
    sceneProgress,
    camera3D,
    mapPose,
  };
}
