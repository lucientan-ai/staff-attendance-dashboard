"use client";

import { useEffect, useState, useCallback } from "react";
import { AttendanceResponse, AttendanceStatus } from "@/lib/types";

const STATUS_STYLES: Record<AttendanceStatus, { label: string; row: string; dot: string }> = {
  on_time: { label: "On time", row: "bg-white", dot: "bg-green-500" },
  late: { label: "Late", row: "bg-amber-50", dot: "bg-amber-500" },
  absent: { label: "Absent", row: "bg-red-50", dot: "bg-red-500" },
  clocked_out: { label: "Clocked out", row: "bg-gray-50", dot: "bg-gray-400" },
};

const STATUS_ORDER: AttendanceStatus[] = ["absent", "late", "on_time", "clocked_out"];

const REFRESH_INTERVAL_MS = 3 * 60 * 1000; // 3 minutes

function formatTime(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function Home() {
  const [data, setData] = useState<AttendanceResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/attendance", { cache: "no-store" });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const json: AttendanceResponse = await res.json();
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(load, REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [load]);

  const sortedEmployees = data?.employees
    ? [...data.employees].sort(
        (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status)
      )
    : [];

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-baseline justify-between mb-6">
        <h1 className="text-2xl font-semibold">Today&apos;s Attendance</h1>
        <button
          onClick={load}
          className="text-sm text-gray-500 hover:text-gray-800 underline"
        >
          Refresh
        </button>
      </div>

      {data?.usingMockData && (
        <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {data.warning}
        </div>
      )}

      {error && (
        <div className="mb-6 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
          Couldn&apos;t load attendance data: {error}
        </div>
      )}

      {loading && !data && <p className="text-gray-500">Loading…</p>}

      {data && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            <SummaryCard label="Total staff" value={data.summary.total} />
            <SummaryCard label="On time" value={data.summary.onTime} tone="text-green-600" />
            <SummaryCard label="Late" value={data.summary.late} tone="text-amber-600" />
            <SummaryCard label="Absent" value={data.summary.absent} tone="text-red-600" />
          </div>

          <div className="rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-100 text-gray-600 text-left">
                <tr>
                  <th className="px-4 py-2 font-medium">Name</th>
                  <th className="px-4 py-2 font-medium">Department</th>
                  <th className="px-4 py-2 font-medium">Scheduled</th>
                  <th className="px-4 py-2 font-medium">Clock in</th>
                  <th className="px-4 py-2 font-medium">Clock out</th>
                  <th className="px-4 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedEmployees.map((emp) => {
                  const style = STATUS_STYLES[emp.status];
                  return (
                    <tr key={emp.id} className={`border-t border-gray-100 ${style.row}`}>
                      <td className="px-4 py-2 font-medium">{emp.name}</td>
                      <td className="px-4 py-2 text-gray-500">{emp.department || "—"}</td>
                      <td className="px-4 py-2 text-gray-500">{emp.scheduledStart}</td>
                      <td className="px-4 py-2">{formatTime(emp.clockIn)}</td>
                      <td className="px-4 py-2">{formatTime(emp.clockOut)}</td>
                      <td className="px-4 py-2">
                        <span className="inline-flex items-center gap-1.5">
                          <span className={`h-2 w-2 rounded-full ${style.dot}`} />
                          {style.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <p className="mt-4 text-xs text-gray-400">
            Last updated {new Date(data.generatedAt).toLocaleTimeString()} · auto-refreshes every 3
            minutes
          </p>
        </>
      )}
    </main>
  );
}

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: string;
}) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-4 py-3">
      <div className="text-xs text-gray-500">{label}</div>
      <div className={`text-2xl font-semibold ${tone || "text-gray-900"}`}>{value}</div>
    </div>
  );
}
