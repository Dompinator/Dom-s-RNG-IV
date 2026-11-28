import {
  nextRollEffect,
  ROLL_EFFECTS,
  type EffectCharges,
  type EffectId,
} from '../game/items';
import { CorruptedPotionIcon } from './PotionIcon';

/** Active roll effects, stacked in the bottom right corner. */
export function ActiveEffects({ charges }: { charges: EffectCharges }) {
  const active = (Object.keys(ROLL_EFFECTS) as EffectId[]).filter((id) => charges[id] > 0);
  if (active.length === 0) return null;
  const next = nextRollEffect(charges);

  return (
    <div className="pointer-events-none absolute bottom-36 lg:bottom-5 right-4 z-10 flex flex-col items-end gap-2">
      {active.map((id) => {
        const effect = ROLL_EFFECTS[id];
        return (
          <div
            key={id}
            role="status"
            className="animate-roll-reveal flex items-center gap-2.5 w-52 bg-[#170d26]/95 border border-purple-400/55 rounded-lg px-3 py-2 shadow-[0_0_22px_rgba(168,85,247,0.35)]"
          >
            <CorruptedPotionIcon effect={id} className="w-9 h-9 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-purple-200">{effect.name}</div>
              <div className="text-[11px] text-slate-300">
                {effect.luck.toLocaleString('en-US')}x Luck
              </div>
              <div className="text-[11px] text-slate-400 font-mono-num">
                {`${next?.id === id ? 'Next' : 'Then'} ${charges[id].toLocaleString('en-US')} ${charges[id] === 1 ? 'roll' : 'rolls'}`}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
