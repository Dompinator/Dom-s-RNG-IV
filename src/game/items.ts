/** Inventory items and the roll effects they queue up. */

export type EffectId = 'corrupted' | 'corrupted2';

export interface RollEffect {
  id: EffectId;
  name: string;
  /** Luck multiplier for one roll. */
  luck: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  effect: EffectId;
}

export const ROLL_EFFECTS: Record<EffectId, RollEffect> = {
  corrupted: { id: 'corrupted', name: 'Corrupted', luck: 50_000 },
  corrupted2: { id: 'corrupted2', name: 'Corrupted II', luck: 500_000 },
};

/** Every player has an unlimited supply of these. */
export const INVENTORY_ITEMS: InventoryItem[] = [
  {
    id: 'corrupted_potion',
    name: 'Corrupted Potion',
    description: 'Gives the Corrupted effect: 50,000x Luck for the next 1 roll.',
    effect: 'corrupted',
  },
  {
    id: 'corrupted_potion_2',
    name: 'Corrupted Potion II',
    description: 'Gives the Corrupted II effect: 500,000x Luck for the next 1 roll.',
    effect: 'corrupted2',
  },
];

/** Number of boosted rolls still waiting, per effect. */
export type EffectCharges = Record<EffectId, number>;

export const MAX_EFFECT_CHARGES = 1_000_000;

const EFFECTS_KEY = 'doms_rng_iv_effects_v1';

function clampCharges(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(0, Math.min(MAX_EFFECT_CHARGES, Math.floor(value)))
    : 0;
}

export function loadEffectCharges(): EffectCharges {
  try {
    const raw = localStorage.getItem(EFFECTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<EffectCharges>;
      return {
        corrupted: clampCharges(parsed.corrupted),
        corrupted2: clampCharges(parsed.corrupted2),
      };
    }
  } catch {
    // ignore storage errors
  }
  return { corrupted: 0, corrupted2: 0 };
}

/** Effects do not stack: a roll uses the strongest one that is waiting. */
export function nextRollEffect(charges: EffectCharges): RollEffect | null {
  return (
    Object.values(ROLL_EFFECTS)
      .filter((effect) => charges[effect.id] > 0)
      .sort((a, b) => b.luck - a.luck)[0] ?? null
  );
}

export function saveEffectCharges(charges: EffectCharges): void {
  try {
    localStorage.setItem(EFFECTS_KEY, JSON.stringify(charges));
  } catch {
    // ignore storage errors
  }
}

export function addEffectCharges(
  charges: EffectCharges,
  effect: EffectId,
  amount: number,
): EffectCharges {
  return { ...charges, [effect]: clampCharges(charges[effect] + amount) };
}
