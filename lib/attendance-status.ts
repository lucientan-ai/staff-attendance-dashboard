import { AttendanceStatus } from "./types";

/**
 * Parses "HH:MM" into minutes-since-midnight for easy comparison.
 */
function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
}

function minutesSinceMidnight(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/**
 * Determines an employee's status for today based on their scheduled start
 * time, the grace period, the absent cutoff, and their actual clock records.
 *
 * Rules:
 * - No clock-in yet, and it's past the absent cutoff -> "absent"
 * - No clock-in yet, but still before the absent cutoff -> "late" only if
 *   past (scheduledStart + grace), otherwise treated as "absent" is too harsh
 *   pre-cutoff, so we return "late" once grace has passed, else "on_time"
 *   is misleading for someone who simply hasn't arrived yet — so before
 *   their start time we don't show a verdict at all; the caller filters
 *   those out of "late"/"absent" counts by only calling this after start time.
 * - Clocked in within grace period -> "on_time"
 * - Clocked in after grace period -> "late"
 * - Clocked out (has both clockIn and clockOut) -> "clocked_out"
 */
export function computeStatus(params: {
  scheduledStart: string;
  clockIn?: string;
  clockOut?: string;
  now: Date;
  graceMinutes: number;
  absentCutoffMinutes: number;
}): AttendanceStatus {
  const { scheduledStart, clockIn, clockOut, now, graceMinutes, absentCutoffMinutes } = params;

  if (clockIn && clockOut) {
    return "clocked_out";
  }

  if (clockIn) {
    const clockInMinutes = minutesSinceMidnight(new Date(clockIn));
    const startMinutes = toMinutes(scheduledStart);
    return clockInMinutes <= startMinutes + graceMinutes ? "on_time" : "late";
  }

  // Not clocked in at all yet.
  const nowMinutes = minutesSinceMidnight(now);
  if (nowMinutes >= absentCutoffMinutes) {
    return "absent";
  }

  const startMinutes = toMinutes(scheduledStart);
  if (nowMinutes > startMinutes + graceMinutes) {
    return "late";
  }

  // Technically "not yet due" - default to on_time-style bucket so the UI
  // doesn't flag someone before their shift has even started.
  return "on_time";
}
