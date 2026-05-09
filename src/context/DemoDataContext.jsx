import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { seedDevices } from "../demo/devices";
import { seedUsers } from "../demo/users";
import { seedSessions } from "../demo/sessions";
import { seedPricing } from "../demo/pricing";
import { seedPayments } from "../demo/payments";
import { seedStats } from "../demo/stats";
import { seedActivity } from "../demo/activity";

const DemoDataContext = createContext(null);

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function newId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

function deviceCategoryToPricingKey(category) {
  const c = String(category || "").toLowerCase();
  if (c === "hall") return "Hall";
  if (c === "room") return "Room";
  if (c === "vip_room" || c === "vip") return "VIP";
  return "Hall";
}

function normalizeType(t) {
  return String(t || "").trim().toUpperCase();
}

function stripUsers(list) {
  return list.map(({ passwordPlain: _p, ...u }) => u);
}

export function DemoDataProvider({ children }) {
  const [devices, setDevices] = useState(() => deepClone(seedDevices));
  const [sessions, setSessions] = useState(() => deepClone(seedSessions));
  const [users, setUsers] = useState(() => deepClone(seedUsers));
  const [pricing, setPricing] = useState(() => deepClone(seedPricing));
  const [payments, setPayments] = useState(() => deepClone(seedPayments));
  const [stats, setStats] = useState(() => deepClone(seedStats));
  const [logs, setLogs] = useState(() => deepClone(seedActivity));
  const [orders, setOrders] = useState(() => []);

  const appendLog = useCallback((action, userSnapshot, deviceSnapshot) => {
    const entry = {
      _id: newId("log"),
      action,
      createdAt: new Date().toISOString(),
      user: userSnapshot,
      device: deviceSnapshot,
    };
    setLogs((prev) => [entry, ...prev]);
  }, []);

  const findPricing = useCallback(
    (deviceType, deviceCategory) => {
      const t = normalizeType(deviceType);
      const cat = deviceCategoryToPricingKey(deviceCategory);
      return pricing.find(
        (p) => normalizeType(p.type) === t && p.category === cat
      );
    },
    [pricing]
  );

  const getPricePerHour = useCallback(
    (deviceType, deviceCategory) => {
      const row = findPricing(deviceType, deviceCategory);
      return Number(row?.pricePerHour || 0);
    },
    [findPricing]
  );

  const getDeviceById = useCallback(
    (id) => devices.find((d) => String(d._id) === String(id)),
    [devices]
  );

  const getSessionById = useCallback(
    (id) => sessions.find((s) => String(s._id) === String(id)),
    [sessions]
  );

  const getActiveSessions = useCallback(() => {
    return sessions.filter((s) => s.status === "active" || s.status === "paused");
  }, [sessions]);

  const addDevice = useCallback(
    (payload) => {
      const name = String(payload.name || "").trim();
      if (!name) throw new Error("Enter device name");
      const row = {
        _id: newId("dev"),
        name,
        type: payload.type === "PS5" ? "PS5" : "PS4",
        category: ["room", "vip_room"].includes(payload.category)
          ? payload.category
          : "hall",
        status: "available",
      };
      setDevices((prev) => [...prev, row]);
      appendLog("add_device", null, { _id: row._id, name: row.name });
      return row;
    },
    [appendLog]
  );

  const updateDevice = useCallback((id, patch) => {
    setDevices((prev) =>
      prev.map((d) => (String(d._id) === String(id) ? { ...d, ...patch } : d))
    );
  }, []);

  const deleteDevice = useCallback(
    (id) => {
      const active = sessions.some(
        (s) =>
          (s.status === "active" || s.status === "paused") &&
          String(s.device?._id || s.device) === String(id)
      );
      if (active) throw new Error("End the session on this device first");
      const snapshot = devices.find((d) => String(d._id) === String(id));
      setDevices((prev) => prev.filter((d) => String(d._id) !== String(id)));
      appendLog("delete_device", null, {
        _id: id,
        name: snapshot?.name,
      });
    },
    [appendLog, devices, sessions]
  );

  const addUser = useCallback(
    (payload) => {
      const username = String(payload.username || "").trim();
      const password = String(payload.password || "").trim();
      if (!username || !password) throw new Error("Enter username & password");
      if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
        throw new Error("Username already exists");
      }
      const row = {
        _id: newId("user"),
        username,
        role: payload.role === "admin" ? "admin" : "cashier",
        passwordPlain: password,
      };
      setUsers((prev) => [...prev, row]);
      appendLog("add_user", { _id: row._id, username: row.username }, null);
      return stripUsers([row])[0];
    },
    [appendLog, users]
  );

  const deleteUser = useCallback(
    (id) => {
      const u = users.find((x) => String(x._id) === String(id));
      if (!u) throw new Error("User not found");
      if (u.role === "admin") throw new Error("Admin users cannot be deleted");
      setUsers((prev) => prev.filter((x) => String(x._id) !== String(id)));
      appendLog("delete_user", { _id: u._id, username: u.username }, null);
    },
    [appendLog, users]
  );

  const updateUserRole = useCallback((id, role) => {
    setUsers((prev) =>
      prev.map((u) =>
        String(u._id) === String(id)
          ? { ...u, role: role === "admin" ? "admin" : "cashier" }
          : u
      )
    );
  }, []);

  const updateUserPassword = useCallback((id, newPassword) => {
    const pass = String(newPassword || "").trim();
    if (!pass) throw new Error("Password required");
    setUsers((prev) =>
      prev.map((u) =>
        String(u._id) === String(id) ? { ...u, passwordPlain: pass } : u
      )
    );
  }, []);

  const savePricingBulk = useCallback(
    (type, pricesObj) => {
      const t = type === "PS5" ? "PS5" : "PS4";
      const next = [...pricing];
      ["Hall", "Room", "VIP"].forEach((cat) => {
        const raw = pricesObj[cat];
        const pricePerHour = raw === "" || raw == null ? 0 : Number(raw);
        const idx = next.findIndex(
          (p) => normalizeType(p.type) === normalizeType(t) && p.category === cat
        );
        if (idx >= 0) {
          next[idx] = { ...next[idx], pricePerHour };
        } else {
          next.push({
            _id: newId("pr"),
            type: t,
            category: cat,
            pricePerHour,
          });
        }
      });
      setPricing(next);
      appendLog("pricing_update", null, null);
    },
    [appendLog, pricing]
  );

  const addOrders = useCallback((sessionId, items, total) => {
    const created = items.map((item) => ({
      _id: newId("ord"),
      sessionId,
      itemName: item.name,
      price: Number(item.price),
      quantity: Number(item.quantity),
      total: Number(item.price) * Number(item.quantity),
      createdAt: new Date().toISOString(),
    }));
    setOrders((prev) => [...prev, ...created]);
    appendLog("add_order", null, null);
    return { orders: created, ordersTotal: total };
  }, [appendLog]);

  const startSession = useCallback(
    (deviceId, currentUser) => {
      const device = getDeviceById(deviceId);
      if (!device) throw new Error("Device not found");

      const conflict = sessions.find(
        (s) =>
          (s.status === "active" || s.status === "paused") &&
          String(s.device?._id || s.device) === String(deviceId)
      );
      if (conflict) throw new Error("Device not available");

      const session = {
        _id: newId("sess"),
        device: {
          _id: device._id,
          name: device.name,
          type: device.type,
          category: device.category,
        },
        startedBy: currentUser?.id || "demo-user-admin",
        type: "open",
        startTime: new Date().toISOString(),
        endTime: null,
        duration: null,
        totalPrice: 0,
        status: "active",
        pausedAt: null,
        totalPausedDuration: 0,
      };

      setSessions((prev) => [...prev, session]);
      setDevices((prev) =>
        prev.map((d) =>
          String(d._id) === String(deviceId) ? { ...d, status: "busy" } : d
        )
      );

      appendLog(
        "start_session",
        currentUser
          ? { _id: currentUser.id, username: currentUser.username }
          : { username: "demo" },
        { _id: device._id, name: device.name }
      );
      return session;
    },
    [appendLog, getDeviceById, sessions]
  );

  const pauseSession = useCallback(
    (sessionId, currentUser) => {
      const session = getSessionById(sessionId);
      if (!session) throw new Error("Session not found");
      if (session.status !== "active") {
        throw new Error("Only active sessions can be paused");
      }
      const deviceId = session.device?._id;
      setSessions((prev) =>
        prev.map((s) =>
          String(s._id) === String(sessionId)
            ? { ...s, status: "paused", pausedAt: new Date().toISOString() }
            : s
        )
      );
      setDevices((prev) =>
        prev.map((d) =>
          String(d._id) === String(deviceId) ? { ...d, status: "paused" } : d
        )
      );
      appendLog(
        "pause_session",
        currentUser
          ? { _id: currentUser.id, username: currentUser.username }
          : { username: "demo" },
        { _id: deviceId, name: session.device?.name }
      );
    },
    [appendLog, getSessionById]
  );

  const resumeSession = useCallback(
    (sessionId, currentUser) => {
      const session = getSessionById(sessionId);
      if (!session) throw new Error("Session not found");
      if (session.status !== "paused" || !session.pausedAt) {
        throw new Error("Only paused sessions can be resumed");
      }
      const pauseMs = Date.now() - new Date(session.pausedAt).getTime();
      const deviceId = session.device?._id;
      setSessions((prev) =>
        prev.map((s) =>
          String(s._id) === String(sessionId)
            ? {
                ...s,
                status: "active",
                pausedAt: null,
                totalPausedDuration: (s.totalPausedDuration || 0) + pauseMs,
              }
            : s
        )
      );
      setDevices((prev) =>
        prev.map((d) =>
          String(d._id) === String(deviceId) ? { ...d, status: "busy" } : d
        )
      );
      appendLog(
        "resume_session",
        currentUser
          ? { _id: currentUser.id, username: currentUser.username }
          : { username: "demo" },
        { _id: deviceId, name: session.device?.name }
      );
    },
    [appendLog, getSessionById]
  );

  const endSession = useCallback(
    (sessionId, currentUser) => {
      const session = getSessionById(sessionId);
      if (!session) throw new Error("Session not found");
      if (session.status === "finished") {
        throw new Error("Session already finished");
      }

      const device = session.device;
      const endTime = new Date();
      const startMs = new Date(session.startTime).getTime();
      let pausedExtra = 0;
      if (session.status === "paused" && session.pausedAt) {
        pausedExtra = endTime.getTime() - new Date(session.pausedAt).getTime();
      }
      const effectiveMs =
        endTime.getTime() - startMs - (session.totalPausedDuration || 0) - pausedExtra;

      const minutes = Math.max(1, Math.ceil(effectiveMs / 60000));
      const pricePerHour = getPricePerHour(device.type, device.category);
      const billableHours = Math.max(1, Math.ceil(minutes / 60));
      const timePrice = billableHours * pricePerHour;

      const sessionOrders = orders.filter(
        (o) => String(o.sessionId) === String(sessionId)
      );
      const ordersTotal = sessionOrders.reduce((sum, o) => sum + (o.total || 0), 0);
      const totalPrice = timePrice + ordersTotal;

      const invoiceOrders = sessionOrders.map((o) => ({
        itemName: o.itemName,
        quantity: o.quantity,
        total: o.total,
      }));

      setSessions((prev) =>
        prev.map((s) =>
          String(s._id) === String(sessionId)
            ? {
                ...s,
                status: "finished",
                endTime: endTime.toISOString(),
                duration: minutes,
                totalPrice,
              }
            : s
        )
      );

      const deviceId = device?._id;
      setDevices((prev) =>
        prev.map((d) =>
          String(d._id) === String(deviceId)
            ? { ...d, status: "available" }
            : d
        )
      );

      const invoiceNumber =
        payments.reduce(
          (m, p) => Math.max(m, Number(p.invoiceNumber) || 0),
          88000
        ) + 1;

      setPayments((prev) => [
        {
          _id: newId("pay"),
          invoiceNumber,
          sessionId,
          deviceName: device.name,
          amount: totalPrice,
          method: "demo",
          recordedAt: endTime.toISOString(),
        },
        ...prev,
      ]);

      setStats((prev) => ({
        ...prev,
        lifetimeSessions: (prev.lifetimeSessions || 0) + 1,
        lifetimeRevenue: (prev.lifetimeRevenue || 0) + totalPrice,
      }));

      appendLog(
        "end_session",
        currentUser
          ? { _id: currentUser.id, username: currentUser.username }
          : { username: "demo" },
        { _id: deviceId, name: device?.name }
      );

      return {
        deviceName: device.name,
        minutes,
        orders: invoiceOrders,
        ordersTotal,
        timePrice,
        totalPrice,
        startTime: session.startTime,
        endTime: endTime.toISOString(),
      };
    },
    [appendLog, getPricePerHour, getSessionById, orders, payments]
  );

  const value = useMemo(
    () => ({
      devices,
      sessions,
      users: stripUsers(users),
      pricing,
      payments,
      stats,
      logs,
      orders,
      getDeviceById,
      getSessionById,
      getActiveSessions,
      addDevice,
      updateDevice,
      deleteDevice,
      addUser,
      deleteUser,
      updateUserRole,
      updateUserPassword,
      savePricingBulk,
      addOrders,
      startSession,
      pauseSession,
      resumeSession,
      endSession,
    }),
    [
      devices,
      sessions,
      users,
      pricing,
      payments,
      stats,
      logs,
      orders,
      getDeviceById,
      getSessionById,
      getActiveSessions,
      addDevice,
      updateDevice,
      deleteDevice,
      deleteUser,
      addUser,
      updateUserRole,
      updateUserPassword,
      savePricingBulk,
      addOrders,
      startSession,
      pauseSession,
      resumeSession,
      endSession,
    ]
  );

  return (
    <DemoDataContext.Provider value={value}>{children}</DemoDataContext.Provider>
  );
}

export function useDemoData() {
  const ctx = useContext(DemoDataContext);
  if (!ctx) throw new Error("useDemoData must be used within DemoDataProvider");
  return ctx;
}
