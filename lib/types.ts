export type AttendanceStatus = "on_time" | "late" | "absent" | "clocked_out";

export interface EmployeeRosterEntry {
  id: string;
  name: string;
  department?: string;
  /** "HH:MM" 24-hour scheduled start time for this employee, if QuickHR provides it */
  scheduledStart?: string;
}

export interface ClockRecord {
  employeeId: string;
  /** ISO 8601 timestamp */
  clockIn?: string;
  /** ISO 8601 timestamp */
  clockOut?: string;
}

export interface EmployeeAttendance {
  id: string;
  name: string;
  department?: string;
  scheduledStart: string;
  clockIn?: string;
  clockOut?: string;
  status: AttendanceStatus;
}

export interface AttendanceResponse {
  generatedAt: string;
  usingMockData: boolean;
  warning?: string;
  employees: EmployeeAttendance[];
  summary: {
    total: number;
    onTime: number;
    late: number;
    absent: number;
    clockedOut: number;
  };
}
