import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { BarChart3, LayoutGrid, LogOut, Menu, Package, PanelLeftClose, Settings, ShieldAlert, ShoppingCart, User } from "lucide-react";
import { alerts as initial } from "../data";
import { canAccessRoute, useAppSession } from "../manavData";
import { groups } from "../modules";
import { Button, Card } from "./ui";
import Logo from "./Logo";

const icons = { Sales: ShoppingCart, Products: Package, Customers: User, Reports: BarChart3, Settings };
const menu = {
  Sales: groups.Sales, Products: groups.Products, Customers: groups.Customers,
  Reports: [["reports", "Reports & analytics"], ["business", "Business overview"]],
  Settings: groups.Settings,
};

export default function Layout() {
  const { isAuthenticated, sessionUser, logout } = useAppSession();
  const [hidden, setHidden] = useState(() => window.innerWidth < 760);
  const [alerts, setAlerts] = useState(initial);
  const [now, setNow] = useState(new Date());
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (window.innerWidth < 760) setHidden(true); }, [pathname]);

  const currentKey = pathname.replace(/^\//, "") || "dashboard";
  const isRouteAllowed = currentKey === "notifications" || canAccessRoute(sessionUser.role, currentKey, isAuthenticated);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app">
      {!hidden && <aside className="sidebar">
        <div className="sidebar-head">
          <button className="icon-btn sidebar-toggle" aria-label="Collapse sidebar" title="Collapse sidebar" onClick={() => setHidden(true)}><PanelLeftClose size={18} /></button>
          <Logo />
        </div>
        <nav>
          {canAccessRoute(sessionUser.role, "dashboard", isAuthenticated) && (
            <NavLink to="/" end className="item"><LayoutGrid size={18} />Dashboard</NavLink>
          )}
          {(Object.keys(menu) as (keyof typeof menu)[]).map(name => {
            const visibleItems = menu[name].filter(([path]) => canAccessRoute(sessionUser.role, path, isAuthenticated));
            if (visibleItems.length === 0) return null;
            const Icon = icons[name];
            return <details key={name} open={visibleItems.some(([p]) => pathname === "/" + p) || undefined}>
              <summary className="item"><Icon size={18} />{name}</summary>
              {visibleItems.map(([path, label]) => <NavLink key={path} to={path} className="item sub">{label}</NavLink>)}
            </details>;
          })}
        </nav>
        <div className="help"><b>Need help?</b><p>Contact our support team for assistance</p><a href="mailto:support@example.com">Contact support</a></div>
      </aside>}
      <div className="main">
        <header className="topbar">
          {hidden && <button className="icon-btn menu-toggle" aria-label="Open menu" title="Open menu" onClick={() => setHidden(false)}><Menu size={20} /></button>}
          <b>Welcome back{isAuthenticated ? `, ${sessionUser.name.split(" ")[0]}` : ""}!</b>
          <span className="clock">{now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, {now.toLocaleTimeString("en-IN", { hour12: false })}</span>
          {!isAuthenticated ? (
            <Link to="/login" className="nav-btn nav-btn-solid">Sign in / up</Link>
          ) : (
            <div className="nav-session">
              <div className="nav-user-chip">
                <span className="avatar avatar-sm">{sessionUser.initials}</span>
                <span className="nav-user-meta">
                  <strong>{sessionUser.name}</strong>
                  <small>{sessionUser.role}</small>
                </span>
              </div>
              <button type="button" className="nav-btn nav-btn-outline" onClick={handleLogout} title="Sign out">
                <LogOut size={14} /> Sign out
              </button>
            </div>
          )}
        </header>
        <main>
          {isRouteAllowed ? (
            <Outlet context={{ alerts, setAlerts }} />
          ) : (
            <Card>
              <div className="empty-state">
                <ShieldAlert size={30} color="var(--critical)" />
                <strong style={{ color: "var(--text)", fontSize: 16 }}>Access Restricted</strong>
                <span>
                  {isAuthenticated
                    ? `Your current role (${sessionUser.role}) does not have permission to view this section.`
                    : "Please sign in with an authorized account to access this section."}
                </span>
                <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                  <Button variant="ghost" onClick={() => navigate("/")}>Go to Dashboard</Button>
                  <Button onClick={() => navigate("/login")}>{isAuthenticated ? "Switch account" : "Sign in / up"}</Button>
                </div>
              </div>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
