import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { AreaChart, Area, BarChart, Bar, Cell, CartesianGrid, Legend, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Banknote, CreditCard, Filter, IndianRupee, Package, Repeat, Smartphone, TriangleAlert, User, Wallet } from "lucide-react";
import { Badge, Button, Card } from "../components/ui";
import { Alert, inr, topProducts, transactions, week } from "../data";
import { DAILY_PRODUCT_PROFITS, PROFIT_PRODUCTS } from "../manavData";

const stats = [
  ["Total sales", inr(52000), -13.3, IndianRupee, "mint"], ["Transactions", "158", 8.2, Repeat, "blue"],
  ["Customers", "64", -3.1, User, "purple"], ["Avg. sale", inr(329), 4.3, Wallet, "yellow"],
] as const;
const change = [18, 12, -5, 9];
const method = { UPI: Smartphone, Cash: Banknote, Credit: CreditCard };
const trend = (n: number) => <small className={n < 0 ? "down" : "up"}>{n < 0 ? "↓" : "↑"} {Math.abs(n)}%</small>;
const weeklyProfitData = week.map(d => ({ ...d, profit: d.sales - d.purchases - d.expenses }));

export default function Dashboard() {
  const { alerts } = useOutletContext<{ alerts: Alert[] }>();
  const [range, setRange] = useState<"Today" | "Week">("Week");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDay, setSelectedDay] = useState("Sun");
  const [selectedProduct, setSelectedProduct] = useState("All");
  const [weekSlice, setWeekSlice] = useState<"all" | "first" | "last">("all");

  const weekFiltered =
    weekSlice === "first" ? weeklyProfitData.slice(0, 4) :
    weekSlice === "last" ? weeklyProfitData.slice(4) :
    weeklyProfitData;

  const dailyFiltered = (DAILY_PRODUCT_PROFITS[selectedDay] || DAILY_PRODUCT_PROFITS.Sun).filter(
    p => selectedProduct === "All" || p.product === selectedProduct
  );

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
          <Card
            title={range === "Week" ? "Weekly profit overview" : `Daily profit by sale item (${selectedDay})`}
            action={
              <div style={{ display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
                <Button variant={showFilters ? "primary" : "ghost"} size="sm" onClick={() => setShowFilters(!showFilters)}>
                  <Filter size={14} /> Filter
                </Button>
                {(["Today", "Week"] as const).map(r => (
                  <Button key={r} size="sm" variant={range === r ? "primary" : "ghost"} onClick={() => setRange(r)}>
                    {r}
                  </Button>
                ))}
              </div>
            }
          >
            {showFilters && (
              <div className="filters" style={{ marginBottom: 12, padding: "10px 12px", background: "var(--mint)", borderRadius: 10 }}>
                {range === "Week" ? (
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13 }}>
                    Period:
                    <select value={weekSlice} onChange={e => setWeekSlice(e.target.value as "all" | "first" | "last")}>
                      <option value="all">Full week (Mon – Sun)</option>
                      <option value="first">Mon – Thu</option>
                      <option value="last">Fri – Sun</option>
                    </select>
                  </label>
                ) : (
                  <>
                    <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13 }}>
                      Day:
                      <select value={selectedDay} onChange={e => setSelectedDay(e.target.value)}>
                        {week.map(d => <option key={d.day} value={d.day}>{d.day}</option>)}
                      </select>
                    </label>
                    <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13 }}>
                      Product:
                      <select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}>
                        <option value="All">All products</option>
                        {PROFIT_PRODUCTS.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </label>
                  </>
                )}
              </div>
            )}
            <ResponsiveContainer width="100%" height={240}>
              {range === "Week" ? (
                <AreaChart data={weekFiltered} margin={{ top: 16, right: 18, left: 4, bottom: 4 }}>
                  <CartesianGrid vertical={false} stroke="#E5EFEC" />
                  <XAxis dataKey="day" />
                  <YAxis domain={[0, (max: number) => Math.max(10000, Math.ceil((max * 1.2) / 5000) * 5000)]} tickFormatter={(v: number) => `₹${v / 1000}k`} />
                  <Tooltip formatter={(val: number) => inr(val)} />
                  <Legend />
                  <Area type="monotone" dataKey="profit" name="Net Profit" stroke="#16A36A" strokeWidth={2.5} fill="#16A36A22" />
                </AreaChart>
              ) : (
                <BarChart data={dailyFiltered} margin={{ top: 16, right: 18, left: 4, bottom: 4 }}>
                  <CartesianGrid vertical={false} stroke="#E5EFEC" />
                  <XAxis dataKey="product" tickFormatter={(v: string) => v.split(" ").slice(0, 2).join(" ")} />
                  <YAxis domain={[0, (max: number) => Math.max(2000, Math.ceil((max * 1.25) / 2000) * 2000)]} tickFormatter={(v: number) => `₹${v / 1000}k`} />
                  <Tooltip formatter={(val: number) => [inr(val), "Profit"]} cursor={{ fill: "#EDF7F5" }} />
                  <Bar dataKey="profit" name="Product Profit" radius={[8, 8, 0, 0]} maxBarSize={58}>
                    {dailyFiltered.map(entry => <Cell key={entry.product} fill={entry.color} />)}
                  </Bar>
                </BarChart>
              )}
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
