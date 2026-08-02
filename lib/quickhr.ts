import { ClockRecord, EmployeeRosterEntry } from "./types";

/**
 * ============================================================================
 * QuickHR API client — PLACEHOLDER ENDPOINTS
 * ============================================================================
 * QuickHR doesn't publish a public API reference, so the exact endpoint
 * paths and response field names below are best-guess placeholders. Before
 * this will pull real data, you need to:
 *
 *   1. Log into your QuickHR admin portal and find the API/Integrations
 *      section (usually under Settings) to get your real base URL and
 *      confirm the auth header format (Bearer token vs. custom API-key
 *      header).
 *   2. Ask QuickHR support for the endpoint(s) that return: (a) your
 *      employee roster and (b) today's clock-in/clock-out records.
 *   3. Update ROSTER_PATH, ATTENDANCE_PATH, the auth header below, and the
 *      field mappings in mapRosterResponse()/mapAttendanceResponse() to
 *      match QuickHR's real response shape.
 *
 * Until then, app/api/attendance/route.ts automatically falls back to mock
 * data (see lib/mock-data.ts) so the dashboard still deploys and renders.
 * ============================================================================
 */

const BASE_URL = process.env.QUICKHR_API_BASE_URL;
const API_TOKEN = process.env.QUICKHR_API_TOKEN;

// TODO: confirm these against QuickHR's real API docs (Phase 0 in the plan).
const ROSTER_PATH = "/v1/employees";
const ATTENDANCE_PATH = "/v1/attendance/today";

export class QuickHRNotConfiguredError extends Error {
  constructor() {
    super("QUICKHR_API_BASE_URL / QUICKHR_API_TOKEN are not set");
    this.name = "QuickHRNotConfiguredError";
  }
}

function getConfig(): { baseUrl: string; token: string } {
  if (!BASE_URL || !API_TOKEN) {
    throw new QuickHRNotConfiguredError();
  }
  return { baseUrl: BASE_URL, token: API_TOKEN };
}

async function quickhrFetch(path: string) {
  const { baseUrl, token } = getConfig();

  const res = await fetch(`${baseUrl}${path}`, {
    method: "GET",
    headers: {
      // TODO: swap for QuickHR's actual auth header format if different
      // (e.g. "X-API-Key": token).
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`QuickHR request to ${path} failed: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

export async function getEmployeeRoster(): Promise<EmployeeRosterEntry[]> {
  const data = await quickhrFetch(ROSTER_PATH);
  return mapRosterResponse(data);
}

export async function getTodayAttendance(): Promise<ClockRecord[]> {
  const data = await quickhrFetch(ATTENDANCE_PATH);
  return mapAttendanceResponse(data);
}

// TODO: adjust these mappers once you know QuickHR's real field names.
function mapRosterResponse(data: any): EmployeeRosterEntry[] {
  const list = data?.employees ?? data?.data ?? data ?? [];
  return list.map((e: any) => ({
    id: String(e.id ?? e.employeeId ?? e.employee_id),
    name: e.name ?? e.fullName ?? e.full_name ?? "Unknown",
    department: e.department ?? e.dept ?? undefined,
    scheduledStart: e.scheduledStart ?? e.shiftStart ?? undefined,
  }));
}

function mapAttendanceResponse(data: any): ClockRecord[] {
  const list = data?.records ?? data?.attendance ?? data?.data ?? data ?? [];
  return list.map((r: any) => ({
    employeeId: String(r.employeeId ?? r.employee_id ?? r.id),
    clockIn: r.clockIn ?? r.clock_in ?? r.timeIn ?? undefined,
    clockOut: r.clockOut ?? r.clock_out ?? r.timeOut ?? undefined,
  }));
}
