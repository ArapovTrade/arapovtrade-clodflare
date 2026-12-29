export interface DepositRecovery {
  loss: number;
  remaining: number;
  recoveryPercent: number | null;
}

/** Loss is measured from the chosen pre-drawdown equity; recovery from what remains. */
export function depositRecovery(equity: number, lossPercent: number): DepositRecovery | null {
  if (!Number.isFinite(equity) || equity < 0.01 || equity > 1_000_000_000 ||
      !Number.isFinite(lossPercent) || lossPercent < 0 || lossPercent > 100 ||
      Math.abs(lossPercent * 100 - Math.round(lossPercent * 100)) > 1e-8) return null;
  const basisPoints = Math.round(lossPercent * 100);
  const remaining = equity * (10000 - basisPoints) / 10000;
  return {
    loss: equity * basisPoints / 10000,
    remaining,
    recoveryPercent: basisPoints === 10000 ? null : basisPoints * 100 / (10000 - basisPoints)
  };
}
