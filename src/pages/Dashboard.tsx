import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Banknote, CreditCard, IndianRupee, Package, Repeat, Smartphone, TriangleAlert, User, Wallet } from "lucide-react";
import { Badge, Button, Card } from "../components/ui";
import { Alert, inr, topProducts, transactions, week } from "../data";

const stats = [
  ["Total sales", inr(52000), -13.3, IndianRupee, "mint"], ["Transactions", "158", 8.2, Repeat, "blue"],
  ["Customers", "64", -3.1, User, "purple"], ["Avg. sale", inr(329), 4.3, Wallet, "yellow"],
] as const;
const change = [18, 12, -5, 9];
const method = { UPI: Smartphone, Cash: Banknote, Credit: CreditCard };
const trend = (n: number) => <small className={n < 0 ? "down" : "up"}>{n < 0 ? "↓" : "↑"} {Math.abs(n)}%</small>;

export default function Dashboard() {
  const { alerts } = useOutletContext<{ alerts: Alert[] }>();
  const [range, setRange] = useState<"Today" | "Week">("Week");
  return (
    <div className="dash">
      <div className="dash-body">
        <h1>Today’s overview</h1>
        <p className="muted">Here is what’s happening in your shop today.</p>
        <div className="grid stats">{stats.map(([label, value, n, Icon, color]) =>
          <section className="card stat" key={label}>
            <i className={`round ${color}`}><Icon size={18} /></i>
            <span className="muted">{label}</span><strong>{value}</strong>
            <span>{trend(n)} <small className="muted">from yesterday</small></span>
          </section>)}
        </div>
        <div className="grid two">
          <Card title="Sales overview" action={<div>{(["Today", "Week"] as const).map(r =>
            <Button key={r} variant={range === r ? "primary" : "ghost"} onClick={() => setRange(r)}>{r}</Button>)}</div>}>
            <ResponsiveContainer height={230}>
              <AreaChart data={range === "Week" ? week : week.slice(-1)} margin={{ left: 0 }}>
                <CartesianGrid vertical={false} stroke="#E5EFEC" />
                <XAxis dataKey="day" /><YAxis /><Tooltip />
                <Area type="monotone" dataKey="sales" stroke="#10B981" strokeWidth={2.5} fill="#10B98120" dot={range === "Today"} />
                <Area type="monotone" dataKey="purchases" stroke="#064E49" strokeWidth={1.5} fill="#064E4910" dot={range === "Today"} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
          <Card title="Top products">{topProducts.map(([name, units, amount], i) =>
            <div className="row" key={name}><i className="round mint"><Package size={18} /></i>
              <div><b>{name}</b><small>{units}</small></div><div className="end"><b>{inr(amount)}</b>{trend(change[i])}</div>
            </div>)}
          </Card>
          <Card title="Recent transactions" action={<Link to="/transactions">View all</Link>}>{transactions.map(([m, name, time, amount, status]) => {
            const Icon = method[m];
            return <div className="row" key={name}><i className="round blue"><Icon size={18} /></i>
              <div><b>{m}</b><small>{name}, {time}</small></div>
              <div className="end"><b>{inr(amount)}</b><Badge tone={status === "Paid" ? "ok" : "warn"}>{status}</Badge></div>
            </div>;
          })}</Card>
          <Card title="Inventory alerts" action={<Link to="/inventory">Manage inventory</Link>}>
            {alerts.filter(a => a.type === "Stock").map(a =>
              <div key={a.id} className={`row stock ${a.tone}`}><TriangleAlert size={18} />
                <div><b>{a.title}</b><small>{a.detail}</small></div><Link className="reorder end" to="/purchases">Reorder</Link>
              </div>)}
          </Card>
        </div>
      </div>
      <aside className="quick">
        <h2>Quick sale</h2>
        <p className="muted">Product search and cart will appear here. Assigned to Neethu Mam.</p>
        <Link to="/sales">Open sales page</Link>
      </aside>
    </div>
  );
}
