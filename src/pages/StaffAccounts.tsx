import { FormEvent, useState } from "react";
import { Copy, KeyRound, Plus, Search, UserCheck, UserX } from "lucide-react";
import { Badge, Button, Card, Field, Modal, PageHeader, StatCard, Table, Toast } from "../components/ui";
import { INITIAL_STAFF, initialsOf, StaffMember, useAppSession, useToast } from "../manavData";

export default function StaffAccounts() {
  const { activeWorkspace, addAuditLog } = useAppSession();
  const { toast, show } = useToast();

  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [query, setQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Add / Edit modal
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("");
  const [department, setDepartment] = useState<StaffMember["department"]>("Sales");
  const [shift, setShift] = useState<StaffMember["shift"]>("Morning");
  const [error, setError] = useState("");

  // Reset password modal
  const [resetTarget, setResetTarget] = useState<StaffMember | null>(null);
  const [tempPassword, setTempPassword] = useState("");

  const filtered = staff.filter(s => {
    const matchText = (s.name + " " + s.empId + " " + s.role + " " + s.email).toLowerCase().includes(query.toLowerCase());
    const matchDept = deptFilter === "All" || s.department === deptFilter;
    const matchStatus = statusFilter === "All" || s.status === statusFilter;
    return matchText && matchDept && matchStatus;
  });

  const openAdd = () => {
    setEditing(null);
    setName("");
    setEmail("");
    setPhone("");
    setRole("Sales Executive");
    setDepartment("Sales");
    setShift("Morning");
    setError("");
    setOpen(true);
  };

  const openEdit = (s: StaffMember) => {
    setEditing(s);
    setName(s.name);
    setEmail(s.email);
    setPhone(s.phone);
    setRole(s.role);
    setDepartment(s.department);
    setShift(s.shift);
    setError("");
    setOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Staff name is required.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Enter a valid email address.");

    if (editing) {
      setStaff(prev => prev.map(s => (s.id === editing.id ? { ...s, name: name.trim(), email: email.trim(), phone: phone.trim(), role: role.trim(), department, shift } : s)));
      addAuditLog("Updated staff profile", name.trim(), "Info");
      show(`Updated ${name.trim()}.`);
    } else {
      const nextNum = 101 + staff.length;
      const item: StaffMember = {
        id: "s-" + Date.now(),
        empId: `VF-${nextNum}`,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || "—",
        role: role.trim() || "Staff Member",
        department,
        shift,
        status: "Active",
        joined: new Date().toISOString().slice(0, 10),
      };
      setStaff(prev => [item, ...prev]);
      addAuditLog("Added staff account", `${item.name} (${item.empId})`, "Success");
      show(`Added ${item.name} (${item.empId}).`);
    }
    setOpen(false);
  };

  const toggleActive = (s: StaffMember) => {
    const next: StaffMember["status"] = s.status === "Inactive" ? "Active" : "Inactive";
    setStaff(prev => prev.map(x => (x.id === s.id ? { ...x, status: next } : x)));
    addAuditLog(next === "Inactive" ? "Deactivated staff account" : "Reactivated staff account", s.name, next === "Inactive" ? "Warning" : "Success");
    show(`${s.name} marked as ${next}.`);
  };

  const triggerReset = (s: StaffMember) => {
    const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
    setTempPassword(`VF@${rand}`);
    setResetTarget(s);
  };

  const copyPw = async () => {
    try {
      await navigator.clipboard.writeText(tempPassword);
      show("Temporary password copied.");
    } catch {
      show("Select and copy the temporary password manually.", "error");
    }
  };

  const toneFor = (s: StaffMember["status"]): "ok" | "warn" | "danger" =>
    s === "Active" ? "ok" : s === "On Leave" ? "warn" : "danger";

  return (
    <>
      <PageHeader
        title="Staff Account Management"
        text={`Manage employee profiles, shifts, departments, and account access for ${activeWorkspace.name}.`}
        action={<Button onClick={openAdd}><Plus size={16} /> Add staff</Button>}
      />

      <div className="grid stats">
        <StatCard label="Total staff" value={String(staff.length)} note="Registered employees" />
        <StatCard label="Active on duty" value={String(staff.filter(s => s.status === "Active").length)} note="Enabled accounts" />
        <StatCard label="On leave" value={String(staff.filter(s => s.status === "On Leave").length)} note="Temporarily away" />
        <StatCard label="Inactive" value={String(staff.filter(s => s.status === "Inactive").length)} note="Login disabled" down />
      </div>

      <Card>
        <div className="filters">
          <div className="search-box">
            <Search size={16} />
            <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name, ID, role, or email..." />
          </div>
          <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} aria-label="Filter by department">
            <option value="All">All departments</option>
            <option value="Sales">Sales</option>
            <option value="Inventory">Inventory</option>
            <option value="Accounts">Accounts</option>
            <option value="Admin">Admin</option>
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} aria-label="Filter by status">
            <option value="All">All statuses</option>
            <option value="Active">Active</option>
            <option value="On Leave">On Leave</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <strong>No staff accounts match your filters</strong>
            <span>Try resetting filters or add a new staff member.</span>
          </div>
        ) : (
          <Table
            head={["Employee", "ID", "Department", "Shift", "Joined", "Status", "Actions"]}
            rows={filtered.map(s => [
              <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className="avatar avatar-sm avatar-info">{initialsOf(s.name)}</span>
                <div>
                  <strong>{s.name}</strong>
                  <div className="muted" style={{ fontSize: 12 }}>{s.role} · {s.phone}</div>
                </div>
              </div>,
              <code key={s.id + "id"} style={{ fontSize: 12, color: "var(--teal)", fontWeight: 600 }}>{s.empId}</code>,
              s.department,
              <Badge key={s.id + "sh"} tone="info">{s.shift}</Badge>,
              <span key={s.id + "j"} className="muted">{s.joined}</span>,
              <Badge key={s.id + "st"} tone={toneFor(s.status)}>{s.status}</Badge>,
              <div key={s.id + "ac"} style={{ display: "flex", gap: 4 }}>
                <Button variant="ghost" size="sm" onClick={() => openEdit(s)}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => triggerReset(s)} title="Reset password">
                  <KeyRound size={14} />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => toggleActive(s)} title={s.status === "Inactive" ? "Activate" : "Deactivate"}>
                  {s.status === "Inactive" ? <UserCheck size={14} /> : <UserX size={14} />}
                </Button>
              </div>,
            ])}
          />
        )}
      </Card>

      <Modal open={open} title={editing ? "Edit Staff Account" : "Add Staff Account"} onClose={() => setOpen(false)}>
        <form onSubmit={handleSave} style={{ display: "grid", gap: 14 }}>
          {error && <div className="alert danger" style={{ marginBottom: 0 }}>{error}</div>}
          <Field label="Full name *">
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Priya Shah" />
          </Field>
          <div className="form-grid">
            <Field label="Email *">
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="staff@business.in" />
            </Field>
            <Field label="Phone">
              <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98250 00000" />
            </Field>
          </div>
          <div className="form-grid">
            <Field label="Job title / role">
              <input type="text" value={role} onChange={e => setRole(e.target.value)} placeholder="Billing Cashier" />
            </Field>
            <Field label="Department">
              <select value={department} onChange={e => setDepartment(e.target.value as StaffMember["department"])}>
                <option value="Sales">Sales</option>
                <option value="Inventory">Inventory</option>
                <option value="Accounts">Accounts</option>
                <option value="Admin">Admin</option>
              </select>
            </Field>
          </div>
          <Field label="Assigned shift">
            <select value={shift} onChange={e => setShift(e.target.value as StaffMember["shift"])}>
              <option value="Morning">Morning (9 AM – 5 PM)</option>
              <option value="Evening">Evening (1 PM – 9 PM)</option>
              <option value="Full Day">Full Day (9 AM – 9 PM)</option>
            </select>
          </Field>
          <div className="form-actions">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? "Save changes" : "Create staff account"}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!resetTarget} title="Reset Staff Password" onClose={() => setResetTarget(null)}>
        {resetTarget && (
          <div style={{ display: "grid", gap: 14 }}>
            <p className="muted" style={{ fontSize: 13 }}>
              A temporary password has been generated for <strong>{resetTarget.name}</strong> ({resetTarget.empId}). Share it securely and require a change on next login.
            </p>
            <div style={{ display: "flex", gap: 8, alignItems: "center", background: "var(--mint)", border: "1px solid var(--line)", padding: "12px 14px", borderRadius: 10 }}>
              <code style={{ fontSize: 18, fontWeight: 700, letterSpacing: "0.06em", color: "var(--teal)", flex: 1 }}>{tempPassword}</code>
              <Button variant="ghost" size="sm" onClick={copyPw}><Copy size={14} /> Copy</Button>
            </div>
            <div className="form-actions">
              <Button onClick={() => { addAuditLog("Reset staff password", resetTarget.name, "Warning"); setResetTarget(null); show("Password reset recorded."); }}>Done</Button>
            </div>
          </div>
        )}
      </Modal>

      <Toast message={toast?.message ?? null} tone={toast?.tone} />
    </>
  );
}
