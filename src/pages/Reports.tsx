import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Button, Card, PageHeader, StatCard, Table } from "../components/ui";
import { inr, week } from "../data";

export default function Reports() {
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(6);
  const rows = week.slice(from, to + 1);
  const total = (k: "sales" | "purchases" | "expenses") => rows.reduce((s, r) => s + r[k], 0);
  const exportCsv = () => {
    const csv = ["Day,Sales,Purchases,Expenses", ...rows.map(r => `${r.day},${r.sales},${r.purchases},${r.expenses}`)].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "report.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const select = (label: string, value: number, set: (n: number) => void) => (
    <label>{label} <select value={value} onChange={e => set(+e.target.value)}>
      {week.map((d, i) => <option key={d.day} value={i}>{d.day}</option>)}
    </select></label>
  );
  return (<>
    <PageHeader title="Reports & analytics" text="Compare sales, purchases and expenses for the sample week."
      action={<Button onClick={exportCsv} disabled={!rows.length}>Export CSV</Button>} />
    <div className="filters">{select("From", from, setFrom)}{select("To", to, setTo)}</div>
    {!rows.length ? <Card><p>No data. Choose a “From” day on or before the “To” day.</p></Card> : <>
      <div className="grid stats">
        <StatCard label="Sales" value={inr(total("sales"))} note="Selected days" />
        <StatCard label="Purchases" value={inr(total("purchases"))} note="Selected days" />
        <StatCard label="Expenses" value={inr(total("expenses"))} note="Selected days" />
      </div>
      <Card title="Comparison">
        <ResponsiveContainer height={280}>
          <BarChart data={rows}><XAxis dataKey="day" /><YAxis /><Tooltip /><Legend />
            <Bar dataKey="sales" fill="#10B981" /><Bar dataKey="purchases" fill="#064E49" /><Bar dataKey="expenses" fill="#D97706" />
          </BarChart>
        </ResponsiveContainer>
        <Table head={["Day", "Sales", "Purchases", "Expenses"]} rows={rows.map(r => [r.day, inr(r.sales), inr(r.purchases), inr(r.expenses)])} />
      </Card>
    </>}
  </>);
}
