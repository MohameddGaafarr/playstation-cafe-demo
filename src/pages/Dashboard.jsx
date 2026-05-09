import { useEffect, useState, useCallback } from "react";
import { useDemoData } from "../context/DemoDataContext";
import DeviceCard from "../components/DeviceCard";
import UiCard from "../components/ui/UiCard";
import UiBadge from "../components/ui/UiBadge";
import UiAlert from "../components/ui/UiAlert";

export default function Dashboard() {
  const { devices: devicesData, sessions } = useDemoData();
  const [devices, setDevices] = useState([]);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalDevices: 0,
    activeSessions: 0,
    sessionsCount: 0,
  });

  const init = useCallback(() => {
    try {
      setError("");
      const toId = (value) => {
        if (!value) return "";
        if (typeof value === "string") return value;
        if (typeof value === "object" && value._id) return String(value._id);
        return String(value);
      };

      const today = new Date().toDateString();

      const todaySessions = sessions.filter((s) => {
        return new Date(s.startTime).toDateString() === today;
      });

      const totalRevenue = todaySessions.reduce(
        (sum, s) => sum + (s.totalPrice || 0),
        0
      );

      const activeSessions = sessions.filter((s) => s.status === "active").length;

      setStats({
        totalRevenue,
        totalDevices: devicesData.length,
        activeSessions,
        sessionsCount: todaySessions.length,
      });

      const activeOrPausedSessions = sessions.filter(
        (s) => s.status === "active" || s.status === "paused"
      );

      const sessionByDeviceId = new Map();
      activeOrPausedSessions.forEach((session) => {
        const normalizedDeviceId = toId(
          session?.device?._id || session?.device || session?.deviceId
        );
        if (normalizedDeviceId && !sessionByDeviceId.has(normalizedDeviceId)) {
          sessionByDeviceId.set(normalizedDeviceId, session);
        }
      });

      const updated = devicesData.map((d) => {
        const deviceId = toId(d._id);
        const s = sessionByDeviceId.get(deviceId) || null;

        if (s) {
          let elapsed;

          if (s.status === "paused") {
            elapsed = Math.floor(
              (new Date(s.pausedAt) -
                new Date(s.startTime) -
                (s.totalPausedDuration || 0)) /
                1000
            );
          } else {
            elapsed = Math.floor(
              (Date.now() -
                new Date(s.startTime) -
                (s.totalPausedDuration || 0)) /
                1000
            );
          }

          return {
            ...d,
            status: s.status === "paused" ? "paused" : "busy",
            activeSession: s,
            elapsedSeconds: elapsed,
            lastSync: Date.now(),
          };
        }

        return {
          ...d,
          status: "available",
          activeSession: null,
          elapsedSeconds: 0,
          lastSync: Date.now(),
        };
      });

      setDevices(updated);
    } catch (err) {
      setError(err?.message || "Could not load dashboard");
    }
  }, [devicesData, sessions]);

  useEffect(() => {
    init();
    const syncInterval = setInterval(init, 5000);
    return () => clearInterval(syncInterval);
  }, [init]);

  return (
    <div className="page-shell">
      <div className="mb-6">
        <h1 className="section-title">Power Your Play</h1>
        <p className="section-subtitle">Live PlayStation cafe activity and performance</p>
      </div>

      <UiAlert message={error} />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <UiCard className="p-4">
          <p className="text-slate-300">💰 Revenue Today</p>
          <h2 className="text-3xl font-gaming text-cyan-300">{stats.totalRevenue} EGP</h2>
        </UiCard>
        <UiCard className="p-4">
          <p className="text-slate-300">🕹️ Total Devices</p>
          <h2 className="text-3xl font-gaming text-indigo-300">{stats.totalDevices}</h2>
        </UiCard>
        <UiCard className="p-4">
          <p className="text-slate-300">⚡ Active Sessions</p>
          <h2 className="text-3xl font-gaming text-emerald-300">{stats.activeSessions}</h2>
        </UiCard>
        <UiCard className="p-4">
          <p className="text-slate-300">📊 Sessions Today</p>
          <h2 className="text-3xl font-gaming text-purple-300">{stats.sessionsCount}</h2>
        </UiCard>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {devices?.length > 0 ? (
          devices.map((d) => (
            <UiCard key={d._id} className="p-4">
              <div className="flex items-center justify-between mb-3">
                <UiBadge
                  label={d.status === "available" ? "Available" : d.status === "paused" ? "Paused" : "In Use"}
                  tone={d.status === "available" ? "success" : d.status === "paused" ? "warning" : "danger"}
                />
              </div>
              <DeviceCard device={d} refreshDevices={init} />
            </UiCard>
          ))
        ) : (
          <UiCard className="p-6">No devices found</UiCard>
        )}
      </div>
    </div>
  );
}
