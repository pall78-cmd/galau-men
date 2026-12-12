import burntLetterDesk from '../assets/images/burnt_letter_desk_1796998306208.jpg';
import crimsonStageSilhouette from '../assets/images/crimson_stage_silhouette_1796998305166.jpg';
import emptyChristmasHall from '../assets/images/empty_christmas_hall_1796998303444.jpg';
import introSnowyWindow from '../assets/images/intro_snowy_window_1796998304450.jpg';
import streetlampWetAsphalt from '../assets/images/streetlamp_wet_asphalt_1796998306053.jpg';
import type { ReffSceneId } from '../data/songData';
import { clamp } from '../utils/navigationMath';

export type CinemaPlateKey =
  | 'window'
  | 'streetlamp'
  | 'crimson'
  | 'letter'
  | 'hall';

interface PlateDefinition {
  key: CinemaPlateKey;
  src: string;
  alt: string;
  objectPosition: string;
  baseFilter: string;
}

export const CINEMA_PLATES: PlateDefinition[] = [
  {
    key: 'window',
    src: introSnowyWindow,
    alt: 'Condensation on a winter window looking out toward a distant amber streetlamp',
    objectPosition: '68% 50%',
    baseFilter: 'brightness(0.92) contrast(1.06) saturate(0.95)',
  },
  {
    key: 'streetlamp',
    src: streetlampWetAsphalt,
    alt: 'Solitary warm streetlamp glowing through dark winter mist over wet pavement',
    objectPosition: '31% 52%',
    baseFilter: 'brightness(0.96) contrast(1.08) saturate(0.98)',
  },
  {
    key: 'crimson',
    src: crimsonStageSilhouette,
    alt: 'Solitary musician silhouette standing beneath a deep crimson spotlight in smoke',
    objectPosition: '50% 42%',
    baseFilter: 'brightness(0.94) contrast(1.08) saturate(1.0)',
  },
  {
    key: 'letter',
    src: burntLetterDesk,
    alt: 'Folded unsent letter resting on dark linen beside an empty ceramic cup in dim twilight',
    objectPosition: '44% 52%',
    baseFilter: 'brightness(0.54) contrast(1.12) saturate(0.76) sepia(0.16)',
  },
  {
    key: 'hall',
    src: emptyChristmasHall,
    alt: 'Quiet shadowed hallway with tall window light across dark wooden floorboards',
    objectPosition: '46% 50%',
    baseFilter: 'brightness(0.92) contrast(1.1) saturate(0.9)',
  },
];

export function selectCinemaPlate(sceneId: ReffSceneId): CinemaPlateKey {
  switch (sceneId) {
    case 'intro':
    case 'tempo':
    case 'finale':
      return 'window';
    case 'cinema':
    case 'moment':
    case 'calm':
    case 'empty':
    case 'bridge':
    case 'maps':
      return 'streetlamp';
    case 'fracture':
    case 'halo':
    case 'echo':
    case 'ember':
      return 'crimson';
    case 'whisper':
    case 'tangents':
    case 'ash':
    case 'folio':
      return 'letter';
    case 'corridor':
    case 'spline':
      return 'hall';
    default:
      return 'streetlamp';
  }
}

export function CinematicSceneBackdrop({
  sceneId,
  clipTime,
  sceneProgress,
  lampIntensity,
  renderMode = false,
}: {
  sceneId: ReffSceneId;
  clipTime: number;
  sceneProgress: number;
  lampIntensity: number;
  renderMode?: boolean;
}) {
  const activeKey = selectCinemaPlate(sceneId);

  // Continuous HyperFrames-style camera drift locked deterministically to clipTime & sceneProgress
  const slowZoom = 1.04 + (clipTime / 67) * 0.08 + sceneProgress * 0.03;
  const driftX = Math.sin(clipTime * 0.19) * 1.4;
  const driftY = Math.cos(clipTime * 0.14) * 1.2;

  // Fade gently to black across final 1.6s of outro (65.40s .. 67.00s)
  const outroDim =
    sceneId === 'maps' && clipTime > 65.4
      ? clamp(1 - (clipTime - 65.4) / 1.6, 0.15, 1)
      : 1;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#07080d]">
      {CINEMA_PLATES.map((plate) => {
        const isActive = plate.key === activeKey;
        let dynamicFilter = plate.baseFilter;

        if (isActive && plate.key === 'streetlamp' && sceneId === 'cinema') {
          const b = clamp(0.72 + lampIntensity * 0.34, 0.65, 1.12).toFixed(2);
          dynamicFilter = `brightness(${b}) contrast(1.1) saturate(1.04)`;
        } else if (isActive && plate.key === 'crimson' && sceneId === 'ember') {
          dynamicFilter = 'brightness(1.02) contrast(1.14) saturate(1.12)';
        } else if (isActive && plate.key === 'window' && sceneId === 'finale') {
          dynamicFilter = 'brightness(0.98) contrast(1.08) saturate(1.06)';
        } else if (isActive && sceneId === 'maps') {
          const b = (0.86 * outroDim).toFixed(2);
          dynamicFilter = `brightness(${b}) contrast(1.06) saturate(0.88)`;
        }

        const plateScale =
          plate.key === 'hall' && isActive
            ? (1.05 + sceneProgress * 0.08).toFixed(4)
            : slowZoom.toFixed(4);

        return (
          <img
            key={plate.key}
            src={plate.src}
            alt={plate.alt}
            referrerPolicy="no-referrer"
            className={`cinema-ken-burns absolute inset-0 h-full w-full object-cover ${
              renderMode ? '' : 'transition-opacity duration-700 ease-out'
            }`}
            style={{
              opacity: isActive ? 1 : 0,
              objectPosition: plate.objectPosition,
              filter: isActive ? dynamicFilter : plate.baseFilter,
              transform: `translate3d(${driftX.toFixed(2)}%, ${driftY.toFixed(2)}%, 0) scale(${plateScale})`,
            }}
          />
        );
      })}

      {/* Open upper mood frame + measured lower contrast scrim for >= 4.5:1 lyric readability */}
      <div
        className="absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(180deg, rgba(7, 8, 13, 0.24) 0%, rgba(7, 8, 13, 0.08) 38%, rgba(7, 8, 13, 0.72) 72%, rgba(7, 8, 13, 0.96) 100%)',
        }}
      />
    </div>
  );
}
