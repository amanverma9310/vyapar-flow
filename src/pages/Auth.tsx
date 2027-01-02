import { FormEvent, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Lock, Mail, User } from "lucide-react";
import { Field, Toast } from "../components/ui";
import { initialsOf, useAppSession, useToast } from "../manavData";

type AuthMode = "login" | "register" | "forgot";

const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
      <rect width="64" height="64" rx="16" fill="#064E49" />
      <g transform="translate(8 8) scale(.75)" fill="none" stroke="#10B981" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 26l5-14h34l5 14z" />
        <path d="M14 30v22h36V30M26 52V40h12v12" />
      </g>
    </svg>
  );
}

const GoogleIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
    <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
  </svg>
);

export default function Auth() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { loginUser, members, submitSignupRequest, addAuditLog } = useAppSession();
  const { toast, show } = useToast();

  const [mode, setMode] = useState<AuthMode>(pathname === "/register" ? "register" : "login");

  // Inputs always start empty
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [fullName, setFullName] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [requestSent, setRequestSent] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [resetSent, setResetSent] = useState(false);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setEmail("");
    setPassword("");
    setConfirmPw("");
    setFullName("");
    setErrors({});
    setResetSent(false);
    setRequestSent(false);
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!isValidEmail(email)) errs.email = "Enter a valid email address.";
    if (password.length < 6) errs.password = "Password must be at least 6 characters.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const matched = members.find(m => m.email.toLowerCase() === email.trim().toLowerCase());
    if (matched) {
      if (matched.status === "Pending") {
        setErrors({ email: "Your account is awaiting Owner approval. Access is locked until approved." });
        return;
      }
      if (matched.status === "Suspended") {
        setErrors({ email: "Your account has been suspended or rejected by the Owner." });
        return;
      }
      loginUser({
        name: matched.name,
        email: matched.email,
        role: matched.role,
        initials: initialsOf(matched.name),
      });
      addAuditLog("Signed in to VyaparFlow", `${matched.role} (${matched.department})`, "Info");
      show(`Signed in as ${matched.role}!`);
      setTimeout(() => navigate("/"), 350);
      return;
    }

    setErrors({ email: "Account not found. Please sign up to request access from the Owner." });
  };

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (fullName.trim().length < 2) errs.fullName = "Enter your full name.";
    if (!isValidEmail(email)) errs.email = "Enter a valid email address.";
    if (password.length < 8) errs.password = "Use at least 8 characters.";
    if (confirmPw !== password) errs.confirmPw = "Passwords do not match.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const res = submitSignupRequest(fullName, email);
    if (!res.ok) {
      setErrors({ email: res.error || "Could not submit signup request." });
      return;
    }
    setRequestSent(true);
    show("Signup request sent to the Owner for approval!");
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

  const handleSocial = (provider: "Google") => {
    show(`${provider} sign-in will be connected with the backend API.`);
  };

  const quickDemo = (role: "owner" | "manager" | "cashier" | "inventory" | "accountant") => {
    const map = {
      owner: { name: "Manav Chotai", email: "owner@mybusiness.in", role: "Owner", initials: "MC" },
      manager: { name: "Aman Verma", email: "aman@vyaparflow.in", role: "Store Manager", initials: "AV" },
      cashier: { name: "Priya Shah", email: "priya.shah@business.in", role: "Cashier", initials: "PS" },
      inventory: { name: "Ravi Patel", email: "ravi.patel@business.in", role: "Inventory Clerk", initials: "RP" },
      accountant: { name: "Neha Joshi", email: "neha.joshi@business.in", role: "Accountant", initials: "NJ" },
    };
    const user = map[role];
    loginUser(user);
    addAuditLog("Quick demo sign-in", user.role, "Info");
    navigate("/");
  };

  return (
    <div className="split-auth">
      {/* Left Full-Bleed Artwork Panel */}
      <aside className="split-auth-right" aria-hidden="true">
        <div className="split-auth-art" />
        <div className="split-auth-overlay">
          <span className="split-auth-copy">©2027</span>
          <div className="split-auth-hero">
            <span>{mode === "register" ? "JOIN" : "WELCOME"}</span>
            <span>{mode === "register" ? "VYAPAR" : "TO"}</span>
            <span>{mode === "register" ? "FLOW" : "LOGIN"}</span>
          </div>
        </div>
      </aside>

      {/* Right White Panel */}
      <section className="split-auth-left">
        <header className="split-auth-brand">
          <BrandMark size={30} />
          <span>VyaparFlow</span>
        </header>

        <div className="split-auth-card-wrap">
          <div className="split-auth-card">
            <div className="split-auth-head">
              <BrandMark size={40} />
              <h1>
                {mode === "login"
                  ? "Welcome Back!"
                  : mode === "register"
                  ? "Create Account"
                  : "Reset Password"}
              </h1>
              <p>
                {mode === "login"
                  ? "Sign in to your account"
                  : mode === "register"
                  ? "Set up your shop account to get started"
                  : "Enter your registered email to receive a reset link"}
              </p>
            </div>

            {mode === "login" && (
              <form onSubmit={handleLogin} noValidate className="split-auth-form">
                <Field label="Email Address" error={errors.email}>
                  <div className="icon-input">
                    <Mail size={16} />
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="Email"
                      autoComplete="email"
                    />
                  </div>
                </Field>

                <Field label="Password" error={errors.password}>
                  <div className="icon-input">
                    <Lock size={16} />
                    <input
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Password"
                      autoComplete="current-password"
                    />
                  </div>
                </Field>

                <div className="split-auth-row">
                  <label className="remember-label">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={e => setRemember(e.target.checked)}
                    />
                    <span>Remember Me</span>
                  </label>
                  <button type="button" className="text-link" onClick={() => switchMode("forgot")}>
                    Forgot Password?
                  </button>
                </div>

                <button type="submit" className="auth-submit-btn">Sign in</button>

                <div className="auth-or"><span>Or</span></div>

                <div className="social-stack">
                  <button type="button" className="social-btn" onClick={() => handleSocial("Google")}>
                    <GoogleIcon /> <span>Sign In with Google</span>
                  </button>
                </div>

                <p className="split-auth-switch">
                  Don’t have an account?{" "}
                  <button type="button" className="text-link" onClick={() => switchMode("register")}>
                    Sign up
                  </button>
                </p>

                <div className="auth-demo-pills">
                  <small>Quick demo role:</small>
                  <div>
                    <button type="button" onClick={() => quickDemo("owner")}>Owner</button>
                    <button type="button" onClick={() => quickDemo("manager")}>Manager</button>
                    <button type="button" onClick={() => quickDemo("cashier")}>Cashier</button>
                    <button type="button" onClick={() => quickDemo("inventory")}>Inventory</button>
                    <button type="button" onClick={() => quickDemo("accountant")}>Accountant</button>
                  </div>
                </div>
              </form>
            )}

            {mode === "register" && (
              requestSent ? (
                <div className="split-auth-form">
                  <div className="alert ok" style={{ marginBottom: 0, gap: 6 }}>
                    <strong>Approval Request Sent!</strong>
                    <span style={{ fontSize: 13 }}>
                      Your signup request for <strong>{email}</strong> has been sent to the shop Owner. You will be able to sign in and access your assigned department once approved.
                    </span>
                  </div>
                  <button type="button" className="auth-submit-btn" onClick={() => switchMode("login")}>
                    Back to Sign in
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRegister} noValidate className="split-auth-form">
                  <Field label="Full Name" error={errors.fullName}>
                    <div className="icon-input">
                      <User size={16} />
                      <input
                        type="text"
                        value={fullName}
                        onChange={e => setFullName(e.target.value)}
                        placeholder="Full name"
                      />
                    </div>
                  </Field>

                  <Field label="Email Address" error={errors.email}>
                    <div className="icon-input">
                      <Mail size={16} />
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="Email"
                      />
                    </div>
                  </Field>

                  <div className="form-grid" style={{ gap: 10 }}>
                    <Field label="Password" error={errors.password}>
                      <div className="icon-input">
                        <Lock size={16} />
                        <input
                          type="password"
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          placeholder="Min 8 chars"
                        />
                      </div>
                    </Field>
                    <Field label="Confirm Password" error={errors.confirmPw}>
                      <div className="icon-input">
                        <Lock size={16} />
                        <input
                          type="password"
                          value={confirmPw}
                          onChange={e => setConfirmPw(e.target.value)}
                          placeholder="Re-enter"
                        />
                      </div>
                    </Field>
                  </div>

                  <button type="submit" className="auth-submit-btn">Request Access</button>

                  <div className="auth-or"><span>Or</span></div>

                  <button type="button" className="social-btn" onClick={() => handleSocial("Google")}>
                    <GoogleIcon /> <span>Sign Up with Google</span>
                  </button>

                  <p className="split-auth-switch">
                    Already have an account?{" "}
                    <button type="button" className="text-link" onClick={() => switchMode("login")}>
                      Sign in
                    </button>
                  </p>
                </form>
              )
            )}

            {mode === "forgot" && (
              <form onSubmit={handleForgot} noValidate className="split-auth-form">
                {resetSent ? (
                  <div className="alert ok" style={{ marginBottom: 0 }}>
                    <strong>Reset link sent (demo)</strong>
                    <span style={{ fontSize: 13 }}>Check {email} for instructions to reset your password.</span>
                  </div>
                ) : (
                  <Field label="Email Address" error={errors.email}>
                    <div className="icon-input">
                      <Mail size={16} />
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        placeholder="Email"
                      />
                    </div>
                  </Field>
                )}

                {!resetSent && (
                  <button type="submit" className="auth-submit-btn">Send Reset Link</button>
                )}

                <p className="split-auth-switch">
                  Remembered your password?{" "}
                  <button type="button" className="text-link" onClick={() => switchMode("login")}>
                    Back to Sign in
                  </button>
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      <Toast message={toast?.message ?? null} tone={toast?.tone} />
    </div>
  );
}
