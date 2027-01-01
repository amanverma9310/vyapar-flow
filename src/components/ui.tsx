// Common design system: every module imports from here.
import { ButtonHTMLAttributes, ReactNode } from "react";

export const Button = ({ variant = "primary", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" }) =>
  <button type="button" className={`btn btn-${variant} ${className}`} {...p} />;

export const Card = ({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) => (
  <section className="card">
    {title && <header className="card-head"><h2>{title}</h2>{action}</header>}
    {children}
  </section>
);
export const StatCard = ({ label, value, note, down }: { label: string; value: string; note: string; down?: boolean }) => (
  <section className="card stat"><span>{label}</span><strong>{value}</strong><small className={down ? "down" : "up"}>{note}</small></section>
);
export const Badge = ({ tone, children }: { tone: "ok" | "warn" | "danger"; children: ReactNode }) =>
  <span className={`badge ${tone}`}>{children}</span>;

export const PageHeader = ({ title, text, action }: { title: string; text: string; action?: ReactNode }) => (
  <div className="page-head"><div><h1>{title}</h1><p>{text}</p></div>{action}</div>
);
export const Table = ({ head, rows }: { head: string[]; rows: ReactNode[][] }) => (
  <div className="scroll"><table>
    <thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
  </table></div>
);
