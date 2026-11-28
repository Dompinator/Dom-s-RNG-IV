import { Minus, Plus, X } from 'lucide-react';
import { useState } from 'react';
import {
  INVENTORY_ITEMS,
  MAX_EFFECT_CHARGES,
  ROLL_EFFECTS,
  type EffectCharges,
  type InventoryItem,
} from '../game/items';
import { CorruptedPotionIcon } from './PotionIcon';

interface InventoryModalProps {
  open: boolean;
  charges: EffectCharges;
  onUse: (item: InventoryItem, amount: number) => void;
  onClose: () => void;
}

type Section = 'items' | 'gears';

const stepButtonClass =
  'p-2 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 cursor-pointer';

export function InventoryModal({ open, charges, onUse, onClose }: InventoryModalProps) {
  const [section, setSection] = useState<Section>('items');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Kept as text so the field can be cleared while typing.
  const [amountText, setAmountText] = useState('1');

  if (!open) return null;

  const selected =
    section === 'items' ? INVENTORY_ITEMS.find((i) => i.id === selectedId) ?? null : null;
  const amount = Math.max(0, Math.min(MAX_EFFECT_CHARGES, parseInt(amountText, 10) || 0));
  const step = (delta: number) =>
    setAmountText(String(Math.max(1, Math.min(MAX_EFFECT_CHARGES, amount + delta))));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Inventory"
        className="w-full max-w-3xl bg-[#10141e] border border-white/[0.1] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[84vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]">
          <h2 className="font-display text-base font-semibold text-white">Inventory</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Inventory"
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-white/[0.07] flex gap-1.5">
          {(['items', 'gears'] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={section === s}
              onClick={() => setSection(s)}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                section === s
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]'
              }`}
            >
              {s === 'items' ? 'Items' : 'Gears'}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row min-h-[340px] overflow-y-auto">
          {selected && (
            <aside className="w-full sm:w-60 shrink-0 border-b sm:border-b-0 sm:border-r border-white/[0.08] bg-[#141925] p-4 flex flex-col items-center text-center gap-3">
              <CorruptedPotionIcon effect={selected.effect} className="w-20 h-20" />
              <div>
                <div className="text-sm font-semibold text-purple-200">{selected.name}</div>
                <p className="text-xs text-slate-400 mt-1">{selected.description}</p>
              </div>

              <div className="w-full">
                <label htmlFor="inventory-amount" className="block text-[11px] text-slate-400 mb-1">
                  Amount to use
                </label>
                <div className="flex items-center gap-1.5">
                  <button type="button" aria-label="One less" onClick={() => step(-1)} className={stepButtonClass}>
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    id="inventory-amount"
                    type="text"
                    inputMode="numeric"
                    value={amountText}
                    onChange={(e) => setAmountText(e.target.value.replace(/\D/g, '').slice(0, 7))}
                    onBlur={() => setAmountText(String(Math.max(1, amount)))}
                    className="flex-1 min-w-0 bg-[#0f131d] border border-white/[0.1] focus:border-purple-400/70 rounded-md px-2 py-1.5 text-center text-sm font-mono-num text-white outline-none"
                  />
                  <button type="button" aria-label="One more" onClick={() => step(1)} className={stepButtonClass}>
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={amount < 1}
                onClick={() => onUse(selected, amount)}
                className="w-full py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-display text-sm font-bold tracking-wide cursor-pointer"
              >
                USE
              </button>

              <div className="text-[11px] text-slate-400" aria-live="polite">
                {charges[selected.effect] > 0
                  ? `${ROLL_EFFECTS[selected.effect].name} active: ${charges[selected.effect].toLocaleString('en-US')} boosted ${charges[selected.effect] === 1 ? 'roll' : 'rolls'} waiting`
                  : 'No effect active'}
              </div>
            </aside>
          )}

          <div className="flex-1 min-w-0 p-4">
            {section === 'items' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {INVENTORY_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selectedId === item.id}
                    onClick={() => {
                      setSelectedId(item.id);
                      setAmountText('1');
                    }}
                    className={`relative flex flex-col items-center gap-2 p-3 rounded-lg border transition-colors cursor-pointer ${
                      selectedId === item.id
                        ? 'bg-purple-500/15 border-purple-400/70'
                        : 'bg-[#151a26] border-white/[0.08] hover:border-purple-400/50'
                    }`}
                  >
                    <span className="absolute top-1.5 right-2 text-base font-bold text-purple-200" title="Unlimited">
                      ∞
                    </span>
                    <CorruptedPotionIcon effect={item.effect} className="w-16 h-16" />
                    <span className="text-xs font-semibold text-slate-100">{item.name}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center py-12 text-sm text-slate-500">
                You have no gears yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
