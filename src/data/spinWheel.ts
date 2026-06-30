export type SpinPrizeId =
  | "coins10"
  | "coins20"
  | "coins30"
  | "rareCard"
  | "rarePack"
  | "commonPack";

export interface SpinPrize {
  id: SpinPrizeId;
  label: string;
  // Relative chance of landing on this segment. Bigger prizes are rarer so the
  // daily spin stays exciting without flooding the coin economy.
  weight: number;
  // Slice fill (a rich solid that the wheel layers a sheen + gold dividers over).
  color: string;
}

// Order here is the clockwise order of segments on the wheel. Colours are
// interleaved so no two adjacent slices share a hue.
export const SPIN_PRIZES: SpinPrize[] = [
  { id: "coins10", label: "10 Coins", weight: 28, color: "#f59e0b" },
  { id: "rarePack", label: "Rare Pack", weight: 12, color: "#d946ef" },
  { id: "coins20", label: "20 Coins", weight: 20, color: "#b45309" },
  { id: "commonPack", label: "Common Pack", weight: 22, color: "#0ea5e9" },
  { id: "coins30", label: "30 Coins", weight: 10, color: "#fbbf24" },
  { id: "rareCard", label: "Rare Card", weight: 8, color: "#7c3aed" },
];

// Local-time YYYY-MM-DD key for the current day (resets the daily spin).
export function spinDayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Weighted random index into SPIN_PRIZES.
export function pickPrizeIndex(): number {
  const total = SPIN_PRIZES.reduce((sum, p) => sum + p.weight, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < SPIN_PRIZES.length; i++) {
    roll -= SPIN_PRIZES[i].weight;
    if (roll < 0) return i;
  }
  return SPIN_PRIZES.length - 1;
}

export const SPIN_COINS_SMALL = 10;
export const SPIN_COINS_MEDIUM = 20;
export const SPIN_COINS_LARGE = 30;
