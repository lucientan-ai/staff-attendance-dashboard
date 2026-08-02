import { ClockRecord, EmployeeRosterEntry } from "./types";

/**
 * Sample data used only when QUICKHR_API_BASE_URL / QUICKHR_API_TOKEN
 * aren't set yet, or when the QuickHR request fails. This lets you deploy
 * and see a working dashboard before Phase 0 (confirming real QuickHR
 * endpoints) is finished.
 */
export const mockRoster: EmployeeRosterEntry[] = [
  { id: "1", name: "Alicia Tan", department: "Front of House", scheduledStart: "09:00" },
  { id: "2", name: "Marcus Lim", department: "Kitchen", scheduledStart: "09:00" },
  { id: "3", name: "Priya Nair", department: "Front of House", scheduledStart: "09:00" },
  { id: "4", name: "Daniel Ong", department: "Design", scheduledStart: "09:30" },
  { id: "5", name: "Siti Rahman", department: "Kitchen", scheduledStart: "08:30" },
];

const today = new Date();
function todayAt(hh: number, mm: number): string {
  const d = new Date(today);
  d.setHours(hh, mm, 0, 0);
  return d.toISOString();
}

export const mockAttendance: ClockRecord[] = [
  { employeeId: "1", clockIn: todayAt(8, 57) },
  { employeeId: "2", clockIn: todayAt(9, 12) },
  // employee 3 hasn't clocked in - will show as late/absent depending on time of day
  { employeeId: "4", clockIn: todayAt(9, 28), clockOut: todayAt(17, 30) },
  { employeeId: "5", clockIn: todayAt(8, 25) },
];
