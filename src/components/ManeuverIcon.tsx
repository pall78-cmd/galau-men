import {
  ArrowUp,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  Navigation,
} from 'lucide-react';
import type { ManeuverType } from '../data/songData';

interface ManeuverIconProps {
  maneuver: ManeuverType;
  className?: string;
}

export function ManeuverIcon({ maneuver, className = 'w-4 h-4' }: ManeuverIconProps) {
  switch (maneuver) {
    case 'depart':
      return <Navigation className={className} strokeWidth={1.5} aria-hidden="true" />;
    case 'turn-left':
      return <CornerUpLeft className={className} strokeWidth={1.5} aria-hidden="true" />;
    case 'turn-right':
      return <CornerUpRight className={className} strokeWidth={1.5} aria-hidden="true" />;
    case 'arrive':
      return <Flag className={className} strokeWidth={1.5} aria-hidden="true" />;
    case 'straight':
    default:
      return <ArrowUp className={className} strokeWidth={1.5} aria-hidden="true" />;
  }
}
