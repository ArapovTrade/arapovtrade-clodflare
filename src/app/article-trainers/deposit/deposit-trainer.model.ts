export const RISK_PRESETS = [0.5, 1, 2, 5] as const;
export const WIN_PRESETS = [30, 40, 50, 60] as const;
export const REWARD_PRESETS = [1, 2, 3] as const;
export const INITIAL_EQUITY = 10000;
export const TRADE_COUNT = 100;
export type RiskPreset = typeof RISK_PRESETS[number];
export type WinPreset = typeof WIN_PRESETS[number];
export type RewardPreset = typeof REWARD_PRESETS[number];

export interface DepositSimulation {
  equity: number[];
  wins: boolean[];
  final: number;
  returnPercent: number;
  maxDrawdownPercent: number;
}

// Mulberry32: reproducible sequence from a 32-bit seed.
export function seededRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let x = value;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function simulateDeposit(risk: RiskPreset, winRate: WinPreset, reward: RewardPreset, seed: number): DepositSimulation {
  const rng = seededRandom(seed);
  const wins = Array.from({length: TRADE_COUNT}, (_, i) => i < winRate);
  for (let i = wins.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [wins[i], wins[j]] = [wins[j], wins[i]];
  }
  const equity = [INITIAL_EQUITY];
  let current = INITIAL_EQUITY;
  let peak = current;
  let maxDrawdownPercent = 0;
  for (const won of wins) {
    current *= 1 + (won ? reward : -1) * risk / 100;
    equity.push(current);
    peak = Math.max(peak, current);
    maxDrawdownPercent = Math.max(maxDrawdownPercent, (peak - current) / peak * 100);
  }
  return {equity, wins, final: current, returnPercent: (current / INITIAL_EQUITY - 1) * 100, maxDrawdownPercent};
}

/** Derive the chart only after a new simulation; preserve its exact coordinates. */
export function depositChart(equity: readonly number[]) {
  const min = Math.min(...equity), max = Math.max(...equity);
  const pad = Math.max((max - min) * 0.1, 100);
  const low = Math.max(0, min - pad), high = max + pad;
  const y = (value: number) => 10 + (high - value) / (high - low) * 150;
  return {
    baseline: y(INITIAL_EQUITY),
    levels: [high, (high+low)/2, low],
    points: equity.map((value, i) => `${i * 4},${y(value)}`).join(' ')
  };
}
