import { FormEvent, useState } from "react";
import { Check, Copy, KeyRound, Plus, Search, Shield, Trash2, UserCheck, UserPlus, Users, UserX, X } from "lucide-react";
import { Badge, Button, Card, Field, Modal, PageHeader, StatCard, Table, Tabs, Toast } from "../components/ui";
import {
  INITIAL_ROLES,
  initialsOf,
  PERMISSION_LABELS,
  PermissionKey,
  RoleDef,
  UnifiedMember,
  useAppSession,
  useToast,
} from "../manavData";

export default function UsersRoles() {
  const { members, setMembers, addAuditLog } = useAppSession();
  const { toast, show } = useToast();

  const [tab, setTab] = useState<"members" | "roles">("members");
  const [roles, setRoles] = useState<RoleDef[]>(INITIAL_ROLES);

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Add / Edit / Approve member modal
  const [memberModal, setMemberModal] = useState(false);
  const [editing, setEditing] = useState<UnifiedMember | null>(null);
  const [approving, setApproving] = useState(false);
  const [mName, setMName] = useState("");
  const [mEmail, setMEmail] = useState("");
  const [mPhone, setMPhone] = useState("");
  const [mRole, setMRole] = useState("Cashier");
  const [mDept, setMDept] = useState<UnifiedMember["department"]>("Sales");
  const [mShift, setMShift] = useState<UnifiedMember["shift"]>("Morning");
  const [mStatus, setMStatus] = useState<UnifiedMember["status"]>("Active");
  const [mErr, setMErr] = useState("");

  // Reset password modal
  const [resetTarget, setResetTarget] = useState<UnifiedMember | null>(null);
  const [tempPassword, setTempPassword] = useState("");

  // Create custom role modal
  const [roleModal, setRoleModal] = useState(false);
  const [rName, setRName] = useState("");
  const [rDesc, setRDesc] = useState("");
  const [rErr, setRErr] = useState("");

  const pendingRequests = members.filter(m => m.status === "Pending");

  const filtered = members.filter(m => {
    const matchText = (m.name + " " + m.empId + " " + m.email + " " + m.role).toLowerCase().includes(query.toLowerCase());
    const matchRole = roleFilter === "All" || m.role === roleFilter;
    const matchDept = deptFilter === "All" || m.department === deptFilter;
    const matchStatus = statusFilter === "All" || m.status === statusFilter;
    return matchText && matchRole && matchDept && matchStatus;
  });

  const openAdd = () => {
    setEditing(null);
    setApproving(false);
    setMName("");
    setMEmail("");
    setMPhone("");
    setMRole(roles[2]?.name || "Cashier");
    setMDept("Sales");
    setMShift("Morning");
    setMStatus("Active");
    setMErr("");
    setMemberModal(true);
  };

  const openEdit = (m: UnifiedMember, isApprove = false) => {
    setEditing(m);
    setApproving(isApprove);
    setMName(m.name);
    setMEmail(m.email);
    setMPhone(m.phone);
    setMRole(m.role);
    setMDept(m.department);
    setMShift(m.shift);
    setMStatus(isApprove ? "Active" : m.status);
    setMErr("");
    setMemberModal(true);
  };

  const saveMember = (e: FormEvent) => {
    e.preventDefault();
    if (mName.trim().length < 2) return setMErr("Full name is required.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mEmail.trim())) return setMErr("Enter a valid email address.");

    if (editing) {
      setMembers(prev =>
        prev.map(m =>
          m.id === editing.id
            ? {
                ...m,
                name: mName.trim(),
                email: mEmail.trim(),
                phone: mPhone.trim() || "-",
                role: mRole,
                department: mDept,
                shift: mShift,
                status: approving ? "Active" : mStatus,
              }
            : m
        )
      );
      if (approving) {
        addAuditLog("Approved signup request", `${mName.trim()} -> ${mRole} (${mDept})`, "Success");
        show(`${mName.trim()} approved for ${mDept} (${mRole}).`);
      } else {
        addAuditLog("Updated user/staff account", `${mName.trim()} (${mRole})`, "Info");
        show(`Updated ${mName.trim()}.`);
      }
    } else {
      const next: UnifiedMember = {
        id: "m-" + Date.now(),
        empId: `VF-${100 + members.length}`,
        name: mName.trim(),
        email: mEmail.trim(),
        phone: mPhone.trim() || "-",
        role: mRole,
        department: mDept,
        shift: mShift,
        status: mStatus,
        joined: new Date().toISOString().slice(0, 10),
      };
      setMembers(prev => [next, ...prev]);
      addAuditLog("Added user/staff account", `${next.name} (${next.empId}, ${next.role})`, "Success");
      show(`Added ${next.name} (${next.empId}).`);
    }
    setMemberModal(false);
    setApproving(false);
  };

  const rejectRequest = (m: UnifiedMember) => {
    if (!window.confirm(`Reject signup request from ${m.name} (${m.email})?`)) return;
    setMembers(prev => prev.filter(x => x.id !== m.id));
    addAuditLog("Rejected signup request", `${m.name} (${m.email})`, "Warning");
    show(`Rejected request from ${m.name}.`);
  };

  const toggleStatus = (m: UnifiedMember) => {
    const nextStatus: UnifiedMember["status"] = m.status === "Suspended" ? "Active" : "Suspended";
    setMembers(prev => prev.map(x => (x.id === m.id ? { ...x, status: nextStatus } : x)));
    addAuditLog(nextStatus === "Suspended" ? "Suspended account" : "Activated account", m.name, nextStatus === "Suspended" ? "Warning" : "Success");
    show(`${m.name} is now ${nextStatus}.`);
  };

  const removeMember = (m: UnifiedMember) => {
    if (!window.confirm(`Remove ${m.name} (${m.empId}) from your shop?`)) return;
    setMembers(prev => prev.filter(x => x.id !== m.id));
    addAuditLog("Removed user/staff account", m.name, "Warning");
    show(`${m.name} removed.`);
  };

  const triggerReset = (m: UnifiedMember) => {
    const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
    setTempPassword(`VF@${rand}`);
    setResetTarget(m);
  };

  const copyPw = async () => {
    try {
      await navigator.clipboard.writeText(tempPassword);
      show("Temporary password copied.");
    } catch {
      show("Select and copy the temporary password manually.", "error");
    }
  };

  const togglePermission = (roleId: string, perm: PermissionKey) => {
    setRoles(prev =>
      prev.map(r => {
        if (r.id !== roleId || r.name === "Owner") return r;
        return { ...r, permissions: { ...r.permissions, [perm]: !r.permissions[perm] } };
      })
    );
    show("Role permission updated.");
  };

  const createRole = (e: FormEvent) => {
    e.preventDefault();
    if (rName.trim().length < 2) return setRErr("Role name is required.");
    if (roles.some(r => r.name.toLowerCase() === rName.trim().toLowerCase())) return setRErr("Role already exists.");
    const newRole: RoleDef = {
      id: "r-" + Date.now(),
      name: rName.trim(),
      description: rDesc.trim() || "Custom shop role.",
      permissions: {
        dashboard: true, inventory: false, purchases: false, sales: false,
        billing: false, payments: false, reports: false, users: false, settings: false,
      },
    };
    setRoles(prev => [...prev, newRole]);
    addAuditLog("Created custom role", newRole.name, "Success");
    setRName("");
    setRDesc("");
    setRErr("");
    setRoleModal(false);
    show(`Role "${newRole.name}" created.`);
  };

  const toneFor = (s: UnifiedMember["status"]): "ok" | "warn" | "info" | "danger" =>
    s === "Active" ? "ok" : s === "Pending" || s === "On Leave" ? "warn" : s === "Invited" ? "info" : "danger";

  return (
    <>
      <PageHeader
        title="Users, Staff & Roles"
        text="Approve signup requests, assign departments & roles, and manage all accounts in one place."
        action={
          tab === "members" ? (
            <Button onClick={openAdd}><UserPlus size={16} /> Add member</Button>
          ) : (
            <Button onClick={() => setRoleModal(true)}><Plus size={16} /> Custom role</Button>
          )
        }
      />

      <div className="grid stats">
        <StatCard label="Total accounts" value={String(members.length)} note="Users & staff combined" />
        <StatCard label="Active" value={String(members.filter(m => m.status === "Active").length)} note="Can sign in now" />
        <StatCard label="Pending approvals" value={String(pendingRequests.length)} note="Awaiting Owner review" down={pendingRequests.length > 0} />
        <StatCard label="Defined roles" value={String(roles.length)} note="RBAC permission groups" />
      </div>

      {/* Pending Signup Requests Card (Visible to Owner whenever requests exist) */}
      {pendingRequests.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <Card
            title={`Pending Signup Requests (${pendingRequests.length})`}
            action={<Badge tone="warn">Action Required</Badge>}
          >
            <p className="muted" style={{ fontSize: 13, marginBottom: 10 }}>
              These users cannot sign in until you approve their request and assign their role and department.
            </p>
            <Table
              head={["Applicant", "Email", "Requested On", "Decision"]}
              rows={pendingRequests.map(req => [
                <div key={req.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="avatar avatar-sm" style={{ background: "var(--pending)" }}>{initialsOf(req.name)}</span>
                  <strong>{req.name}</strong>
                </div>,
                req.email,
                <span key={req.id + "d"} className="muted">{req.joined}</span>,
                <div key={req.id + "act"} style={{ display: "flex", gap: 6 }}>
                  <Button size="sm" onClick={() => openEdit(req, true)}>
                    <Check size={14} /> Accept &amp; Assign
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => rejectRequest(req)}>
                    <X size={14} /> Reject
                  </Button>
                </div>,
              ])}
            />
          </Card>
        </div>
      )}

      <Tabs
        items={[
          { key: "members", label: "Users & Staff Accounts", icon: <Users size={15} /> },
          { key: "roles", label: "Roles & Permissions Matrix", icon: <Shield size={15} /> },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "members" && (
        <Card>
          <div className="filters">
            <div className="search-box">
              <Search size={16} />
              <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name, ID, email, or role..." />
            </div>
            <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} aria-label="Filter by role">
              <option value="All">All roles</option>
              {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
            </select>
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
              <option value="Pending">Pending</option>
              <option value="On Leave">On Leave</option>
              <option value="Invited">Invited</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <Users size={26} />
              <strong>No accounts match your filters</strong>
              <span>Adjust your search or add a new user/staff member.</span>
            </div>
          ) : (
            <Table
              head={["Member", "ID", "Role", "Department", "Shift", "Status", "Actions"]}
              rows={filtered.map(m => [
                <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="avatar avatar-sm avatar-teal">{initialsOf(m.name)}</span>
                  <div>
                    <strong>{m.name}</strong>
                    <div className="muted" style={{ fontSize: 12 }}>{m.email} · {m.phone}</div>
                  </div>
                </div>,
                <code key={m.id + "id"} style={{ fontSize: 12, color: "var(--teal)", fontWeight: 600 }}>{m.empId}</code>,
                <Badge key={m.id + "r"} tone="info">{m.status === "Pending" ? "Unassigned" : m.role}</Badge>,
                m.status === "Pending" ? "-" : m.department,
                m.status === "Pending" ? "-" : m.shift,
                <Badge key={m.id + "s"} tone={toneFor(m.status)}>{m.status}</Badge>,
                <div key={m.id + "a"} style={{ display: "flex", gap: 4 }}>
                  {m.status === "Pending" ? (
                    <>
                      <Button size="sm" onClick={() => openEdit(m, true)}>Approve</Button>
                      <Button variant="ghost" size="sm" onClick={() => rejectRequest(m)}>Reject</Button>
                    </>
                  ) : (
                    <>
                      <Button variant="ghost" size="sm" onClick={() => openEdit(m)}>Edit</Button>
                      <Button variant="ghost" size="sm" onClick={() => triggerReset(m)} title="Reset password">
                        <KeyRound size={14} />
                      </Button>
                      {m.role !== "Owner" && (
                        <>
                          <Button variant="ghost" size="sm" onClick={() => toggleStatus(m)} title={m.status === "Suspended" ? "Activate" : "Suspend"}>
                            {m.status === "Suspended" ? <UserCheck size={14} /> : <UserX size={14} />}
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => removeMember(m)} title="Remove account" aria-label={`Remove ${m.name}`}>
                            <Trash2 size={14} color="var(--critical)" />
                          </Button>
                        </>
                      )}
                    </>
                  )}
                </div>,
              ])}
            />
          )}
        </Card>
      )}

      {tab === "roles" && (
        <Card title="Permission Matrix" action={<Badge tone="info">Backend authorization required</Badge>}>
          <p className="muted" style={{ marginBottom: 14, fontSize: 13 }}>
            Toggle which modules each role can access. The Owner role retains full access for security.
          </p>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Role</th>
                  {PERMISSION_LABELS.map(p => <th key={p.key} style={{ textAlign: "center" }}>{p.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {roles.map(role => (
                  <tr key={role.id}>
                    <td>
                      <strong>{role.name}</strong>
                      <div className="muted" style={{ fontSize: 12, maxWidth: 220, whiteSpace: "normal" }}>{role.description}</div>
                    </td>
                    {PERMISSION_LABELS.map(p => (
                      <td key={p.key} className="check-cell">
                        <input
                          type="checkbox"
                          checked={role.permissions[p.key]}
                          disabled={role.name === "Owner"}
                          onChange={() => togglePermission(role.id, p.key)}
                          aria-label={`${role.name} ${p.label}`}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={memberModal}
        title={approving ? "Approve Request & Assign Department" : editing ? "Edit Member Account" : "Add User / Staff Account"}
        onClose={() => { setMemberModal(false); setApproving(false); }}
      >
        <form onSubmit={saveMember} style={{ display: "grid", gap: 14 }}>
          {mErr && <div className="alert danger" style={{ marginBottom: 0 }}>{mErr}</div>}
          <Field label="Full name *">
            <input type="text" value={mName} onChange={e => setMName(e.target.value)} placeholder="e.g. Priya Shah" />
          </Field>
          <div className="form-grid">
            <Field label="Email address *">
              <input type="email" value={mEmail} onChange={e => setMEmail(e.target.value)} placeholder="member@business.in" />
            </Field>
            <Field label="Phone number">
              <input type="tel" value={mPhone} onChange={e => setMPhone(e.target.value)} placeholder="+91 98250 00000" />
            </Field>
          </div>
          <div className="form-grid">
            <Field label="Assigned role">
              <select value={mRole} onChange={e => setMRole(e.target.value)}>
                {roles.filter(r => !approving || r.name !== "Owner").map(r => (
                  <option key={r.id} value={r.name}>{r.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Assigned department">
              <select value={mDept} onChange={e => setMDept(e.target.value as UnifiedMember["department"])}>
                <option value="Sales">Sales</option>
                <option value="Inventory">Inventory</option>
                <option value="Accounts">Accounts</option>
                <option value="Admin">Admin</option>
              </select>
            </Field>
          </div>
          <div className="form-grid">
            <Field label="Assigned shift">
              <select value={mShift} onChange={e => setMShift(e.target.value as UnifiedMember["shift"])}>
                <option value="Morning">Morning (9 AM - 5 PM)</option>
                <option value="Evening">Evening (1 PM - 9 PM)</option>
                <option value="Full Day">Full Day (9 AM - 9 PM)</option>
              </select>
            </Field>
            {!approving && (
              <Field label="Account status">
                <select value={mStatus} onChange={e => setMStatus(e.target.value as UnifiedMember["status"])}>
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Invited">Invited</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </Field>
            )}
          </div>
          <div className="form-actions">
            <Button variant="ghost" onClick={() => { setMemberModal(false); setApproving(false); }}>Cancel</Button>
            <Button type="submit">{approving ? "Approve & Grant Access" : editing ? "Save changes" : "Add account"}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!resetTarget} title="Reset Account Password" onClose={() => setResetTarget(null)}>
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
              <Button onClick={() => { addAuditLog("Reset account password", resetTarget.name, "Warning"); setResetTarget(null); show("Password reset recorded."); }}>Done</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={roleModal} title="Create Custom Role" onClose={() => setRoleModal(false)}>
        <form onSubmit={createRole} style={{ display: "grid", gap: 14 }}>
          {rErr && <div className="alert danger" style={{ marginBottom: 0 }}>{rErr}</div>}
          <Field label="Role name *">
            <input type="text" value={rName} onChange={e => setRName(e.target.value)} placeholder="e.g. Branch Supervisor" />
          </Field>
          <Field label="Description">
            <textarea value={rDesc} onChange={e => setRDesc(e.target.value)} placeholder="Briefly describe what this role can do." />
          </Field>
          <div className="form-actions">
            <Button variant="ghost" onClick={() => setRoleModal(false)}>Cancel</Button>
            <Button type="submit">Create role</Button>
          </div>
        </form>
      </Modal>

      <Toast message={toast?.message ?? null} tone={toast?.tone} />
    </>
  );
}
