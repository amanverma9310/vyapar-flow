// Common design system: every module imports from here.
import { ButtonHTMLAttributes, ReactNode, useEffect } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

export const Button = ({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger";
  size?: "md" | "sm";
}) => (
  <button
    type={type}
    className={`btn btn-${variant}${size === "sm" ? " btn-sm" : ""} ${className}`}
    {...p}
  />
);

export const Card = ({ title, action, children, className = "" }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={`card ${className}`}>
    {title && <header className="card-head"><h2>{title}</h2>{action}</header>}
    {children}
  </section>
);

export const StatCard = ({ label, value, note, down, icon }: { label: string; value: string; note: string; down?: boolean; icon?: ReactNode }) => (
  <section className="card stat">
    {icon}
    <span>{label}</span>
    <strong>{value}</strong>
    <small className={down ? "down" : "up"}>{note}</small>
  </section>
);

export const Badge = ({ tone, children }: { tone: "ok" | "warn" | "low" | "danger" | "info"; children: ReactNode }) => (
  <span className={`badge ${tone}`}>{children}</span>
);

export const PageHeader = ({ title, text, action }: { title: string; text: string; action?: ReactNode }) => (
  <div className="page-head"><div><h1>{title}</h1><p className="muted">{text}</p></div>{action}</div>
);

export const Table = ({ head, rows }: { head: string[]; rows: ReactNode[][] }) => (
  <div className="scroll"><table>
    <thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
  </table></div>
);

export const Field = ({
  label,
  error,
  hint,
  full,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  full?: boolean;
  children: ReactNode;
}) => (
  <div className={`field${full ? " full" : ""}`}>
    <label>{label}</label>
    {children}
    {error ? <span className="field-err">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
  </div>
);

export const Modal = ({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <header className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="modal-close" aria-label="Close modal" onClick={onClose}><X size={18} /></button>
        </header>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
};

export const Toast = ({ message, tone = "ok" }: { message: string | null; tone?: "ok" | "error" }) => {
  if (!message) return null;
  return (
    <div className={`toast${tone === "error" ? " error" : ""}`} role="status">
      {tone === "error" ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
      <span>{message}</span>
    </div>
  );
};

export const Tabs = <T extends string>({
  items,
  active,
  onChange,
}: {
  items: { key: T; label: string; icon?: ReactNode }[];
  active: T;
  onChange: (key: T) => void;
}) => (
  <div className="tabs" role="tablist">
    {items.map(item => (
      <button
        key={item.key}
        type="button"
        role="tab"
        aria-selected={active === item.key}
        className={`tab${active === item.key ? " active" : ""}`}
        onClick={() => onChange(item.key)}
      >
        {item.icon}
        {item.label}
      </button>
    ))}
  </div>
);
