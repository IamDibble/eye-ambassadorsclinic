/** Lagos is UTC+1 all year (no daylight saving). */
const LAGOS_OFFSET_MS = 60 * 60 * 1000;

/** ISO timestamp of midnight on the 1st of the current month, Lagos time. */
export function startOfMonthLagos(now: Date) {
  const local = new Date(now.getTime() + LAGOS_OFFSET_MS);
  return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1) - LAGOS_OFFSET_MS).toISOString();
}

/** ISO timestamp of midnight today, Lagos time. */
export function startOfDayLagos(now: Date) {
  const local = new Date(now.getTime() + LAGOS_OFFSET_MS);
  return new Date(
    Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - LAGOS_OFFSET_MS,
  ).toISOString();
}
