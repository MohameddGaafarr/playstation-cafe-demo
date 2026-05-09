/** @type {import('../context/demoTypes').DemoLog[]} */
export const seedActivity = [
  {
    _id: "demo-log-001",
    action: "start_session",
    createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    user: { _id: "demo-user-002", username: "sara.cashier" },
    device: { _id: "demo-dev-001", name: "Arena PS5 — Bay 1" },
  },
  {
    _id: "demo-log-002",
    action: "pause_session",
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    user: { _id: "demo-user-003", username: "omar.ops" },
    device: { _id: "demo-dev-004", name: "Private Suite B (PS4)" },
  },
  {
    _id: "demo-log-003",
    action: "end_session",
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    user: { _id: "demo-user-002", username: "sara.cashier" },
    device: { _id: "demo-dev-003", name: "Private Suite A" },
  },
  {
    _id: "demo-log-004",
    action: "pricing_update",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    user: { _id: "demo-user-004", username: "layla.manager" },
    device: null,
  },
];
