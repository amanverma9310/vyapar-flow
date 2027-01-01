import { Dispatch, SetStateAction, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Badge, Button, Card, PageHeader } from "../components/ui";
import { Alert } from "../data";

export default function Notifications() {
  const { alerts, setAlerts } = useOutletContext<{ alerts: Alert[]; setAlerts: Dispatch<SetStateAction<Alert[]>> }>();
  const [filter, setFilter] = useState("All");
  const list = alerts.filter(a => filter === "All" || a.type === filter);
  const read = (id?: number) => setAlerts(all => all.map(a => !id || a.id === id ? { ...a, read: true } : a));
  return (<>
    <PageHeader title="Notifications & alerts" text="Low stock, pending payments and recent activity."
      action={<Button onClick={() => read()}>Mark all as read</Button>} />
    <div className="filters">{["All", "Stock", "Payment", "Activity"].map(f =>
      <Button key={f} variant={filter === f ? "primary" : "ghost"} onClick={() => setFilter(f)}>{f}</Button>)}</div>
    <Card>{list.map(a =>
      <div key={a.id} className={`alert ${a.tone}`}>
        <b>{a.title} {!a.read && <Badge tone={a.tone}>New</Badge>}</b><span>{a.detail}</span>
        {!a.read && <Button variant="ghost" onClick={() => read(a.id)}>Mark as read</Button>}
      </div>)}
    </Card>
  </>);
}
