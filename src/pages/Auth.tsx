import { FormEvent, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, ShieldCheck, Store, User } from "lucide-react";
import Logo from "../components/Logo";
import { Button, Field, Toast } from "../components/ui";
import { initialsOf, useAppSession, useToast } from "../manavData";

type AuthMode = "login" | "register" | "forgot";

const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export default function Auth() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { loginUser, addAuditLog } = useAppSession();
  const { toast, show } = useToast();

  const [mode, setMode] = useState<AuthMode>(pathname === "/register" ? "register" : "login");
  const [showPw, setShowPw] = useState(false);

  // Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);

  // Register state
  const [fullName, setFullName] = useState("");
  const [bizName, setBizName] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("Retail Shop");
  const [confirmPw, setConfirmPw] = useState("");

  // Errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resetSent, setResetSent] = useState(false);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setEmail("");
    setPassword("");
    setConfirmPw("");
    setFullName("");
    setBizName("");
    setCity("");
    setErrors({});
    setResetSent(false);
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!isValidEmail(email)) errs.email = "Enter a valid email address.";
    if (password.length < 6) errs.password = "Password must be at least 6 characters.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const name = email.toLowerCase().includes("aman") ? "Aman Verma" : "Manav Chotai";
    const role = email.toLowerCase().includes("aman") ? "Store Manager" : "Platform Admin";
    loginUser({ name, email: email.trim(), role, initials: initialsOf(name) });
    addAuditLog("Signed in to VyaparFlow", remember ? "Remembered session" : "Temporary session", "Info");
    show(`Signed in as ${role}!`);
    setTimeout(() => navigate("/"), 400);
  };

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (fullName.trim().length < 2) errs.fullName = "Enter your full name.";
    if (bizName.trim().length < 2) errs.bizName = "Enter your business name.";
    if (!isValidEmail(email)) errs.email = "Enter a valid email address.";
    if (password.length < 8) errs.password = "Use at least 8 characters.";
    if (confirmPw !== password) errs.confirmPw = "Passwords do not match.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    loginUser({
      name: fullName.trim(),
      email: email.trim(),
      role: "Owner",
      initials: initialsOf(fullName),
    });
    addAuditLog("Registered new owner account", `${bizName.trim()} (${category}, ${city.trim() || "India"})`, "Success");
    show("Business account created!");
    setTimeout(() => navigate("/"), 450);
  };

  const handleForgot = (e: FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setErrors({ email: "Enter the email linked to your account." });
      return;
    }
    setErrors({});
    setResetSent(true);
    show("Password reset link sent to your email.");
  };

  const quickDemo = (role: "admin" | "owner" | "manager" | "cashier" | "inventory" | "accountant") => {
    const map = {
      admin: { name: "Manav Chotai", email: "manav@vyaparflow.in", role: "Platform Admin", initials: "MC" },
      owner: { name: "Manav Chotai", email: "owner@mybusiness.in", role: "Owner", initials: "MC" },
      manager: { name: "Aman Verma", email: "aman@vyaparflow.in", role: "Store Manager", initials: "AV" },
      cashier: { name: "Priya Shah", email: "priya.shah@business.in", role: "Cashier", initials: "PS" },
      inventory: { name: "Ravi Patel", email: "ravi.patel@business.in", role: "Inventory Clerk", initials: "RP" },
      accountant: { name: "Neha Joshi", email: "neha.joshi@business.in", role: "Accountant", initials: "NJ" },
    };
    const user = map[role];
    loginUser(user);
    addAuditLog("Quick demo sign-in", user.role, "Info");
    show(`Signed in as ${user.role}.`);
    navigate("/");
  };

  return (
    <div className="auth-shell">
      <section className="auth-brand">
        <div>
          <Logo />
          <div style={{ marginTop: 40 }}>
            <h1>Unified operations for growing businesses.</h1>
            <p style={{ color: "#cfe9e2", lineHeight: 1.6, maxWidth: 460 }}>
              Manage inventory, purchases, GST billing, staff accounts, and multiple business workspaces from one clean workspace.
            </p>
            <div className="auth-points">
              <div className="auth-point"><CheckCircle2 size={18} color="#10B981" /><span>Tenant-isolated business workspaces with role-based access</span></div>
              <div className="auth-point"><ShieldCheck size={18} color="#10B981" /><span>Secure session flows &amp; backend-ready API structure</span></div>
              <div className="auth-point"><Store size={18} color="#10B981" /><span>Built for retail shops, wholesalers &amp; small manufacturers</span></div>
            </div>
          </div>
        </div>
        <div style={{ fontSize: 12, color: "#9dc9bd", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
          <span>VyaparFlow · Modern POS</span>
          <span>Authorized access required</span>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="tabs" style={{ marginBottom: 20 }}>
            <button type="button" className={`tab${mode === "login" ? " active" : ""}`} onClick={() => switchMode("login")}>
              <Lock size={15} /> Sign In
            </button>
            <button type="button" className={`tab${mode === "register" ? " active" : ""}`} onClick={() => switchMode("register")}>
              <User size={15} /> Register
            </button>
          </div>

          {mode === "login" && (
            <form onSubmit={handleLogin} noValidate style={{ display: "grid", gap: 14 }}>
              <div>
                <h2 style={{ fontSize: 20, marginBottom: 4 }}>Welcome back</h2>
                <p className="muted" style={{ fontSize: 13 }}>Sign in to manage your shop operations.</p>
              </div>
              <Field label="Email address" error={errors.email}>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@business.in" autoComplete="email" />
              </Field>
              <Field label="Password" error={errors.password}>
                <div className="pw-wrap">
                  <input type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" autoComplete="current-password" />
                  <button type="button" className="pw-eye" aria-label={showPw ? "Hide password" : "Show password"} onClick={() => setShowPw(!showPw)}>
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </Field>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
                <label style={{ display: "inline-flex", alignItems: "center", gap: 6, cursor: "pointer" }}>
                  <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} style={{ accentColor: "var(--emerald)" }} />
                  Remember me
                </label>
                <button type="button" style={{ background: "none", border: 0, color: "var(--teal)", fontWeight: 600, cursor: "pointer" }} onClick={() => switchMode("forgot")}>
                  Forgot password?
                </button>
              </div>
              <Button type="submit" style={{ width: "100%", marginRight: 0, padding: "10px 14px" }}>
                Sign in <ArrowRight size={16} />
              </Button>
              <div className="demo-box">
                <strong style={{ color: "var(--teal)" }}>Quick Demo Access (Test Role Visibility)</strong>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <Button variant="ghost" size="sm" onClick={() => quickDemo("admin")}>Platform Admin</Button>
                  <Button variant="ghost" size="sm" onClick={() => quickDemo("owner")}>Owner</Button>
                  <Button variant="ghost" size="sm" onClick={() => quickDemo("manager")}>Manager</Button>
                  <Button variant="ghost" size="sm" onClick={() => quickDemo("cashier")}>Cashier</Button>
                  <Button variant="ghost" size="sm" onClick={() => quickDemo("inventory")}>Inventory</Button>
                  <Button variant="ghost" size="sm" onClick={() => quickDemo("accountant")}>Accountant</Button>
                </div>
              </div>
            </form>
          )}

          {mode === "register" && (
            <form onSubmit={handleRegister} noValidate style={{ display: "grid", gap: 12 }}>
              <div>
                <h2 style={{ fontSize: 20, marginBottom: 4 }}>Create business account</h2>
                <p className="muted" style={{ fontSize: 13 }}>Set up your owner profile and shop details.</p>
              </div>
              <Field label="Full name" error={errors.fullName}>
                <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="e.g. Manav Chotai" />
              </Field>
              <Field label="Business name" error={errors.bizName}>
                <input type="text" value={bizName} onChange={e => setBizName(e.target.value)} placeholder="e.g. Patel General Enterprises" />
              </Field>
              <div className="form-grid" style={{ gap: 10 }}>
                <Field label="Business type">
                  <select value={category} onChange={e => setCategory(e.target.value)}>
                    <option>Retail Shop</option>
                    <option>Wholesaler</option>
                    <option>Distributor</option>
                    <option>Small Manufacturer</option>
                  </select>
                </Field>
                <Field label="City">
                  <input type="text" value={city} onChange={e => setCity(e.target.value)} placeholder="Rajkot, Gujarat" />
                </Field>
              </div>
              <Field label="Email address" error={errors.email}>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="owner@business.in" />
              </Field>
              <div className="form-grid" style={{ gap: 10 }}>
                <Field label="Password" error={errors.password}>
                  <input type={showPw ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 8 chars" />
                </Field>
                <Field label="Confirm password" error={errors.confirmPw}>
                  <input type={showPw ? "text" : "password"} value={confirmPw} onChange={e => setConfirmPw(e.target.value)} placeholder="Re-enter" />
                </Field>
              </div>
              <Button type="submit" style={{ width: "100%", marginRight: 0, padding: "10px 14px", marginTop: 4 }}>
                Create account <ArrowRight size={16} />
              </Button>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={handleForgot} noValidate style={{ display: "grid", gap: 14 }}>
              <div>
                <h2 style={{ fontSize: 20, marginBottom: 4 }}>Reset your password</h2>
                <p className="muted" style={{ fontSize: 13 }}>We will send a password reset link to your email.</p>
              </div>
              {resetSent ? (
                <div className="alert ok" style={{ gap: 6 }}>
                  <Mail size={18} />
                  <strong>Reset link sent (demo)</strong>
                  <span style={{ fontSize: 13 }}>Check {email} for instructions to set a new password.</span>
                </div>
              ) : (
                <Field label="Registered email" error={errors.email}>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@business.in" />
                </Field>
              )}
              {!resetSent && <Button type="submit" style={{ width: "100%", marginRight: 0 }}>Send reset link</Button>}
              <Button variant="ghost" style={{ width: "100%", marginRight: 0 }} onClick={() => switchMode("login")}>
                Back to sign in
              </Button>
            </form>
          )}
        </div>
      </section>
      <Toast message={toast?.message ?? null} tone={toast?.tone} />
    </div>
  );
}
