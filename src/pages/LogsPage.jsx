import { useEffect, useState } from "react";
import { useDemoData } from "../context/DemoDataContext";
import UiCard from "../components/ui/UiCard";
import UiAlert from "../components/ui/UiAlert";
import UiBadge from "../components/ui/UiBadge";

export default function LogsPage() {
  const { logs } = useDemoData();
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
  }, [logs]);

  const formatDate = (date) => {
    if (!date) return "—";

    const d = new Date(date);
    if (isNaN(d.getTime())) return "—";

    return d.toLocaleString("en-EG");
  };

  return (
    <div className="page-shell">
      <div className="mb-6">
        <h1 className="section-title">Activity Logs</h1>
        <p className="section-subtitle">Track all actions with operator and device context</p>
      </div>
      <UiAlert message={error} />

      <UiCard className="p-0 overflow-hidden">
        {logs.length === 0 ? (
          <p className="p-6 text-slate-400 text-center">
            No logs
          </p>
        ) : (
          <div className="table-shell">
          <table>
            <thead>
              <tr>
                <th className="p-3">User</th>
                <th>Action</th>
                <th>Device</th>
                <th>Time</th>
              </tr>
            </thead>

            <tbody>
              {logs
                .filter((l) => l && l._id)
                .map((l, index) => (
                  <tr
                    key={l._id}
                  className={index % 2 === 0 ? "bg-transparent" : "bg-slate-900/20"}
                  >
                    <td className="p-3 font-medium">
                      {l.user?.username || "—"}
                    </td>

                    <td className="font-semibold capitalize">
                      <UiBadge label={l.action} tone="info" />
                    </td>

                    <td>
                      {l.device?.name || "—"}
                    </td>

                    <td className="text-slate-400">
                      {formatDate(l.createdAt)}
                    </td>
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
