import type { EffectId } from '../game/items';

/** Hand-drawn purple corrupted potion. Tier II is darker and has a magenta flare. */
export function CorruptedPotionIcon({
  className,
  effect = 'corrupted',
}: {
  className?: string;
  effect?: EffectId;
}) {
  const strong = effect === 'corrupted2';
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="40" r="23" fill={strong ? '#e11dca' : '#a855f7'} opacity={strong ? 0.3 : 0.16} />
      <path
        d="M26 12h12v13c8 3 13 10 13 18 0 10-8.5 17-19 17s-19-7-19-17c0-8 5-15 13-18z"
        fill={strong ? '#14051f' : '#2a1442'}
        stroke="#d8b4fe"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M16 41c4-4 8 2 13-1s7-6 11-2 6 2 8 1c1 11-6.5 18-16 18s-17-6-16-16z"
        fill={strong ? '#a21caf' : '#7e22ce'}
      />
      <path d="M20 47c5 7 15 10 23 4-3 5-7 7-11 7-6 0-11-4-12-11z" fill={strong ? '#3b0764' : '#4c1d95'} />
      <path
        d="M33 36l-4 8 6 3-5 10M29 44l-7 2M35 47l8-3"
        fill="none"
        stroke="#f0abfc"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="40" cy="47" r="2.4" fill="#e879f9" />
      <circle cx="24" cy="52" r="1.6" fill="#c084fc" />
      <circle cx="35" cy="30" r="1.4" fill="#c084fc" />
      <path d="M20 35c2-3 4-5 7-6" fill="none" stroke="#f5e8ff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <rect x="23" y="8" width="18" height="6" rx="2" fill="#d8b4fe" />
      <rect x="27" y="2" width="10" height="7" rx="2" fill="#581c87" stroke="#d8b4fe" strokeWidth="1.5" />
      {strong && (
        <>
          <path
            d="M9 24l7 5M55 24l-7 5M6 43h7M58 43h-7"
            stroke="#f0abfc"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <text x="54" y="62" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fdf4ff" stroke="#3b0764" strokeWidth="3" paintOrder="stroke">
            II
          </text>
        </>
      )}
    </svg>
  );
}
