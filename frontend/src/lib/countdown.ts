const DAY = 24 * 60 * 60 * 1000;
const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** "Today", "Tomorrow", "In 6 days" or "Started", counted in calendar days in the user's time zone. */
export function countdown(iso: string, now = new Date()): string {
  const at = new Date(iso);
  if (at <= now) return 'Started';
  const days = Math.round((midnight(at) - midnight(now)) / DAY);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `In ${days} days`;
}
