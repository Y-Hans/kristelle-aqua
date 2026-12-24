// Prisma maps SQL DATE to midnight UTC. Only use UTC arithmetic on these calendar values.
export const iso = (d: Date) => d.toISOString().slice(0, 10);
export const day = (s: string) => new Date(s + "T00:00:00Z");
export const today = (at = new Date()) =>
  day(iso(new Date(at.getTime() + 19800000)));
export const display = (d: Date) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
export const days = (a: Date, b: Date) =>
  Math.round((a.getTime() - b.getTime()) / 86400000);
export const add = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);
export function month(d: Date, n: number) {
  const last = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0),
  );
  last.setUTCDate(Math.min(last.getUTCDate(), d.getUTCDate()));
  return last;
}
export function period(on: Date, previous?: Date | null) {
  const start = previous && previous >= on ? add(previous, 1) : on;
  // Day before the anniversary, including Feb 28 in a leap-day contract.
  const end = add(
    new Date(
      Date.UTC(
        start.getUTCFullYear() + 1,
        start.getUTCMonth(),
        start.getUTCDate(),
      ),
    ),
    -1,
  );
  return {
    start,
    end,
    gap: previous ? Math.max(0, days(start, previous) - 1) : 0,
  };
}
export function quarters(start: Date, end: Date) {
  return [3, 6, 9, 12].map((n) => {
    const d = month(start, n);
    return d > end ? end : d;
  });
}
