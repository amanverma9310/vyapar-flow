import { useMemo, useState } from "react";
import { BarChart, Bar, Cell, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Download, Filter } from "lucide-react";
import { Badge, Button, Card, PageHeader, StatCard, Table } from "../components/ui";
import { inr, week } from "../data";
import { getMonthReportData, PROFIT_PRODUCTS, REPORT_MONTHS } from "../manavData";

const WEEKLY_BASE_SALES = week.reduce((s, r) => s + r.sales, 0);
const WEEKLY_BASE_PURCHASES = week.reduce((s, r) => s + r.purchases, 0);
const WEEKLY_BASE_EXPENSES = week.reduce((s, r) => s + r.expenses, 0);

const xmlEsc = (v: string | number) =>
  String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function buildSheetXml(name: string, rows: (string | number)[][]) {
  const rowXml = rows
    .map(
      r =>
        `<Row>${r
          .map(cell => {
            const type = typeof cell === "number" ? "Number" : "String";
            return `<Cell><Data ss:Type="${type}">${xmlEsc(cell)}</Data></Cell>`;
          })
          .join("")}</Row>`
    )
    .join("");
  return `<Worksheet ss:Name="${xmlEsc(name)}"><Table>${rowXml}</Table></Worksheet>`;
}

function getLocalToday() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return { str: `${y}-${m}-${d}`, key: `${y}-${m}`, day: now.getDate() };
}

export default function Reports() {
  const today = useMemo(() => getLocalToday(), []);
  const [showFilters, setShowFilters] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string>(today.str);
  const [itemFilter, setItemFilter] = useState<string>("All");

  // Derive Month & actual Day directly from the chosen calendar date
  const parsed = useMemo(() => {
    const safeDate = selectedDate && selectedDate <= today.str ? selectedDate : today.str;
    const [y, m, d] = safeDate.split("-").map(Number);
    const key = `${y}-${String(m).padStart(2, "0")}`;
    const matchedMonth = REPORT_MONTHS.find(rm => rm.key === key);
    const monthKey = matchedMonth ? matchedMonth.key : REPORT_MONTHS[REPORT_MONTHS.length - 1].key;
    return { monthKey, dayIndex: Math.max(1, d || 1) };
  }, [selectedDate, today.str]);

  const rawMonthData = useMemo(() => getMonthReportData(parsed.monthKey), [parsed.monthKey]);

  // Exclude future days/weeks when viewing the current month
  const monthData = useMemo(() => {
    const isCurrentMonth = rawMonthData.key === today.key;
    const isFutureMonth = rawMonthData.key > today.key;
    if (isFutureMonth) return { ...rawMonthData, profit: 0, weeks: [] };
    if (!isCurrentMonth) return rawMonthData;

    const weeks = rawMonthData.weeks
      .map(w => {
        const days = w.days.filter(d => d.dayIndex <= today.day);
        if (days.length === 0) return null;
        return { ...w, days, profit: days.reduce((s, d) => s + d.profit, 0) };
      })
      .filter((w): w is NonNullable<typeof w> => w !== null);

    return { ...rawMonthData, weeks, profit: weeks.reduce((s, w) => s + w.profit, 0) };
  }, [rawMonthData, today.key, today.day]);

  const selectedWeek =
    monthData.weeks.find(w => w.days.some(d => d.dayIndex === parsed.dayIndex)) ||
    monthData.weeks[monthData.weeks.length - 1] ||
    rawMonthData.weeks[0];
  const selectedDay =
    selectedWeek.days.find(d => d.dayIndex === parsed.dayIndex) ||
    selectedWeek.days[selectedWeek.days.length - 1] ||
    rawMonthData.weeks[0].days[0];

  const handleDateChange = (val: string) => {
    if (!val) return;
    setSelectedDate(val > today.str ? today.str : val);
  };

  const setDateFromDay = (dayIdx: number) => {
    const [y, m] = monthData.key.split("-");
    const candidate = `${y}-${m}-${String(dayIdx).padStart(2, "0")}`;
    if (candidate <= today.str) setSelectedDate(candidate);
  };

  const setDateFromWeek = (wNum: number) => {
    const target = monthData.weeks.find(w => w.weekNumber === wNum);
    if (target?.days.length) setDateFromDay(target.days[0].dayIndex);
  };

  const dailyItems = selectedDay.items.filter(i => itemFilter === "All" || i.product === itemFilter);
  const dailyProfit = dailyItems.reduce((s, i) => s + i.profit, 0);
  const dailyUnits = dailyItems.reduce((s, i) => s + i.units, 0);

  const exportWorkbook = () => {
    const monthMeta = REPORT_MONTHS.find(m => m.key === monthData.key) || REPORT_MONTHS[REPORT_MONTHS.length - 1];
    const scale = monthMeta.factor * (monthData.weeks.length / 4);
    const totalSales = Math.round((WEEKLY_BASE_SALES * 4 * scale) / 100) * 100;
    const productCost = Math.round((WEEKLY_BASE_PURCHASES * 4 * scale) / 100) * 100;
    const expenses = Math.round((WEEKLY_BASE_EXPENSES * 4 * scale) / 100) * 100;
    const totalCostWithExpense = productCost + expenses;
    const overviewProfit = totalSales - totalCostWithExpense;
    const share = (n: number) => (totalSales > 0 ? `${Math.round((n / totalSales) * 100)}%` : "0%");

    const dailySheet: (string | number)[][] = [
      ["VyaparFlow - Daily Report (Page 1)"],
      ["Date", selectedDay.fullDate, "Day", selectedDay.fullWeekday],
      ["Week", selectedWeek.label, "Month", monthData.label],
      [],
      ["Sale Item", "Units Sold", "Profit (INR)"],
      ...dailyItems.map(i => [i.product, i.units, i.profit]),
      ["TOTAL", dailyUnits, dailyProfit],
    ];

    const weeklySheet: (string | number)[][] = [
      ["VyaparFlow - Weekly Report (Page 2)"],
      ["Week", selectedWeek.label, "Month", monthData.label],
      [],
      ["Day", "Date", "Profit (INR)"],
      ...selectedWeek.days.map(d => [d.fullWeekday, d.fullDate, d.profit]),
      ["TOTAL", "", selectedWeek.profit],
    ];

    const monthlySheet: (string | number)[][] = [
      ["VyaparFlow - Monthly Report & Business Overview (Page 3)"],
      ["Month", monthData.label, "Report Up To", selectedDay.fullDate],
      [],
      ["MONTHLY WEEKLY BREAKDOWN"],
      ["Week", "Profit (INR)"],
      ...monthData.weeks.map(w => [w.label, w.profit]),
      ["TOTAL MONTHLY PROFIT", monthData.profit],
      [],
      ["BUSINESS OVERVIEW SUMMARY"],
      ["Item", "Amount (INR)", "Share of Sales"],
      ["Total Sales", totalSales, share(totalSales)],
      ["Product Cost (Purchases)", productCost, share(productCost)],
      ["Expenses", expenses, share(expenses)],
      ["Total Cost (with Expenses)", totalCostWithExpense, share(totalCostWithExpense)],
      ["Total Profit", overviewProfit, share(overviewProfit)],
    ];

    const workbook =
      `\uFEFF<?xml version="1.0" encoding="UTF-8"?>` +
      `<?mso-application progid="Excel.Sheet"?>` +
      `<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">` +
      buildSheetXml("Daily Report", dailySheet) +
      buildSheetXml("Weekly Report", weeklySheet) +
      buildSheetXml("Monthly & Overview", monthlySheet) +
      `</Workbook>`;

    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([workbook], { type: "application/vnd.ms-excel;charset=utf-8" }));
    a.download = `vyaparflow-report-${selectedDay.fullDate}.xls`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <>
      <PageHeader
        title="Reports & analytics"
        text={`Daily, Weekly, and Monthly profit reports for ${monthData.label} on one page.`}
        action={
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <Button variant={showFilters ? "primary" : "ghost"} onClick={() => setShowFilters(!showFilters)}>
              <Filter size={15} /> Custom Filter
            </Button>
            <Button onClick={exportWorkbook}>
              <Download size={15} /> Export Report (3 Sheets)
            </Button>
          </div>
        }
      />

      {/* Calendar Picker Filter Bar */}
      {showFilters && (
        <div className="filters card" style={{ padding: "12px 16px" }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
            Select Date:
            <input
              type="date"
              value={selectedDate}
              min="2026-10-01"
              max={today.str}
              onChange={e => handleDateChange(e.target.value)}
            />
          </label>
          <span className="badge info">{selectedDay.fullWeekday}, {selectedDay.fullDate} · {selectedWeek.shortLabel} · {monthData.label}</span>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 6, marginLeft: "auto" }}>
            Sale Item:
            <select value={itemFilter} onChange={e => setItemFilter(e.target.value)}>
              <option value="All">All sale items</option>
              {PROFIT_PRODUCTS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>
        </div>
      )}

      {/* Top KPI Row for all 3 boxes */}
      <div className="grid stats">
        <StatCard label={`Daily Profit (${selectedDay.fullDate})`} value={inr(dailyProfit)} note={`${selectedDay.fullWeekday} · ${dailyUnits} units sold`} />
        <StatCard label={`Weekly Profit (${selectedWeek.shortLabel})`} value={inr(selectedWeek.profit)} note={selectedWeek.label} />
        <StatCard label={`Monthly Profit (${monthData.label})`} value={inr(monthData.profit)} note={monthData.key === today.key ? "Month to date (no future days)" : "4-week total"} />
      </div>

      {/* All 3 Reports on a Single Page in Separate Boxes */}
      <div className="grid two">
        {/* BOX 1: DAILY PROFIT BY SALE ITEM */}
        <Card
          title={`Daily Report — ${selectedDay.fullDate} (${selectedDay.fullWeekday})`}
          action={<Badge tone="info">Item Profit</Badge>}
        >
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dailyItems} margin={{ top: 14, right: 16, left: 2, bottom: 4 }}>
              <CartesianGrid vertical={false} stroke="#E5EFEC" />
              <XAxis dataKey="product" tickFormatter={(v: string) => v.split(" ").slice(0, 2).join(" ")} />
              <YAxis domain={[0, (max: number) => Math.max(2000, Math.ceil((max * 1.2) / 2000) * 2000)]} tickFormatter={(v: number) => `₹${v / 1000}k`} />
              <Tooltip formatter={(val: number) => [inr(val), "Profit"]} cursor={{ fill: "#EDF7F5" }} />
              <Bar dataKey="profit" name="Profit" radius={[8, 8, 0, 0]} maxBarSize={58}>
                {dailyItems.map(entry => <Cell key={entry.product} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <Table
            head={["Sale Item", "Units", "Profit"]}
            rows={dailyItems.map(p => [
              <strong key={p.product}>{p.product}</strong>,
              p.units,
              <strong key={p.product + "p"} style={{ color: "var(--success)" }}>{inr(p.profit)}</strong>,
            ])}
          />
        </Card>

        {/* BOX 2: WEEKLY PROFIT */}
        <Card
          title={`Weekly Report — ${selectedWeek.label}`}
          action={<Badge tone="ok">Daily Breakdown</Badge>}
        >
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={selectedWeek.days} margin={{ top: 14, right: 16, left: 2, bottom: 4 }}>
              <CartesianGrid vertical={false} stroke="#E5EFEC" />
              <XAxis dataKey="label" />
              <YAxis domain={[0, (max: number) => Math.max(10000, Math.ceil((max * 1.2) / 5000) * 5000)]} tickFormatter={(v: number) => `₹${v / 1000}k`} />
              <Tooltip formatter={(val: number) => [inr(val), "Profit"]} cursor={{ fill: "#EDF7F5" }} />
              <Bar dataKey="profit" name="Profit" radius={[8, 8, 0, 0]} maxBarSize={54}>
                {selectedWeek.days.map(d => (
                  <Cell key={d.dayIndex} fill={d.dayIndex === selectedDay.dayIndex ? "#064E49" : "#16A36A"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <Table
            head={["Day", "Date", "Profit", "Select"]}
            rows={selectedWeek.days.map(d => [
              <strong key={d.dayIndex}>{d.fullWeekday}</strong>,
              d.fullDate,
              <strong key={d.dayIndex + "p"} style={{ color: "var(--success)" }}>{inr(d.profit)}</strong>,
              <Button
                key={d.dayIndex + "b"}
                size="sm"
                variant={d.dayIndex === selectedDay.dayIndex ? "primary" : "ghost"}
                onClick={() => setDateFromDay(d.dayIndex)}
              >
                {d.dayIndex === selectedDay.dayIndex ? "Selected" : "View"}
              </Button>,
            ])}
          />
        </Card>
      </div>

      {/* BOX 3: MONTHLY PROFIT */}
      <Card
        title={`Monthly Report — ${monthData.label}`}
        action={<Badge tone="ok">Weekly Breakdown</Badge>}
      >
        <div className="grid two" style={{ marginBottom: 0 }}>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthData.weeks} margin={{ top: 14, right: 16, left: 2, bottom: 4 }}>
              <CartesianGrid vertical={false} stroke="#E5EFEC" />
              <XAxis dataKey="shortLabel" />
              <YAxis domain={[0, (max: number) => Math.max(50000, Math.ceil((max * 1.15) / 25000) * 25000)]} tickFormatter={(v: number) => `₹${v / 1000}k`} />
              <Tooltip formatter={(val: number) => [inr(val), "Profit"]} cursor={{ fill: "#EDF7F5" }} />
              <Bar dataKey="profit" name="Profit" radius={[8, 8, 0, 0]} maxBarSize={68}>
                {monthData.weeks.map(w => (
                  <Cell key={w.weekNumber} fill={w.weekNumber === selectedWeek.weekNumber ? "#064E49" : "#10B981"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <Table
            head={["Week", "Profit", "Select"]}
            rows={monthData.weeks.map(w => [
              <strong key={w.weekNumber}>{w.label}</strong>,
              <strong key={w.weekNumber + "p"} style={{ color: "var(--success)" }}>{inr(w.profit)}</strong>,
              <Button
                key={w.weekNumber + "b"}
                size="sm"
                variant={w.weekNumber === selectedWeek.weekNumber ? "primary" : "ghost"}
                onClick={() => setDateFromWeek(w.weekNumber)}
              >
                {w.weekNumber === selectedWeek.weekNumber ? "Selected" : "Open"}
              </Button>,
            ])}
          />
        </div>
      </Card>
    </>
  );
}
