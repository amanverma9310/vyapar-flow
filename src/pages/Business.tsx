import { Card, PageHeader, StatCard, Table } from "../components/ui";
import { inr, week } from "../data";

export default function Business() {
  const sum = (k: "sales" | "purchases" | "expenses") => week.reduce((s, r) => s + r[k], 0);
  const [s, p, e] = [sum("sales"), sum("purchases"), sum("expenses")];
  return (<>
    <PageHeader title="Business overview" text="Your money in and out for the sample week." />
    <div className="grid stats">
      <StatCard label="Money in (sales)" value={inr(s)} note="7 days" />
      <StatCard label="Money out" value={inr(p + e)} note="Purchases and expenses" down />
      <StatCard label="Sales minus outgoings" value={inr(s - p - e)} note="Not accounting profit" />
    </div>
    <Card title="Breakdown">
      <Table head={["Item", "Amount", "Share of sales"]} rows={[["Sales", s], ["Purchases", p], ["Expenses", e]].map(
        ([n, v]) => [n, inr(v as number), Math.round((v as number) / s * 100) + "%"])} />
    </Card>
  </>);
}
