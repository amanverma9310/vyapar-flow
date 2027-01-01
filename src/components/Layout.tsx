import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { BarChart3, Bell, LayoutGrid, Menu, Package, Settings, ShoppingCart, User } from "lucide-react";
import { alerts as initial } from "../data";
import { account, groups } from "../modules";
import Logo from "./Logo";

const icons = { Sales: ShoppingCart, Products: Package, Customers: User, Reports: BarChart3, Settings };
const menu = {
  Sales: groups.Sales, Products: groups.Products, Customers: groups.Customers,
  Reports: [["reports", "Reports & analytics"], ["business", "Business overview"]],
  Settings: groups.Settings,
};

export default function Layout() {
  const [hidden, setHidden] = useState(() => window.innerWidth < 760);
  const [alerts, setAlerts] = useState(initial);
  const [now, setNow] = useState(new Date());
  const { pathname } = useLocation();
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (window.innerWidth < 760) setHidden(true); }, [pathname]);
  return (
    <div className="app">
      {!hidden && <aside className="sidebar">
        <Logo />
        <nav>
          <NavLink to="/" end className="item"><LayoutGrid size={18} />Dashboard</NavLink>
          {(Object.keys(menu) as (keyof typeof menu)[]).map(name => {
            const Icon = icons[name];
            return <details key={name} open={menu[name].some(([p]) => pathname === "/" + p) || undefined}>
              <summary className="item"><Icon size={18} />{name}</summary>
              {menu[name].map(([path, label]) => <NavLink key={path} to={path} className="item sub">{label}</NavLink>)}
            </details>;
          })}
        </nav>
        <div className="help"><b>Need help?</b><p>Contact our support team for assistance</p><a href="mailto:support@example.com">Contact support</a></div>
      </aside>}
      <div className="main">
        <header className="topbar">
          <button className="icon-btn" aria-label="Toggle menu" onClick={() => setHidden(!hidden)}><Menu /></button>
          <b>Welcome back!</b>
          <span className="clock">{now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}, {now.toLocaleTimeString("en-IN", { hour12: false })}</span>
          <Link to="/notifications" className="icon-btn bell" aria-label="Notifications"><Bell size={20} />{alerts.some(a => !a.read) && <i />}</Link>
          <details className="user" key={pathname}>
            <summary><span className="avatar">AV</span><span>Aman Verma<small>Store manager</small></span></summary>
            <div>{account.map(([path, label]) => <Link key={path} to={path}>{label}</Link>)}</div>
          </details>
        </header>
        <main><Outlet context={{ alerts, setAlerts }} /></main>
      </div>
    </div>
  );
}
