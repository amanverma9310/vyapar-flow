import { useMemo, useState } from "react";
import { Filter } from "lucide-react";
import { BarChart, Bar, Cell, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Button, Card, PageHeader, StatCard, Table } from "../components/ui";
import { inr, week } from "../data";
import { REPORT_MONTHS } from "../manavData";

const WEEKLY_BASE_SALES = week.reduce((s, r) => s + r.sales, 0);
const WEEKLY_BASE_PURCHASES = week.reduce((s, r) => s + r.purchases, 0);
const WEEKLY_BASE_EXPENSES = week.reduce((s, r) => s + r.expenses, 0);

const YEARS = Array.from(new Set(REPORT_MONTHS.map(m => m.key.slice(0, 4))));

function getTotals(selectedYear: string, selectedMonth: string) {
  const matching = REPORT_MONTHS.filter(m => {
    const matchYear = selectedYear === "all" || m.key.startsWith(selectedYear);
    const matchMonth = selectedMonth === "all" || m.key === selectedMonth;
    return matchYear && matchMonth;
  });

  const totalFactor = matching.reduce((s, m) => s + m.factor, 0) * 4; // 4 weeks per month
  const sales = Math.round((WEEKLY_BASE_SALES * totalFactor) / 100) * 100;
  const productCost = Math.round((WEEKLY_BASE_PURCHASES * totalFactor) / 100) * 100;
  const expenses = Math.round((WEEKLY_BASE_EXPENSES * totalFactor) / 100) * 100;
  const totalCostWithExpense = productCost + expenses;
  const totalProfit = sales - totalCostWithExpense;

  const label =
    selectedMonth !== "all"
      ? matching[0]?.label || selectedMonth
      : selectedYear !== "all"
      ? `Year ${selectedYear}`
      : `All Years (${YEARS[0]} - ${YEARS[YEARS.length - 1]})`;

  return { label, sales, productCost, expenses, totalCostWithExpense, totalProfit };
}

export default function Business() {
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [selectedMonth, setSelectedMonth] = useState<string>(REPORT_MONTHS[REPORT_MONTHS.length - 1].key);
  const [showFilters, setShowFilters] = useState(true);

  const visibleMonths = useMemo(
    () => REPORT_MONTHS.filter(m => selectedYear === "all" || m.key.startsWith(selectedYear)),
    [selectedYear]
  );

  const handleYearChange = (nextYear: string) => {
    setSelectedYear(nextYear);
    if (nextYear !== "all" && selectedMonth !== "all" && !selectedMonth.startsWith(nextYear)) {
      setSelectedMonth("all");
    }
  };

  const summary = useMemo(() => getTotals(selectedYear, selectedMonth), [selectedYear, selectedMonth]);
  const share = (n: number) => (summary.sales > 0 ? Math.round((n / summary.sales) * 100) : 0) + "%";

  const chartData = [
    { name: "Total Sales", amount: summary.sales, color: "#10B981" },
    { name: "Cost + Expenses", amount: summary.totalCostWithExpense, color: "#DC5555" },
    { name: "Total Profit", amount: summary.totalProfit, color: "#064E49" },
  ];

  return (
    <>
      <PageHeader
        title="Business overview"
        text={`Sales, product cost with expenses, and profit summary for ${summary.label}.`}
        action={
          <Button variant={showFilters ? "primary" : "ghost"} onClick={() => setShowFilters(!showFilters)}>
            <Filter size={15} /> Filter
          </Button>
        }
      />

      {showFilters && (
        <div className="filters card" style={{ padding: "12px 16px" }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            Year:
            <select value={selectedYear} onChange={e => handleYearChange(e.target.value)}>
              <option value="all">All years</option>
              {YEARS.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </label>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            Month:
            <select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}>
              <option value="all">
                {selectedYear === "all" ? "All months" : `All months (${selectedYear})`}
              </option>
              {visibleMonths.map(m => (
                <option key={m.key} value={m.key}>{m.label}</option>
              ))}
            </select>
          </label>
        </div>
      )}

      <div className="grid stats">
        <StatCard label="Total Sales" value={inr(summary.sales)} note={summary.label} />
        <StatCard
          label="Total Cost (with Expenses)"
          value={inr(summary.totalCostWithExpense)}
          note={`${share(summary.totalCostWithExpense)} of sales`}
          down
        />
        <StatCard
          label="Total Profit"
          value={inr(summary.totalProfit)}
          note={`${share(summary.totalProfit)} profit margin`}
        />
      </div>

      <div className="grid two">
        <Card title={`Summary Chart - ${summary.label}`}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData} margin={{ top: 16, right: 18, left: 4, bottom: 4 }}>
              <CartesianGrid vertical={false} stroke="#E5EFEC" />
              <XAxis dataKey="name" />
              <YAxis
                domain={[0, (max: number) => Math.max(100000, Math.ceil((max * 1.15) / 100000) * 100000)]}
                tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
              />
              <Tooltip formatter={(val: number) => inr(val)} cursor={{ fill: "#EDF7F5" }} />
              <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={72}>
                {chartData.map(entry => <Cell key={entry.name} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Breakdown">
          <Table
            head={["Item", "Amount", "Share of Sales"]}
            rows={[
              [<strong key="s">Total Sales</strong>, <strong key="sv">{inr(summary.sales)}</strong>, share(summary.sales)],
              ["Product Cost (Purchases)", inr(summary.productCost), share(summary.productCost)],
              ["Expenses", inr(summary.expenses), share(summary.expenses)],
              [
                <strong key="c">Total Cost (with Expenses)</strong>,
                <strong key="cv" style={{ color: "var(--critical)" }}>{inr(summary.totalCostWithExpense)}</strong>,
                share(summary.totalCostWithExpense),
              ],
              [
                <strong key="p">Total Profit</strong>,
                <strong key="pv" style={{ color: "var(--success)" }}>{inr(summary.totalProfit)}</strong>,
                share(summary.totalProfit),
              ],
            ]}
          />
        </Card>
      </div>
    </>
  );
}
