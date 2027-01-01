import { useState } from "react";
import { BarChart, Bar, Cell, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Filter } from "lucide-react";
import { Button, Card, PageHeader, StatCard, Table } from "../components/ui";
import { inr, week } from "../data";
import { DAILY_PRODUCT_PROFITS, PROFIT_PRODUCTS } from "../manavData";

export default function Reports() {
  const [view, setView] = useState<"daily" | "weekly">("daily");
  const [showFilters, setShowFilters] = useState(true);
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(6);
  const [selectedDay, setSelectedDay] = useState("Sun");
  const [selectedProduct, setSelectedProduct] = useState("All");

  const rows = week.slice(from, to + 1).map(r => ({ day: r.day, profit: r.sales - r.purchases - r.expenses }));
  const totalProfit = rows.reduce((s, r) => s + r.profit, 0);

  const productRows = (DAILY_PRODUCT_PROFITS[selectedDay] || DAILY_PRODUCT_PROFITS.Sun).filter(
    p => selectedProduct === "All" || p.product === selectedProduct
  );
  const dailyProfitTotal = productRows.reduce((s, p) => s + p.profit, 0);
  const dailyUnitsTotal = productRows.reduce((s, p) => s + p.units, 0);

  const exportCsv = () => {
    const csv =
      view === "weekly"
        ? ["Day,Profit", ...rows.map(r => `${r.day},${r.profit}`)].join("\n")
        : ["Product,Units Sold,Profit", ...productRows.map(p => `${p.product},${p.units},${p.profit}`)].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = view === "weekly" ? "weekly-profit-report.csv" : `daily-item-profit-${selectedDay}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const select = (label: string, value: number, set: (n: number) => void) => (
    <label style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>{label}
      <select value={value} onChange={e => set(+e.target.value)}>
        {week.map((d, i) => <option key={d.day} value={i}>{d.day}</option>)}
      </select>
    </label>
  );

  return (<>
    <PageHeader
      title="Reports & analytics"
      text="View daily profit by sale item and weekly profit."
      action={
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <Button variant={showFilters ? "primary" : "ghost"} onClick={() => setShowFilters(!showFilters)}>
            <Filter size={15} /> Filter
          </Button>
          <Button variant={view === "daily" ? "primary" : "ghost"} onClick={() => setView("daily")}>Daily (Item Profit)</Button>
          <Button variant={view === "weekly" ? "primary" : "ghost"} onClick={() => setView("weekly")}>Weekly Profit</Button>
          <Button onClick={exportCsv} disabled={view === "weekly" ? !rows.length : !productRows.length}>Export CSV</Button>
        </div>
      }
    />

    {showFilters && (
      <div className="filters card" style={{ padding: "12px 16px" }}>
        {view === "weekly" ? (
          <>
            {select("From", from, setFrom)}
            {select("To", to, setTo)}
          </>
        ) : (
          <>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              Day:
              <select value={selectedDay} onChange={e => setSelectedDay(e.target.value)}>
                {week.map(d => <option key={d.day} value={d.day}>{d.day}</option>)}
              </select>
            </label>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              Item:
              <select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}>
                <option value="All">All sale items</option>
                {PROFIT_PRODUCTS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
          </>
        )}
      </div>
    )}

    {view === "weekly" ? (
      !rows.length ? <Card><p>No data. Choose a “From” day on or before the “To” day.</p></Card> : <>
        <div className="grid stats">
          <StatCard label="Weekly Profit" value={inr(totalProfit)} note="Selected days" />
          <StatCard label="Days Selected" value={String(rows.length)} note={`${rows[0].day} – ${rows[rows.length - 1].day}`} />
        </div>
        <Card title="Weekly Profit">
          <ResponsiveContainer width="100%" height={290}>
            <BarChart data={rows} margin={{ top: 16, right: 18, left: 4, bottom: 4 }}>
              <CartesianGrid vertical={false} stroke="#E5EFEC" />
              <XAxis dataKey="day" />
              <YAxis domain={[0, (max: number) => Math.max(10000, Math.ceil((max * 1.2) / 5000) * 5000)]} tickFormatter={(v: number) => `₹${v / 1000}k`} />
              <Tooltip formatter={(val: number) => [inr(val), "Profit"]} cursor={{ fill: "#EDF7F5" }} />
              <Bar dataKey="profit" name="Profit" fill="#16A36A" radius={[8, 8, 0, 0]} maxBarSize={64} />
            </BarChart>
          </ResponsiveContainer>
          <Table
            head={["Day", "Profit"]}
            rows={rows.map(r => [r.day, <strong key={r.day} style={{ color: "var(--success)" }}>{inr(r.profit)}</strong>])}
          />
        </Card>
      </>
    ) : (
      <>
        <div className="grid stats">
          <StatCard label={`Total Profit (${selectedDay})`} value={inr(dailyProfitTotal)} note="Selected sale items" />
          <StatCard label="Units Sold" value={String(dailyUnitsTotal)} note="Total quantity" />
        </div>
        <Card title={`Daily Profit by Sale Item — ${selectedDay}`}>
          <ResponsiveContainer width="100%" height={290}>
            <BarChart data={productRows} margin={{ top: 16, right: 18, left: 4, bottom: 4 }}>
              <CartesianGrid vertical={false} stroke="#E5EFEC" />
              <XAxis dataKey="product" />
              <YAxis domain={[0, (max: number) => Math.max(2000, Math.ceil((max * 1.2) / 2000) * 2000)]} tickFormatter={(v: number) => `₹${v / 1000}k`} />
              <Tooltip formatter={(val: number) => [inr(val), "Profit"]} cursor={{ fill: "#EDF7F5" }} />
              <Bar dataKey="profit" name="Profit" radius={[8, 8, 0, 0]} maxBarSize={68}>
                {productRows.map(entry => <Cell key={entry.product} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <Table
            head={["Sale Item", "Units Sold", "Profit"]}
            rows={productRows.map(p => [
              <strong key={p.product}>{p.product}</strong>,
              p.units,
              <strong key={p.product + "p"} style={{ color: "var(--success)" }}>{inr(p.profit)}</strong>,
            ])}
          />
        </Card>
      </>
    )}
  </>);
}
