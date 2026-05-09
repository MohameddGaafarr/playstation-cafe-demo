import { useEffect, useState } from "react";
import { useDemoData } from "../context/DemoDataContext";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import UiCard from "../components/ui/UiCard";
import UiButton from "../components/ui/UiButton";
import UiBadge from "../components/ui/UiBadge";
import UiAlert from "../components/ui/UiAlert";

export default function SessionsPage() {
  const { sessions } = useDemoData();
  const [selectedDate, setSelectedDate] = useState("");
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
  }, [sessions]);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatDate = (date) => {
    if (!date) return "—";
    const d = new Date(date);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleString("en-EG");
  };

  const filteredSessions = sessions.filter((s) => {
    if (!s.startTime) return false;

    if (!selectedDate) return true;

    const sessionDate = new Date(s.startTime).toDateString();
    const pickedDate = new Date(selectedDate).toDateString();

    return sessionDate === pickedDate;
  });

  const totalRevenue = filteredSessions.reduce(
    (sum, s) => sum + (s.totalPrice || 0),
    0
  );

  const chartData = Object.values(
    filteredSessions.reduce((acc, s) => {
      const day = new Date(s.startTime).toLocaleDateString();

      if (!acc[day]) acc[day] = { day, revenue: 0 };

      acc[day].revenue += s.totalPrice || 0;

      return acc;
    }, {})
  );

  const exportToExcel = () => {
    const data = filteredSessions.map((s) => ({
      Device: s.device?.name || "—",
      Status: s.status,
      Start: formatDate(s.startTime),
      End: formatDate(s.endTime),
      Price: `${s.totalPrice || 0} EGP`,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sessions");

    const buffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });

    saveAs(
      new Blob([buffer], {
        type: "application/octet-stream",
      }),
      "sessions.xlsx"
    );
  };

  const getLiveDuration = (session) => {
    if (!session?.startTime) return "—";
    if (session.status === "finished" && session.endTime) {
      const sec = Math.max(0, Math.floor((new Date(session.endTime) - new Date(session.startTime)) / 1000));
      return `${Math.floor(sec / 60)}m ${sec % 60}s`;
    }
    const pausedOffset = session.totalPausedDuration || 0;
    const pausedNow =
      session.status === "paused" && session.pausedAt ? new Date(session.pausedAt).getTime() : now;
    const sec = Math.max(0, Math.floor((pausedNow - new Date(session.startTime).getTime() - pausedOffset) / 1000));
    return `${Math.floor(sec / 60)}m ${sec % 60}s`;
  };

  return (
    <div className="page-shell">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="section-title">Session Matrix</h1>
          <p className="section-subtitle">Live sessions, timers and revenue analytics</p>
        </div>

        <UiButton onClick={exportToExcel}>
          Export Excel
        </UiButton>
      </div>
      <UiAlert message={error} />

      <UiCard className="p-4 mb-6 flex gap-3 flex-wrap">
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="ui-input max-w-[220px]"
        />
      </UiCard>

      <UiCard className="p-4 mb-6">
        <p className="text-slate-400 text-sm">💰 Total Revenue</p>
        <h2 className="text-2xl font-gaming text-cyan-300">{totalRevenue} EGP</h2>
      </UiCard>

      <UiCard className="p-4 mb-6">
        <h2 className="font-gaming mb-3">📊 Revenue Chart</h2>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <XAxis dataKey="day" stroke="#9caecc" />
            <YAxis stroke="#9caecc" />
            <Tooltip />
            <Bar dataKey="revenue" fill="#3ea4ff" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </UiCard>

      <UiCard className="p-0 overflow-hidden">
        {filteredSessions.length === 0 ? (
          <p className="p-6 text-center text-slate-400">No sessions</p>
        ) : (
          <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th className="p-3">Device</th>
                <th>Status</th>
                <th>Live Timer</th>
                <th>Start</th>
                <th>End</th>
                <th>Price</th>
              </tr>
            </thead>

            <tbody>
              {filteredSessions.map((s, i) => (
                <tr
                  key={s._id}
                  className={s.status === "active" ? "bg-cyan-950/30" : i % 2 === 0 ? "bg-transparent" : "bg-slate-900/20"}
                >
                  <td className="p-3">{s.device?.name || "—"}</td>
                  <td>
                    <UiBadge
                      label={s.status}
                      tone={s.status === "active" ? "success" : s.status === "paused" ? "warning" : "info"}
                    />
                  </td>
                  <td className="font-gaming text-cyan-300">{getLiveDuration(s)}</td>
                  <td>{formatDate(s.startTime)}</td>
                  <td>{formatDate(s.endTime)}</td>
                  <td className="font-bold">{s.totalPrice || 0} EGP</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </UiCard>
    </div>
  );
}
