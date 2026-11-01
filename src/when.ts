/** "When is the bus" wording shared by the board and the platform sign.
 *
 *  A countdown only makes sense for an imminent bus: "arriving in 1323
 *  min" for tomorrow's first 453 is noise. So:
 *    - imminent (today, within countdown_minutes): "N min" / "Due";
 *    - later today: the clock time only;
 *    - another day: the clock time with a day label ("tomorrow 07:53",
 *      "Mon 07:53"), and the board/sign says "No more today".
 *  Everything is derived from the departure's ISO timestamp — the
 *  integration's minutes_until is only used for the countdown itself. */

export const DEFAULT_COUNTDOWN_MINUTES = 60;

function midnight(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** Whole calendar days from today to `d` (0 today, 1 tomorrow, ...). */
export function dayOffset(d: Date, now: Date = new Date()): number {
  return Math.round((midnight(d) - midnight(now)) / 86400000);
}

/** "" for today, "tomorrow", else the short weekday ("Mon"). */
export function dayLabel(d: Date, now: Date = new Date()): string {
  const off = dayOffset(d, now);
  if (off <= 0) return "";
  if (off === 1) return "tomorrow";
  return d.toLocaleDateString("en-GB", { weekday: "short" });
}

/** "07:53", prefixed with the day when it isn't today ("tomorrow 07:53"). */
export function clockWithDay(d: Date | null, now: Date = new Date()): string {
  if (!d || isNaN(d.getTime())) return "--:--";
  const clock = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const day = dayLabel(d, now);
  return day ? `${day} ${clock}` : clock;
}

/** Whether a departure is on a later day than today. */
export function isLaterDay(d: Date | null, now: Date = new Date()): boolean {
  return !!d && !isNaN(d.getTime()) && dayOffset(d, now) > 0;
}

/** The countdown text ("Due" / "N min") for an imminent bus, else null. */
export function countdown(
  minutesUntil: number | null,
  when: Date | null,
  threshold: number = DEFAULT_COUNTDOWN_MINUTES,
  now: Date = new Date()
): string | null {
  if (minutesUntil === null || !when || isLaterDay(when, now)) return null;
  if (minutesUntil <= 0) return "Due";
  return minutesUntil <= threshold ? `${minutesUntil} min` : null;
}

export const NO_MORE_TODAY = "No more today";
