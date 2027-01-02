import { createContext, createElement, ReactNode, useCallback, useContext, useEffect, useState } from "react";

// Types
export type Workspace = {
  id: string;
  name: string;
  category: string;
  city: string;
  gstin: string;
  role: string;
  plan: "Starter" | "Growth" | "Enterprise";
  staffCount: number;
  monthlySales: number;
  status: "Active" | "Trial" | "Suspended";
  lastActive: string;
};

export type PermissionKey =
  | "dashboard"
  | "inventory"
  | "purchases"
  | "sales"
  | "billing"
  | "payments"
  | "reports"
  | "users"
  | "settings";

export const PERMISSION_LABELS: { key: PermissionKey; label: string }[] = [
  { key: "dashboard", label: "Dashboard" },
  { key: "inventory", label: "Inventory" },
  { key: "purchases", label: "Purchases" },
  { key: "sales", label: "Sales & Orders" },
  { key: "billing", label: "Billing & Invoices" },
  { key: "payments", label: "Payments" },
  { key: "reports", label: "Reports" },
  { key: "users", label: "Users & Roles" },
  { key: "settings", label: "Business Settings" },
];

export type RoleDef = {
  id: string;
  name: string;
  description: string;
  system?: boolean;
  permissions: Record<PermissionKey, boolean>;
};

export type AppUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  workspace: string;
  status: "Active" | "Invited" | "Suspended";
  lastLogin: string;
};

export type StaffMember = {
  id: string;
  empId: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  department: "Sales" | "Inventory" | "Accounts" | "Admin";
  shift: "Morning" | "Evening" | "Full Day";
  status: "Active" | "On Leave" | "Inactive";
  joined: string;
};

export type BusinessSettingsData = {
  businessName: string;
  legalName: string;
  category: string;
  gstin: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  invoicePrefix: string;
  nextInvoiceNo: number;
  defaultGst: number;
  terms: string;
  currency: "INR" | "USD";
  financialYear: "April – March" | "January – December";
  lowStockThreshold: number;
  autoBackup: boolean;
  emailAlerts: boolean;
  gstEnabled: boolean;
};

export type AuditLog = {
  id: string;
  time: string;
  actor: string;
  action: string;
  target: string;
  level: "Info" | "Success" | "Warning" | "Critical";
};

export type SessionUser = {
  name: string;
  email: string;
  role: string;
  initials: string;
};

// Initial sample data
export const INITIAL_WORKSPACES: Workspace[] = [
  {
    id: "ws-1",
    name: "Patel General Enterprises",
    category: "Retail Shop",
    city: "Rajkot, Gujarat",
    gstin: "24AABCP1234F1Z5",
    role: "Owner",
    plan: "Growth",
    staffCount: 8,
    monthlySales: 482000,
    status: "Active",
    lastActive: "Just now",
  },
  {
    id: "ws-2",
    name: "Shree Ganesh Distributors",
    category: "Wholesaler",
    city: "Ahmedabad, Gujarat",
    gstin: "24AADCG9876K1Z2",
    role: "Platform Admin",
    plan: "Enterprise",
    staffCount: 22,
    monthlySales: 1840000,
    status: "Active",
    lastActive: "2 hours ago",
  },
  {
    id: "ws-3",
    name: "Saurashtra Mart & Traders",
    category: "Small Business",
    city: "Jamnagar, Gujarat",
    gstin: "24AAECS4321M1Z9",
    role: "Manager",
    plan: "Starter",
    staffCount: 4,
    monthlySales: 195000,
    status: "Trial",
    lastActive: "Yesterday",
  },
];

const allPerms = (val: boolean): Record<PermissionKey, boolean> => ({
  dashboard: val,
  inventory: val,
  purchases: val,
  sales: val,
  billing: val,
  payments: val,
  reports: val,
  users: val,
  settings: val,
});

export const INITIAL_ROLES: RoleDef[] = [
  {
    id: "r-owner",
    name: "Owner",
    description: "Full access to all business modules, settings, and user accounts.",
    system: true,
    permissions: allPerms(true),
  },
  {
    id: "r-manager",
    name: "Manager",
    description: "Manages daily operations, reports, inventory, and sales teams.",
    system: true,
    permissions: { ...allPerms(true), settings: false },
  },
  {
    id: "r-cashier",
    name: "Cashier",
    description: "Creates sales bills, invoices, and records customer payments.",
    system: true,
    permissions: { ...allPerms(false), dashboard: true, sales: true, billing: true, payments: true },
  },
  {
    id: "r-inventory",
    name: "Inventory Clerk",
    description: "Handles stock updates, purchase entries, and supplier records.",
    system: true,
    permissions: { ...allPerms(false), dashboard: true, inventory: true, purchases: true },
  },
  {
    id: "r-accountant",
    name: "Accountant",
    description: "Reviews payments, GST invoices, expenses, and financial reports.",
    system: false,
    permissions: { ...allPerms(false), dashboard: true, billing: true, payments: true, reports: true },
  },
];

export const INITIAL_USERS: AppUser[] = [
  { id: "u-1", name: "Manav Chotai", email: "manav@vyaparflow.in", phone: "+91 98250 11223", role: "Owner", workspace: "Patel General Enterprises", status: "Active", lastLogin: "Today, 10:15" },
  { id: "u-2", name: "Aman Verma", email: "aman@vyaparflow.in", phone: "+91 98250 44556", role: "Manager", workspace: "Patel General Enterprises", status: "Active", lastLogin: "Today, 09:42" },
  { id: "u-3", name: "Priya Shah", email: "priya.shah@business.in", phone: "+91 98981 22334", role: "Cashier", workspace: "Patel General Enterprises", status: "Active", lastLogin: "Today, 09:10" },
  { id: "u-4", name: "Ravi Patel", email: "ravi.patel@business.in", phone: "+91 97120 88990", role: "Inventory Clerk", workspace: "Patel General Enterprises", status: "Active", lastLogin: "Yesterday" },
  { id: "u-5", name: "Neha Joshi", email: "neha.joshi@business.in", phone: "+91 99090 55443", role: "Accountant", workspace: "Patel General Enterprises", status: "Invited", lastLogin: "Never" },
  { id: "u-6", name: "Karan Mehta", email: "karan.mehta@business.in", phone: "+91 96620 77881", role: "Cashier", workspace: "Patel General Enterprises", status: "Suspended", lastLogin: "12 days ago" },
];

export const INITIAL_STAFF: StaffMember[] = [
  { id: "s-1", empId: "VF-101", name: "Aman Verma", email: "aman@vyaparflow.in", phone: "+91 98250 44556", role: "Store Manager", department: "Admin", shift: "Full Day", status: "Active", joined: "2024-06-15" },
  { id: "s-2", empId: "VF-102", name: "Priya Shah", email: "priya.shah@patel.in", phone: "+91 98981 22334", role: "Billing Cashier", department: "Sales", shift: "Morning", status: "Active", joined: "2024-08-01" },
  { id: "s-3", empId: "VF-103", name: "Ravi Patel", email: "ravi.patel@patel.in", phone: "+91 97120 88990", role: "Stock Supervisor", department: "Inventory", shift: "Full Day", status: "Active", joined: "2024-09-10" },
  { id: "s-4", empId: "VF-104", name: "Meet Joshi", email: "meet.joshi@patel.in", phone: "+91 98791 33445", role: "Sales Executive", department: "Sales", shift: "Evening", status: "On Leave", joined: "2025-01-20" },
  { id: "s-5", empId: "VF-105", name: "Neha Joshi", email: "neha.joshi@patel.in", phone: "+91 99090 55443", role: "Accounts Officer", department: "Accounts", shift: "Morning", status: "Active", joined: "2025-03-04" },
  { id: "s-6", empId: "VF-106", name: "Karan Mehta", email: "karan.mehta@patel.in", phone: "+91 96620 77881", role: "Counter Assistant", department: "Sales", shift: "Evening", status: "Inactive", joined: "2024-11-12" },
];

export const INITIAL_SETTINGS: BusinessSettingsData = {
  businessName: "Patel General Enterprises",
  legalName: "Patel General Enterprises Pvt. Ltd.",
  category: "Retail Shop",
  gstin: "24AABCP1234F1Z5",
  phone: "+91 98250 11223",
  email: "billing@mybusiness.in",
  address: "Shop 14, Gundawadi Main Road",
  city: "Rajkot",
  state: "Gujarat",
  pincode: "360002",
  invoicePrefix: "VF-INV-",
  nextInvoiceNo: 1048,
  defaultGst: 18,
  terms: "Goods once sold will be exchanged within 7 days with original invoice. Subject to Rajkot jurisdiction.",
  currency: "INR",
  financialYear: "April – March",
  lowStockThreshold: 10,
  autoBackup: true,
  emailAlerts: true,
  gstEnabled: true,
};

export const INITIAL_LOGS: AuditLog[] = [
  { id: "l-1", time: "2027-01-01 19:42", actor: "Manav Chotai", action: "Updated role permissions", target: "Manager role", level: "Info" },
  { id: "l-2", time: "2027-01-01 18:15", actor: "System", action: "New workspace registration", target: "Kutch Trade Supplies", level: "Success" },
  { id: "l-3", time: "2027-01-01 16:08", actor: "Aman Verma", action: "Suspended user account", target: "Karan Mehta", level: "Warning" },
  { id: "l-4", time: "2026-12-31 22:30", actor: "Platform Admin", action: "Tenant suspended (overdue)", target: "Surat Retail Hub", level: "Critical" },
  { id: "l-5", time: "2026-12-31 14:11", actor: "Manav Chotai", action: "Updated GST settings", target: "Patel General Enterprises", level: "Success" },
];

// Session & Workspace Context
export const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(p => p[0]?.toUpperCase() || "")
    .join("") || "VF";

export const ROLE_NAV_ACCESS: Record<string, string[]> = {
  "Platform Admin": ["dashboard", "sales", "billing", "payments", "transactions", "products", "categories", "inventory", "stock-adjustments", "purchases", "suppliers", "customers", "reports", "business", "settings", "users", "staff"],
  Owner: ["dashboard", "sales", "billing", "payments", "transactions", "products", "categories", "inventory", "stock-adjustments", "purchases", "suppliers", "customers", "reports", "business", "settings", "users", "staff"],
  Manager: ["dashboard", "sales", "billing", "payments", "transactions", "products", "categories", "inventory", "stock-adjustments", "purchases", "suppliers", "customers", "reports", "business", "users", "staff"],
  "Store Manager": ["dashboard", "sales", "billing", "payments", "transactions", "products", "categories", "inventory", "stock-adjustments", "purchases", "suppliers", "customers", "reports", "business", "users", "staff"],
  Cashier: ["dashboard", "sales", "billing", "payments", "transactions", "customers"],
  "Inventory Clerk": ["dashboard", "products", "categories", "inventory", "stock-adjustments", "purchases", "suppliers"],
  Accountant: ["dashboard", "billing", "payments", "transactions", "reports", "business"],
};

export function canAccessRoute(role: string, routeKey: string, isAuthenticated: boolean): boolean {
  if (!isAuthenticated) {
    // Public preview hides restricted platform administration
    return routeKey !== "admin";
  }
  const allowed = ROLE_NAV_ACCESS[role] || ROLE_NAV_ACCESS.Cashier;
  return allowed.includes(routeKey);
}

export type UnifiedMember = {
  id: string;
  empId: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  department: "Sales" | "Inventory" | "Accounts" | "Admin";
  shift: "Morning" | "Evening" | "Full Day";
  status: "Active" | "On Leave" | "Pending" | "Invited" | "Suspended";
  joined: string;
};

export const INITIAL_MEMBERS: UnifiedMember[] = [
  {
    id: "m-owner",
    empId: "VF-100",
    name: "Manav Chotai",
    email: "manav@vyaparflow.in",
    phone: "+91 98250 11223",
    role: "Owner",
    department: "Admin",
    shift: "Full Day",
    status: "Active",
    joined: "2024-01-10",
  },
  ...INITIAL_STAFF.map(s => {
    const roleMap: Record<string, string> = {
      "Store Manager": "Manager",
      "Billing Cashier": "Cashier",
      "Stock Supervisor": "Inventory Clerk",
      "Sales Executive": "Cashier",
      "Accounts Officer": "Accountant",
      "Counter Assistant": "Cashier",
    };
    const statusMap: Record<string, UnifiedMember["status"]> = {
      Active: "Active",
      "On Leave": "On Leave",
      Inactive: "Suspended",
    };
    return {
      id: s.id,
      empId: s.empId,
      name: s.name,
      email: s.email,
      phone: s.phone,
      role: roleMap[s.role] || "Cashier",
      department: s.department,
      shift: s.shift,
      status: statusMap[s.status] || "Active",
      joined: s.joined,
    };
  }),
];

type AppContextValue = {
  isAuthenticated: boolean;
  sessionUser: SessionUser;
  setSessionUser: (u: SessionUser) => void;
  loginUser: (u: SessionUser) => void;
  logout: () => void;
  members: UnifiedMember[];
  setMembers: (updater: UnifiedMember[] | ((prev: UnifiedMember[]) => UnifiedMember[])) => void;
  submitSignupRequest: (name: string, email: string) => { ok: boolean; error?: string };
  workspaces: Workspace[];
  activeWorkspace: Workspace;
  switchWorkspace: (id: string) => void;
  addWorkspace: (w: Omit<Workspace, "id" | "lastActive" | "staffCount" | "monthlySales">) => Workspace;
  auditLogs: AuditLog[];
  addAuditLog: (action: string, target: string, level?: AuditLog["level"]) => void;
};

const AppSessionContext = createContext<AppContextValue | null>(null);

const readLS = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

export function AppSessionProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => readLS("vf_is_auth", false));
  const [sessionUser, setSessionUser] = useState<SessionUser>(() =>
    readLS("vf_session_user", {
      name: "Manav Chotai",
      email: "manav@vyaparflow.in",
      role: "Platform Admin",
      initials: "MC",
    })
  );
  const [members, setMembersState] = useState<UnifiedMember[]>(() => readLS("vf_members", INITIAL_MEMBERS));
  const [workspaces, setWorkspaces] = useState<Workspace[]>(() => readLS("vf_workspaces", INITIAL_WORKSPACES));
  const [activeId, setActiveId] = useState<string>(() => readLS("vf_active_ws", INITIAL_WORKSPACES[0].id));
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => readLS("vf_audit_logs", INITIAL_LOGS));

  useEffect(() => { localStorage.setItem("vf_is_auth", JSON.stringify(isAuthenticated)); }, [isAuthenticated]);
  useEffect(() => { localStorage.setItem("vf_session_user", JSON.stringify(sessionUser)); }, [sessionUser]);
  useEffect(() => { localStorage.setItem("vf_members", JSON.stringify(members)); }, [members]);
  useEffect(() => { localStorage.setItem("vf_workspaces", JSON.stringify(workspaces)); }, [workspaces]);
  useEffect(() => { localStorage.setItem("vf_active_ws", JSON.stringify(activeId)); }, [activeId]);
  useEffect(() => { localStorage.setItem("vf_audit_logs", JSON.stringify(auditLogs)); }, [auditLogs]);

  const activeWorkspace = workspaces.find(w => w.id === activeId) || workspaces[0];

  const addAuditLog = useCallback((action: string, target: string, level: AuditLog["level"] = "Info") => {
    const now = new Date();
    const time = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    setAuditLogs(prev => [{ id: "l-" + Date.now(), time, actor: sessionUser.name, action, target, level }, ...prev].slice(0, 50));
  }, [sessionUser.name]);

  const loginUser = useCallback((u: SessionUser) => {
    setSessionUser(u);
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    addAuditLog("Signed out", sessionUser.name, "Info");
  }, [addAuditLog, sessionUser.name]);

  const switchWorkspace = useCallback((id: string) => {
    setActiveId(id);
    const found = workspaces.find(w => w.id === id);
    if (found) addAuditLog("Switched active workspace", found.name, "Info");
  }, [workspaces, addAuditLog]);

  const addWorkspace = useCallback((data: Omit<Workspace, "id" | "lastActive" | "staffCount" | "monthlySales">) => {
    const created: Workspace = {
      ...data,
      id: "ws-" + Date.now(),
      staffCount: 1,
      monthlySales: 0,
      lastActive: "Just now",
    };
    setWorkspaces(prev => [created, ...prev]);
    setActiveId(created.id);
    addAuditLog("Created business workspace", created.name, "Success");
    return created;
  }, [addAuditLog]);

  const setMembers = useCallback((updater: UnifiedMember[] | ((prev: UnifiedMember[]) => UnifiedMember[])) => {
    setMembersState(updater);
  }, []);

  const submitSignupRequest = useCallback((name: string, email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const existing = members.find(m => m.email.toLowerCase() === cleanEmail);
    if (existing) {
      if (existing.status === "Pending") {
        return { ok: false, error: "A signup request for this email is already pending Owner approval." };
      }
      return { ok: false, error: "An account with this email already exists. Please sign in instead." };
    }
    const created: UnifiedMember = {
      id: "m-" + Date.now(),
      empId: `VF-${100 + members.length}`,
      name: name.trim(),
      email: email.trim(),
      phone: "-",
      role: "Cashier",
      department: "Sales",
      shift: "Morning",
      status: "Pending",
      joined: new Date().toISOString().slice(0, 10),
    };
    setMembersState(prev => [created, ...prev]);
    setAuditLogs(prev => [
      {
        id: "l-" + Date.now(),
        time: new Date().toISOString().slice(0, 16).replace("T", " "),
        actor: name.trim(),
        action: "Submitted signup request (awaiting Owner approval)",
        target: email.trim(),
        level: "Warning" as const,
      },
      ...prev,
    ].slice(0, 50));
    return { ok: true };
  }, [members]);

  return createElement(
    AppSessionContext.Provider,
    { value: { isAuthenticated, sessionUser, setSessionUser, loginUser, logout, members, setMembers, submitSignupRequest, workspaces, activeWorkspace, switchWorkspace, addWorkspace, auditLogs, addAuditLog } },
    children
  );
}

export function useAppSession() {
  const ctx = useContext(AppSessionContext);
  if (!ctx) throw new Error("useAppSession must be used inside AppSessionProvider");
  return ctx;
}

export function useToast() {
  const [toast, setToast] = useState<{ message: string; tone: "ok" | "error" } | null>(null);
  const show = useCallback((message: string, tone: "ok" | "error" = "ok") => {
    setToast({ message, tone });
    window.setTimeout(() => setToast(prev => (prev?.message === message ? null : prev)), 2800);
  }, []);
  return { toast, show };
}

// General-purpose product profit data for Dashboard & Reports charts
export type ProductProfitEntry = {
  product: string;
  units: number;
  revenue: number;
  cost: number;
  profit: number;
  color: string;
};

export const PROFIT_PRODUCTS = [
  "Daily Essentials Pack",
  "Standard Retail Box",
  "Premium Combo Kit",
  "Utility Value Pack",
] as const;

export const DAILY_PRODUCT_PROFITS: Record<string, ProductProfitEntry[]> = {
  Mon: [
    { product: "Daily Essentials Pack", units: 42, revenue: 8400, cost: 4100, profit: 4300, color: "#10B981" },
    { product: "Standard Retail Box", units: 28, revenue: 7000, cost: 3200, profit: 3800, color: "#064E49" },
    { product: "Premium Combo Kit", units: 12, revenue: 9600, cost: 4300, profit: 5300, color: "#4285C5" },
    { product: "Utility Value Pack", units: 18, revenue: 7000, cost: 3400, profit: 3600, color: "#E8A317" },
  ],
  Tue: [
    { product: "Daily Essentials Pack", units: 36, revenue: 7200, cost: 3900, profit: 3300, color: "#10B981" },
    { product: "Standard Retail Box", units: 24, revenue: 6000, cost: 3100, profit: 2900, color: "#064E49" },
    { product: "Premium Combo Kit", units: 10, revenue: 8000, cost: 4200, profit: 3800, color: "#4285C5" },
    { product: "Utility Value Pack", units: 19, revenue: 7300, cost: 4500, profit: 2800, color: "#E8A317" },
  ],
  Wed: [
    { product: "Daily Essentials Pack", units: 58, revenue: 11600, cost: 3500, profit: 8100, color: "#10B981" },
    { product: "Standard Retail Box", units: 40, revenue: 10000, cost: 3400, profit: 6600, color: "#064E49" },
    { product: "Premium Combo Kit", units: 17, revenue: 13600, cost: 4100, profit: 9500, color: "#4285C5" },
    { product: "Utility Value Pack", units: 26, revenue: 9800, cost: 3100, profit: 6700, color: "#E8A317" },
  ],
  Thu: [
    { product: "Daily Essentials Pack", units: 46, revenue: 9200, cost: 4200, profit: 5000, color: "#10B981" },
    { product: "Standard Retail Box", units: 32, revenue: 8000, cost: 3900, profit: 4100, color: "#064E49" },
    { product: "Premium Combo Kit", units: 14, revenue: 11200, cost: 4600, profit: 6600, color: "#4285C5" },
    { product: "Utility Value Pack", units: 24, revenue: 9600, cost: 4100, profit: 5500, color: "#E8A317" },
  ],
  Fri: [
    { product: "Daily Essentials Pack", units: 64, revenue: 12800, cost: 3400, profit: 9400, color: "#10B981" },
    { product: "Standard Retail Box", units: 44, revenue: 11000, cost: 3200, profit: 7800, color: "#064E49" },
    { product: "Premium Combo Kit", units: 18, revenue: 14400, cost: 3500, profit: 10900, color: "#4285C5" },
    { product: "Utility Value Pack", units: 25, revenue: 9800, cost: 2400, profit: 7400, color: "#E8A317" },
  ],
  Sat: [
    { product: "Daily Essentials Pack", units: 76, revenue: 15200, cost: 6100, profit: 9100, color: "#10B981" },
    { product: "Standard Retail Box", units: 52, revenue: 13000, cost: 5200, profit: 7800, color: "#064E49" },
    { product: "Premium Combo Kit", units: 23, revenue: 18400, cost: 6900, profit: 11500, color: "#4285C5" },
    { product: "Utility Value Pack", units: 34, revenue: 13400, cost: 5000, profit: 8400, color: "#E8A317" },
  ],
  Sun: [
    { product: "Daily Essentials Pack", units: 66, revenue: 13200, cost: 5700, profit: 7500, color: "#10B981" },
    { product: "Standard Retail Box", units: 48, revenue: 12000, cost: 5400, profit: 6600, color: "#064E49" },
    { product: "Premium Combo Kit", units: 20, revenue: 16000, cost: 7200, profit: 8800, color: "#4285C5" },
    { product: "Utility Value Pack", units: 28, revenue: 10800, cost: 4600, profit: 6200, color: "#E8A317" },
  ],
};

// Multi-month report helpers (profit-only) for Daily, Weekly, Monthly & Custom reports
export const REPORT_MONTHS = [
  { key: "2026-10", label: "October 2026", factor: 0.92 },
  { key: "2026-11", label: "November 2026", factor: 1.08 },
  { key: "2026-12", label: "December 2026", factor: 1.18 },
  { key: "2027-01", label: "January 2027", factor: 1.0 },
] as const;

export type ReportDay = {
  dayIndex: number; // actual calendar day 1..31
  weekday: string; // e.g. "Sun", "Mon"
  fullWeekday: string; // e.g. "Sunday", "Monday"
  fullDate: string; // e.g. "02-01-2027"
  label: string; // e.g. "Fri 1", "Sat 2"
  profit: number;
  items: ProductProfitEntry[];
};

export type ReportWeek = {
  weekNumber: number; // 1..6 (Sunday–Saturday calendar weeks)
  label: string; // e.g. "Week 1 (Fri 1 – Sat 2)"
  shortLabel: string; // "Week 1"
  profit: number;
  days: ReportDay[];
};

export type ReportMonth = {
  key: string;
  label: string;
  profit: number;
  weeks: ReportWeek[];
};

const SHORT_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const FULL_WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
const WEEK_MULTIPLIERS = [0.94, 1.02, 0.98, 1.09, 1.03, 0.96] as const;

export function getMonthReportData(monthKey: string): ReportMonth {
  const meta = REPORT_MONTHS.find(m => m.key === monthKey) || REPORT_MONTHS[REPORT_MONTHS.length - 1];
  const [year, month] = meta.key.split("-").map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();

  const weeks: ReportWeek[] = [];
  let currentDays: ReportDay[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const dow = new Date(year, month - 1, d).getDay(); // 0 = Sun .. 6 = Sat
    const weekday = SHORT_WEEKDAYS[dow];
    const fullWeekday = FULL_WEEKDAYS[dow];
    const weekIdx = weeks.length;
    const baseItems = DAILY_PRODUCT_PROFITS[weekday];
    const scale = meta.factor * WEEK_MULTIPLIERS[Math.min(weekIdx, WEEK_MULTIPLIERS.length - 1)];

    const items: ProductProfitEntry[] = baseItems.map(item => {
      const profit = Math.round((item.profit * scale) / 100) * 100;
      const units = Math.max(1, Math.round(item.units * scale));
      return { ...item, profit, units };
    });

    currentDays.push({
      dayIndex: d,
      weekday,
      fullWeekday,
      fullDate: `${String(d).padStart(2, "0")}-${String(month).padStart(2, "0")}-${year}`,
      label: `${weekday} ${d}`,
      profit: items.reduce((sum, i) => sum + i.profit, 0),
      items,
    });

    // Close the week every Saturday (dow === 6) or on the last day of the month
    if (dow === 6 || d === daysInMonth) {
      const wNum = weeks.length + 1;
      const first = currentDays[0];
      const last = currentDays[currentDays.length - 1];
      const rangeText = first.dayIndex === last.dayIndex ? `${first.label}` : `${first.label} - ${last.label}`;
      weeks.push({
        weekNumber: wNum,
        label: `Week ${wNum} (${rangeText})`,
        shortLabel: `Week ${wNum}`,
        profit: currentDays.reduce((sum, day) => sum + day.profit, 0),
        days: currentDays,
      });
      currentDays = [];
    }
  }

  return {
    key: meta.key,
    label: meta.label,
    profit: weeks.reduce((sum, w) => sum + w.profit, 0),
    weeks,
  };
}
