/** @type {import('../context/demoTypes').DemoPayment[]} */
export const seedPayments = [
  {
    _id: "demo-pay-001",
    invoiceNumber: 88012,
    sessionId: "demo-sess-finished-01",
    deviceName: "Arena PS5 — Bay 3",
    amount: 195,
    method: "cash",
    recordedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  },
  {
    _id: "demo-pay-002",
    invoiceNumber: 88011,
    sessionId: "demo-sess-finished-02",
    deviceName: "VIP Lounge — Gold",
    amount: 340,
    method: "card",
    recordedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
  {
    _id: "demo-pay-003",
    invoiceNumber: 88010,
    sessionId: "demo-sess-finished-03",
    deviceName: "Private Suite A",
    amount: 128,
    method: "cash",
    recordedAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
  },
];
