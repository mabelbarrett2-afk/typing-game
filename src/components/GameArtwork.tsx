import type { GameId } from '../types';

interface GameArtworkProps {
  gameId: GameId;
  className?: string;
}

export function GameArtwork({ gameId, className = 'h-40 w-full' }: GameArtworkProps) {
  switch (gameId) {
    case 'car-racing':
      return (
        <svg viewBox="0 0 320 160" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="cr-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0B1228" />
              <stop offset="100%" stopColor="#1D2D66" />
            </linearGradient>
          </defs>
          <rect width="320" height="160" fill="url(#cr-bg)" />
          <polygon points="110,58 210,58 300,160 20,160" fill="#172344" stroke="#3157D5" strokeWidth="2" />
          <line x1="160" y1="62" x2="160" y2="156" stroke="#26C6DA" strokeDasharray="10 8" strokeWidth="3" />
          <rect x="122" y="102" width="76" height="28" rx="8" fill="#3157D5" />
          <rect x="134" y="92" width="52" height="16" rx="5" fill="#26C6DA" />
          <circle cx="136" cy="132" r="8" fill="#0B1228" stroke="#A4AAC7" strokeWidth="2" />
          <circle cx="184" cy="132" r="8" fill="#0B1228" stroke="#A4AAC7" strokeWidth="2" />
        </svg>
      );
    case 'subway-runner':
      return (
        <svg viewBox="0 0 320 160" className={className} aria-hidden="true">
          <rect width="320" height="160" fill="#0B1228" />
          <line x1="95" y1="45" x2="45" y2="160" stroke="#3157D5" strokeWidth="2" />
          <line x1="160" y1="45" x2="160" y2="160" stroke="#3157D5" strokeWidth="2" />
          <line x1="225" y1="45" x2="275" y2="160" stroke="#3157D5" strokeWidth="2" />
          <rect x="92" y="76" width="52" height="22" rx="4" fill="#E45B68" />
          <circle cx="212" cy="82" r="8" fill="#FFB547" />
          <circle cx="212" cy="60" r="8" fill="#FFB547" />
          <circle cx="160" cy="108" r="10" fill="#26C6DA" />
          <rect x="150" y="120" width="20" height="26" rx="6" fill="#35C99A" />
        </svg>
      );
    case 'falling-words':
      return (
        <svg viewBox="0 0 320 160" className={className} aria-hidden="true">
          <rect width="320" height="160" fill="#0B1228" />
          <line x1="0" y1="138" x2="320" y2="138" stroke="#E45B68" strokeWidth="2" strokeDasharray="6 4" />
          <circle cx="80" cy="48" r="18" fill="#3157D5" stroke="#26C6DA" strokeWidth="2" />
          <circle cx="168" cy="82" r="22" fill="#172344" stroke="#35C99A" strokeWidth="2.5" />
          <circle cx="248" cy="44" r="16" fill="#172344" stroke="#8B83F6" strokeWidth="2" />
          <line x1="168" y1="140" x2="168" y2="106" stroke="#26C6DA" strokeWidth="3" />
        </svg>
      );
    case 'space-shooter':
      return (
        <svg viewBox="0 0 320 160" className={className} aria-hidden="true">
          <rect width="320" height="160" fill="#0B1228" />
          <circle cx="50" cy="30" r="1.5" fill="#FFFFFF" />
          <circle cx="260" cy="24" r="2" fill="#26C6DA" />
          <circle cx="195" cy="42" r="1.5" fill="#FFFFFF" />
          <polygon points="88,42 106,62 70,62" fill="#8B83F6" />
          <polygon points="228,48 248,70 208,70" fill="#E45B68" />
          <line x1="160" y1="112" x2="228" y2="70" stroke="#26C6DA" strokeWidth="2.5" />
          <polygon points="160,104 186,140 160,132 134,140" fill="#3157D5" stroke="#26C6DA" strokeWidth="1.5" />
        </svg>
      );
    case 'adventure':
      return (
        <svg viewBox="0 0 320 160" className={className} aria-hidden="true">
          <rect width="320" height="160" fill="#0B1228" />
          <polygon points="90,160 130,60 190,60 230,160" fill="#172344" />
          <rect x="116" y="34" width="12" height="72" fill="#3157D5" />
          <rect x="192" y="34" width="12" height="72" fill="#3157D5" />
          <rect x="112" y="28" width="96" height="14" rx="4" fill="#26C6DA" />
          <polygon points="160,64 172,78 160,92 148,78" fill="#FFB547" />
        </svg>
      );
    case 'rhythm':
      return (
        <svg viewBox="0 0 320 160" className={className} aria-hidden="true">
          <rect width="320" height="160" fill="#0B1228" />
          <circle cx="160" cy="80" r="56" fill="none" stroke="#3157D5" strokeWidth="3" />
          <circle cx="160" cy="80" r="38" fill="none" stroke="#26C6DA" strokeWidth="4" />
          <circle cx="160" cy="80" r="18" fill="#35C99A" />
          <rect x="52" y="64" width="10" height="32" rx="4" fill="#8B83F6" />
          <rect x="258" y="54" width="10" height="52" rx="4" fill="#FFB547" />
        </svg>
      );
    case 'sixty-second':
    default:
      return (
        <svg viewBox="0 0 320 160" className={className} aria-hidden="true">
          <rect width="320" height="160" fill="#0B1228" />
          <rect x="44" y="28" width="232" height="104" rx="14" fill="none" stroke="#3157D5" strokeWidth="2.5" />
          <rect x="82" y="46" width="156" height="68" rx="10" fill="none" stroke="#26C6DA" strokeWidth="2.5" />
          <text
            x="160"
            y="90"
            textAnchor="middle"
            fill="#FFB547"
            fontFamily="monospace"
            fontSize="30"
            fontWeight="700"
          >
            60s
          </text>
        </svg>
      );
  }
}
