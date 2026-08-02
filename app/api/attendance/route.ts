import { NextResponse } from "next/server";
import { getEmployeeRoster, getTodayAttendance } from "@/lib/quickhr";
import { mockRoster, mockAttendance } from "@/lib/mock-data";
import { computeStatus } from "@/lib/attendance-status";
import { AttendanceResponse, EmployeeAttendance } from "@/lib/types";

// Always fetch fresh - never cache this route.
export const dynamic = "force-dynamic";
export const revalidate = 0;

const DEFAULT_WORKDAY_START = process.env.WORKDAY_START_TIME || "09:00";
const GRACE_MINUTES = Number(process.env.LATE_GRACE_MINUTES ?? 15);
const ABSENT_CUTOFF = process.env.ABSENT_CUTOFF_TIME || "11:00";

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
}

export async function GET() {
  const now = new Date();
  let usingMockData = false;
  let warning: string | undefined;

  let roster;
  let records;

  try {
    [roster, records] = await Promise.all([getEmployeeRoster(), getTodayAttendance()]);
  } catch (err) {
    usingMockData = true;
    warning =
      err instanceof Error && err.name === "QuickHRNotConfiguredError"
        ? "QuickHR isn't connected yet — showing sample data. Add QUICKHR_API_BASE_URL and QUICKHR_API_TOKEN in Vercel's project settings."
        : `Couldn't reach QuickHR (${err instanceof Error ? err.message : "unknown error"}) — showing sample data.`;
    roster = mockRoster;
    records = mockAttendance;
  }

  const recordsByEmployee = new Map(records.map((r) => [r.employeeId, r]));
  const absentCutoffMinutes = toMinutes(ABSENT_CUTOFF);

  const employees: EmployeeAttendance[] = roster.map((emp) => {
    const record = recordsByEmployee.get(emp.id);
    const scheduledStart = emp.scheduledStart || DEFAULT_WORKDAY_START;

    const status = computeStatus({
      scheduledStart,
      clockIn: record?.clockIn,
      clockOut: record?.clockOut,
      now,
      graceMinutes: GRACE_MINUTES,
      absentCutoffMinutes,
    });

    return {
      id: emp.id,
      name: emp.name,
      department: emp.department,
      scheduledStart,
      clockIn: record?.clockIn,
      clockOut: record?.clockOut,
      status,
    };
  });

  const summary = {
    total: employees.length,
    onTime: employees.filter((e) => e.status === "on_time").length,
    late: employees.filter((e) => e.status === "late").length,
    absent: employees.filter((e) => e.status === "absent").length,
    clockedOut: employees.filter((e) => e.status === "clocked_out").length,
  };

  const body: AttendanceResponse = {
    generatedAt: now.toISOString(),
    usingMockData,
    warning,
    employees,
    summary,
  };

  return NextResponse.json(body);
}
