/**
 * JSDoc shapes for the portfolio demo (no runtime dependency).
 * @typedef {{ _id: string, name: string, type: 'PS4'|'PS5', category: 'hall'|'room'|'vip_room', status?: string }} DemoDevice
 * @typedef {{ _id: string, username: string, role: 'admin'|'cashier', passwordPlain?: string }} DemoUser
 * @typedef {{ _id: string, type: string, category: string, pricePerHour: number }} DemoPricingRow
 * @typedef {{ _id: string, invoiceNumber?: number, sessionId: string, deviceName: string, amount: number, method: string, recordedAt: string }} DemoPayment
 * @typedef {{ _id: string, action: string, createdAt: string, user: { _id?: string, username?: string }|null, device: { _id?: string, name?: string }|null }} DemoLog
 * @typedef {{ _id: string, sessionId: string, itemName: string, price: number, quantity: number, total: number, createdAt?: string }} DemoOrder
 * @typedef {{ _id: string, device: { _id: string, name: string, type: string, category: string }, startedBy?: string, type: 'open'|'timed', startTime: string, endTime: string|null, duration: number|null, totalPrice: number, status: 'active'|'paused'|'finished', pausedAt: string|null, totalPausedDuration: number }} DemoSession
 */

export {};
