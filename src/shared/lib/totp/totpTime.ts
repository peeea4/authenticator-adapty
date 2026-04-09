export function getTotpRemainingSeconds(period: number, nowMs: number = Date.now()): number {
  const epochSec = Math.floor(nowMs / 1000);
  return period - (epochSec % period);
}

export function getPeriodStartMs(period: number, nowMs: number = Date.now()): number {
  const epochSec = Math.floor(nowMs / 1000);
  const step = Math.floor(epochSec / period);
  return step * period * 1000;
}
