import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import UiButton from "./ui/UiButton";
import UiBadge from "./ui/UiBadge";
import UiAlert from "./ui/UiAlert";
import { useDemoData } from "../context/DemoDataContext";
import { useAuth } from "../context/AuthContext";

export default function DeviceCard({ device, refreshDevices }) {
  const {
    getActiveSessions,
    startSession: demoStart,
    endSession: demoEnd,
    pauseSession: demoPause,
    resumeSession: demoResume,
  } = useDemoData();
  const { user } = useAuth();
  const [time, setTime] = useState(0);
  const [invoiceData, setInvoiceData] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showOrder, setShowOrder] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (device.status === "available") return;

    const updateTime = () => {
      if (!device.lastSync) return;

      if (device.status === "paused") {
        setTime(device.elapsedSeconds);
        return;
      }

      const seconds =
        device.elapsedSeconds +
        Math.floor((Date.now() - device.lastSync) / 1000);

      setTime(seconds);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, [device]);

  useEffect(() => {
    if (device.activeSession?._id) {
      setError("");
    }
  }, [device.activeSession]);

  useEffect(() => {
    if (invoiceData) setShowInvoiceModal(true);
  }, [invoiceData]);

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const resolveActiveSessionId = () => {
    if (device.activeSession?._id) return device.activeSession._id;

    const activeSessions = getActiveSessions();
    const fallbackSession = activeSessions.find(
      (session) =>
        String(session?.device?._id || session?.device || "") ===
        String(device._id)
    );
    return fallbackSession?._id || "";
  };

  const startSession = async () => {
    try {
      demoStart(device._id, user);
      setError("");
      refreshDevices();
    } catch (err) {
      setError(err.message || "Could not start session");
    }
  };

  const endSession = async () => {
    try {
      const sessionId = resolveActiveSessionId();
      if (!sessionId) {
        setError("Start session first");
        return;
      }

      const data = demoEnd(sessionId, user);

      let invoiceNumber = localStorage.getItem("invoiceNumber") || 1;
      invoiceNumber = parseInt(invoiceNumber, 10);
      localStorage.setItem("invoiceNumber", String(invoiceNumber + 1));

      const normalizedInvoice = {
        invoiceNumber,
        device: data.deviceName || "Unknown Device",
        duration: Number(data.minutes || 0),
        playCost: Number(data.timePrice || 0),
        orders: Array.isArray(data.orders) ? data.orders : [],
        ordersTotal: Number(data.ordersTotal || 0),
        total: Number(data.totalPrice || 0),
      };

      setInvoiceData({
        ...normalizedInvoice,
        deviceName: normalizedInvoice.device,
        minutes: normalizedInvoice.duration,
        timePrice: normalizedInvoice.playCost,
        totalPrice: normalizedInvoice.total,
      });
      setError("");
      refreshDevices();
    } catch (err) {
      setError(err.message || "Could not end session");
    }
  };

  const pauseSession = async () => {
    try {
      const sessionId = resolveActiveSessionId();
      if (!sessionId) {
        setError("Start session first");
        return;
      }
      demoPause(sessionId, user);
      setError("");
      refreshDevices();
    } catch (err) {
      setError(err.message || "Could not pause session");
    }
  };

  const resumeSession = async () => {
    try {
      const sessionId = resolveActiveSessionId();
      if (!sessionId) {
        setError("Start session first");
        return;
      }
      demoResume(sessionId, user);
      setError("");
      refreshDevices();
    } catch (err) {
      setError(err.message || "Could not resume session");
    }
  };

  return (
    <>
      <div>
        <h2 className="font-gaming text-lg">{device.name}</h2>
        <p className="text-slate-400 text-sm">{device.type} • {device.category}</p>
        <div className="mt-2">
          <UiBadge
            label={device.status}
            tone={device.status === "available" ? "success" : device.status === "paused" ? "warning" : "danger"}
          />
        </div>
        <UiAlert message={error} />

        {device.status !== "available" && (
          <p className="text-xl font-gaming mt-2 text-cyan-300">⏱️ {formatTime(time)}</p>
        )}

        {device.status === "available" && (
          <UiButton onClick={startSession} className="w-full mt-3">
            Start
          </UiButton>
        )}

        {device.status === "busy" && (
          <>
            <UiButton onClick={pauseSession} variant="secondary" className="w-full mt-3">
              Pause
            </UiButton>

            <UiButton
              onClick={() => setShowOrder(true)}
              className="w-full mt-2"
              disabled={!device.activeSession?._id}
            >
              Order
            </UiButton>
            {!device.activeSession?._id && (
              <p className="text-amber-300 text-sm mt-1">Start session first</p>
            )}

            <UiButton onClick={endSession} variant="danger" className="w-full mt-2">
              End
            </UiButton>
          </>
        )}

        {device.status === "paused" && (
          <>
            <UiButton onClick={resumeSession} className="w-full mt-3">
              Resume
            </UiButton>

            <UiButton
              onClick={() => setShowOrder(true)}
              className="w-full mt-2"
              disabled={!device.activeSession?._id}
            >
              Order
            </UiButton>
            {!device.activeSession?._id && (
              <p className="text-amber-300 text-sm mt-1">Start session first</p>
            )}

            <UiButton onClick={endSession} variant="danger" className="w-full mt-2">
              End
            </UiButton>
          </>
        )}
      </div>

      {showOrder && (
        <OrderModal
          session={device.activeSession}
          deviceId={device._id}
          onClose={() => setShowOrder(false)}
        />
      )}

      {showInvoiceModal && invoiceData && (
        <InvoiceModal
          data={invoiceData}
          onClose={() => {
            setShowInvoiceModal(false);
            setInvoiceData(null);
          }}
        />
      )}
    </>
  );
}

/* ================= ORDER MODAL ================= */

function OrderModal({ session, deviceId, onClose }) {
  const { getActiveSessions, addOrders } = useDemoData();

  const categories = {
    hot: [
      { name: "Coffee", price: 25 },
      { name: "Tea", price: 15 },
    ],
    cold: [
      { name: "Pepsi", price: 20 },
      { name: "Water", price: 10 },
    ],
    snacks: [
      { name: "Chips", price: 15 },
      { name: "Chocolate", price: 20 },
    ],
  };

  const [activeTab, setActiveTab] = useState("hot");
  const [cart, setCart] = useState([]);
  const [orderError, setOrderError] = useState("");
  const activeSessionId = session?._id || "";

  // ➕ إضافة عنصر
  const addItem = (item) => {
    const exists = cart.find((i) => i.name === item.name);

    if (exists) {
      setCart(
        cart.map((i) =>
          i.name === item.name
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      );
    } else {
      setCart([...cart, { ...item, quantity: 1 }]);
    }
  };

  // ➖ تقليل
  const decrease = (item) => {
    const exists = cart.find((i) => i.name === item.name);

    if (!exists) return;

    if (exists.quantity === 1) {
      setCart(cart.filter((i) => i.name !== item.name));
    } else {
      setCart(
        cart.map((i) =>
          i.name === item.name
            ? { ...i, quantity: i.quantity - 1 }
            : i
        )
      );
    }
  };

  const getQty = (item) => {
    return cart.find((i) => i.name === item.name)?.quantity || 0;
  };

  // 💰 total
  const total = cart.reduce(
    (sum, i) => sum + i.price * i.quantity,
    0
  );

  // 🚀 إرسال الأوردر
  const handleConfirm = async () => {
    if (cart.length === 0) {
      setOrderError("Please add at least one item.");
      return;
    }

    try {
      let resolvedSessionId = activeSessionId;

      if (!resolvedSessionId && deviceId) {
        const activeSessions = getActiveSessions();
        const match = activeSessions.find(
          (s) =>
            String(s?.device?._id || s?.device) === String(deviceId)
        );
        resolvedSessionId = match?._id;
      }

      if (!resolvedSessionId) {
        setOrderError("No active session found for this device.");
        return;
      }

      const payloadItems = cart.map((item) => ({
        name: item.name,
        price: Number(item.price),
        quantity: Number(item.quantity),
      }));

      const payloadTotal = payloadItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );

      addOrders(resolvedSessionId, payloadItems, payloadTotal);
      setOrderError("");
      onClose();
    } catch (err) {
      setOrderError(err.message || "Failed to confirm order");
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 bg-slate-950/75 flex justify-center items-center z-[9999] p-3">
      <div className="glass-card rounded-2xl w-[640px] max-w-full p-5 shadow-xl max-h-[90vh] overflow-y-auto">

        {/* HEADER */}
        <h2 className="text-xl font-bold mb-4">🧾 Order</h2>
        <UiAlert message={orderError} />
        {!activeSessionId && <UiAlert message="Start session first" />}

        {/* TABS */}
        <div className="flex gap-2 mb-4">
          <button onClick={() => setActiveTab("hot")} className={`ui-button ${activeTab==="hot"?"btn-primary":"btn-secondary"}`}>
            Hot Drinks
          </button>
          <button onClick={() => setActiveTab("cold")} className={`ui-button ${activeTab==="cold"?"btn-primary":"btn-secondary"}`}>
            Cold Drinks
          </button>
          <button onClick={() => setActiveTab("snacks")} className={`ui-button ${activeTab==="snacks"?"btn-primary":"btn-secondary"}`}>
            Snacks
          </button>
        </div>

        {/* ITEMS */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {categories[activeTab].map((item, i) => (
            <div key={i} className="border border-slate-700 rounded p-3 flex justify-between items-center bg-slate-900/40">
              <div>
                <p className="font-bold">{item.name}</p>
                <p className="text-sm text-slate-400">{item.price} EGP</p>
              </div>

              <div className="flex items-center gap-2">
                <button onClick={() => decrease(item)} className="ui-button btn-secondary px-2 py-1">-</button>
                <span>{getQty(item)}</span>
                <button onClick={() => addItem(item)} className="ui-button btn-primary px-2 py-1">+</button>
              </div>
            </div>
          ))}
        </div>

        {/* CART */}
        <div className="border-t pt-3">
          <h3 className="font-bold mb-2">🛒 Cart</h3>

          {cart.length === 0 && <p className="text-slate-400">No items</p>}

          {cart.map((item, i) => (
            <div key={i} className="flex justify-between text-sm">
              <span>{item.name} x{item.quantity}</span>
              <span>{item.price * item.quantity} EGP</span>
            </div>
          ))}

          <div className="border-t mt-2 pt-2 font-bold flex justify-between">
            <span>Total</span>
            <span>{total} EGP</span>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="flex gap-2 mt-4">
          <button onClick={onClose} className="ui-button btn-secondary w-full">
            Cancel
          </button>

          <button
            onClick={handleConfirm}
            className="ui-button btn-primary w-full"
            disabled={!deviceId}
          >
            Confirm Order
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ================= INVOICE MODAL ================= */

function InvoiceModal({ data, onClose }) {
  if (!data) return null;

  const downloadPDF = async () => {
    const { jsPDF } = await import("jspdf");

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: [80, 200],
    });

    let y = 10;

    const row = (left, right, bold = false) => {
      pdf.setFontSize(9);
      pdf.setFont(undefined, bold ? "bold" : "normal");
      pdf.setTextColor(0, 0, 0);

      pdf.text(left, 5, y);
      pdf.text(String(right), 75, y, { align: "right" });

      y += 5;
    };

    const divider = () => {
      pdf.setDrawColor(200);
      pdf.line(5, y, 75, y);
      y += 4;
    };

    // HEADER
    pdf.setFillColor(30, 64, 175);
    pdf.rect(0, 0, 80, 15, "F");

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(12);
    pdf.text("PS CAFE", 40, 8, { align: "center" });

    pdf.setFontSize(8);
    pdf.text(`Invoice #${data.invoiceNumber}`, 40, 13, {
      align: "center",
    });

    y = 20;

    row("Device", data.deviceName);
    row("Duration", `${data.minutes} min`);

    divider();

    if (data.orders?.length > 0) {
      data.orders.forEach((o) => {
        row(`${o.itemName} x${o.quantity}`, `${o.total} EGP`);
      });
      divider();
    }

    row("Play", `${data.timePrice || 0} EGP`);
    row("Orders", `${data.ordersTotal || 0} EGP`);

    divider();

    pdf.setFillColor(240, 253, 244);
    pdf.rect(5, y, 70, 10, "F");

    pdf.setFontSize(11);
    pdf.setFont(undefined, "bold");
    pdf.setTextColor(0, 128, 0);

    pdf.text(`TOTAL: ${data.totalPrice} EGP`, 40, y + 7, {
      align: "center",
    });

    y += 14;

    pdf.setFontSize(8);
    pdf.setTextColor(120);
    pdf.text("Thank you", 40, y, { align: "center" });

    pdf.save(`invoice_${data.invoiceNumber}.pdf`);
  };

  const printInvoice = () => {
    const invoiceWindow = window.open("", "_blank", "width=420,height=720");
    if (!invoiceWindow) return;

    const rows = (data.orders || [])
      .map(
        (o) => `
          <div class="row">
            <span>${o.itemName} x${o.quantity}</span>
            <span>${o.total} EGP</span>
          </div>
        `
      )
      .join("");

    invoiceWindow.document.write(`
      <html>
        <head>
          <title>Invoice #${data.invoiceNumber}</title>
          <style>
            @page {
              size: A4;
              margin: 0;
            }
            html, body {
              width: 100%;
              height: 100%;
              margin: 0;
              padding: 0;
            }
            body {
              font-family: Arial, sans-serif;
              color: #111;
              background: #fff;
              display: flex;
              align-items: center;
              justify-content: center;
            }
            .page {
              width: 100%;
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 24px;
            }
            .invoice {
              width: 360px;
              border: 1px solid #d1d5db;
              border-radius: 12px;
              padding: 16px;
              box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
            }
            .title { text-align: center; font-size: 24px; font-weight: 700; color: #2563eb; margin: 0; }
            .sub { text-align: center; color: #64748b; margin: 4px 0 12px; }
            .divider { border-top: 1px solid #e5e7eb; margin: 10px 0; }
            .row { display: flex; justify-content: space-between; margin: 6px 0; }
            .total { text-align: center; font-size: 24px; font-weight: 700; color: #16a34a; margin-top: 12px; }
            @media print {
              body {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              .page {
                min-height: 100vh;
              }
            }
          </style>
        </head>
        <body>
          <div class="page">
            <div class="invoice">
              <h1 class="title">PS Cafe</h1>
              <p class="sub">Invoice #${data.invoiceNumber}</p>
              <div class="divider"></div>
              <div class="row"><span>Device:</span><span>${data.device || data.deviceName || "—"}</span></div>
              <div class="row"><span>Duration:</span><span>${data.duration ?? data.minutes ?? 0} min</span></div>
              ${rows ? `<div class="divider"></div>${rows}` : ""}
              <div class="divider"></div>
              <div class="row"><span>Play:</span><span>${data.playCost ?? data.timePrice ?? 0} EGP</span></div>
              <div class="row"><span>Orders:</span><span>${data.ordersTotal ?? 0} EGP</span></div>
              <div class="divider"></div>
              <div class="total">Total: ${data.total ?? data.totalPrice ?? 0} EGP</div>
            </div>
          </div>
          <script>
            window.onload = function () {
              window.print();
              window.onafterprint = function () { window.close(); };
            };
          </script>
        </body>
      </html>
    `);
    invoiceWindow.document.close();
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      {/* 🔥 CSS للطباعة */}
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }

            .print-area, .print-area * {
              visibility: visible;
            }

            .print-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }

            .no-print {
              display: none !important;
            }
          }
        `}
      </style>

      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-3">
        
        {/* 👇 دي الفاتورة اللي هتتطبع بس */}
        <div className="bg-white text-gray-800 p-6 rounded-xl w-[350px] max-w-full relative print-area shadow-2xl">
          
          <button onClick={onClose} className="absolute top-2 right-2 no-print">
            ✖
          </button>

          <h2 className="text-xl font-bold text-center text-blue-600">
            🎮 PS Cafe
          </h2>

          <p className="text-center text-sm text-gray-500">
            Invoice #{data.invoiceNumber}
          </p>

          <div className="border-t my-2"></div>

          <div className="flex justify-between">
            <span>Device:</span>
            <span>{data.device || data.deviceName || "—"}</span>
          </div>

          <div className="flex justify-between">
            <span>Duration:</span>
            <span>{data.duration ?? data.minutes ?? 0} min</span>
          </div>

          {(data.orders || []).length > 0 && (
            <>
              <div className="border-t my-2"></div>

              {(data.orders || []).map((o, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span>{o.itemName} x{o.quantity}</span>
                  <span>{o.total} EGP</span>
                </div>
              ))}
            </>
          )}

          <div className="border-t my-2"></div>

          <div className="flex justify-between font-medium">
            <span>Play:</span>
            <span>{data.playCost ?? data.timePrice ?? 0} EGP</span>
          </div>

          <div className="flex justify-between font-medium">
            <span>Orders:</span>
            <span>{data.ordersTotal ?? 0} EGP</span>
          </div>

          <div className="border-t my-2"></div>

          <h3 className="font-bold text-center text-lg text-green-600">
            Total: {data.total ?? data.totalPrice ?? 0} EGP
          </h3>

          {/* ❌ مش هتظهر في الطباعة */}
          <div className="flex gap-2 mt-3 no-print">
            <button
              onClick={downloadPDF}
              className="bg-blue-500 text-white w-full p-2 rounded"
            >
              📄 Save
            </button>

            <button
              onClick={printInvoice}
              className="bg-green-500 text-white w-full p-2 rounded"
            >
              🖨️ Print
            </button>
          </div>
        </div>
      </div>
    </>
    ,
    document.body
  );
}