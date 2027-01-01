// Sample data. Replace with backend API calls.
export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
export const week = [
  { day: "Mon", sales: 32000, purchases: 12000, expenses: 3000 },
  { day: "Tue", sales: 28500, purchases: 13500, expenses: 2200 },
  { day: "Wed", sales: 45000, purchases: 10000, expenses: 4100 },
  { day: "Thu", sales: 38000, purchases: 14000, expenses: 2800 },
  { day: "Fri", sales: 48000, purchases: 9000, expenses: 3500 },
  { day: "Sat", sales: 60000, purchases: 18000, expenses: 5200 },
  { day: "Sun", sales: 52000, purchases: 21000, expenses: 1900 },
];
export const topProducts = [
  ["Modular switch", "124 units", 18600], ["LED bulb 9W", "84 units", 10080],
  ["Copper wire 90 m", "17 units", 28900], ["Ceiling fan", "9 units", 17100],
] as const;
export const transactions = [
  ["UPI", "Priya Shah", "14:22", 4250, "Paid"], ["Cash", "Ravi Patel", "14:05", 1875, "Paid"],
  ["Credit", "Meet Joshi", "13:48", 3520, "Pending"],
] as const;
export type Alert = { id: number; type: "Stock" | "Payment" | "Activity"; title: string; detail: string; tone: "danger" | "warn" | "ok"; read: boolean };
export const alerts: Alert[] = [
  { id: 1, type: "Stock", title: "Modular switch", detail: "Critical: 2 units left", tone: "danger", read: false },
  { id: 2, type: "Stock", title: "LED bulb 9W", detail: "Low: 5 units left", tone: "warn", read: false },
  { id: 3, type: "Payment", title: "Meet Joshi", detail: "₹3,520 payment pending", tone: "warn", read: false },
  { id: 4, type: "Activity", title: "Purchase recorded", detail: "50 switches added to stock", tone: "ok", read: true },
];
