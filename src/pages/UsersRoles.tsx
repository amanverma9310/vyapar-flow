import { FormEvent, useState } from "react";
import { Plus, Search, Shield, Trash2, UserCheck, UserPlus, Users, UserX } from "lucide-react";
import { Badge, Button, Card, Field, Modal, PageHeader, StatCard, Table, Tabs, Toast } from "../components/ui";
import {
  AppUser,
  INITIAL_ROLES,
  INITIAL_USERS,
  initialsOf,
  PERMISSION_LABELS,
  PermissionKey,
  RoleDef,
  useAppSession,
  useToast,
} from "../manavData";

export default function UsersRoles() {
  const { activeWorkspace, addAuditLog } = useAppSession();
  const { toast, show } = useToast();

  const [tab, setTab] = useState<"users" | "roles">("users");
  const [users, setUsers] = useState<AppUser[]>(INITIAL_USERS);
  const [roles, setRoles] = useState<RoleDef[]>(INITIAL_ROLES);

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Invite / Edit user modal
  const [userModal, setUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [uName, setUName] = useState("");
  const [uEmail, setUEmail] = useState("");
  const [uPhone, setUPhone] = useState("");
  const [uRole, setURole] = useState("Cashier");
  const [uErr, setUErr] = useState("");

  // Create custom role modal
  const [roleModal, setRoleModal] = useState(false);
  const [rName, setRName] = useState("");
  const [rDesc, setRDesc] = useState("");
  const [rErr, setRErr] = useState("");

  const filteredUsers = users.filter(u => {
    const matchText = (u.name + " " + u.email + " " + u.role).toLowerCase().includes(query.toLowerCase());
    const matchRole = roleFilter === "All" || u.role === roleFilter;
    const matchStatus = statusFilter === "All" || u.status === statusFilter;
    return matchText && matchRole && matchStatus;
  });

  const openInvite = () => {
    setEditingUser(null);
    setUName("");
    setUEmail("");
    setUPhone("");
    setURole(roles[2]?.name || "Cashier");
    setUErr("");
    setUserModal(true);
  };

  const openEdit = (u: AppUser) => {
    setEditingUser(u);
    setUName(u.name);
    setUEmail(u.email);
    setUPhone(u.phone);
    setURole(u.role);
    setUErr("");
    setUserModal(true);
  };

  const saveUser = (e: FormEvent) => {
    e.preventDefault();
    if (uName.trim().length < 2) return setUErr("Full name is required.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(uEmail.trim())) return setUErr("Enter a valid email address.");

    if (editingUser) {
      setUsers(prev => prev.map(u => (u.id === editingUser.id ? { ...u, name: uName.trim(), email: uEmail.trim(), phone: uPhone.trim(), role: uRole } : u)));
      addAuditLog("Updated user role/profile", `${uName.trim()} (${uRole})`, "Info");
      show(`Updated ${uName.trim()}.`);
    } else {
      const next: AppUser = {
        id: "u-" + Date.now(),
        name: uName.trim(),
        email: uEmail.trim(),
        phone: uPhone.trim() || "—",
        role: uRole,
        workspace: activeWorkspace.name,
        status: "Invited",
        lastLogin: "Never",
      };
      setUsers(prev => [next, ...prev]);
      addAuditLog("Invited new user", `${next.name} (${next.role})`, "Success");
      show(`Invitation sent to ${next.email}.`);
    }
    setUserModal(false);
  };

  const toggleStatus = (u: AppUser) => {
    const nextStatus: AppUser["status"] = u.status === "Suspended" ? "Active" : "Suspended";
    setUsers(prev => prev.map(x => (x.id === u.id ? { ...x, status: nextStatus } : x)));
    addAuditLog(nextStatus === "Suspended" ? "Suspended user" : "Activated user", u.name, nextStatus === "Suspended" ? "Warning" : "Success");
    show(`${u.name} is now ${nextStatus}.`);
  };

  const removeUser = (u: AppUser) => {
    if (!window.confirm(`Remove ${u.name} from ${activeWorkspace.name}?`)) return;
    setUsers(prev => prev.filter(x => x.id !== u.id));
    addAuditLog("Removed user account", u.name, "Warning");
    show(`${u.name} removed.`);
  };

  const togglePermission = (roleId: string, perm: PermissionKey) => {
    setRoles(prev =>
      prev.map(r => {
        if (r.id !== roleId) return r;
        if (r.name === "Owner") return r;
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
      description: rDesc.trim() || "Custom business role.",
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

  const toneFor = (s: AppUser["status"]): "ok" | "warn" | "danger" =>
    s === "Active" ? "ok" : s === "Invited" ? "warn" : "danger";

  return (
    <>
      <PageHeader
        title="User & Role Management"
        text={`Control user access and role permissions for ${activeWorkspace.name}.`}
        action={
          tab === "users" ? (
            <Button onClick={openInvite}><UserPlus size={16} /> Invite user</Button>
          ) : (
            <Button onClick={() => setRoleModal(true)}><Plus size={16} /> Custom role</Button>
          )
        }
      />

      <div className="grid stats">
        <StatCard label="Total users" value={String(users.length)} note="In current workspace" />
        <StatCard label="Active accounts" value={String(users.filter(u => u.status === "Active").length)} note="Can sign in now" />
        <StatCard label="Pending invites" value={String(users.filter(u => u.status === "Invited").length)} note="Awaiting acceptance" />
        <StatCard label="Defined roles" value={String(roles.length)} note="RBAC permission groups" />
      </div>

      <Tabs
        items={[
          { key: "users", label: "Users", icon: <Users size={15} /> },
          { key: "roles", label: "Roles & Permissions Matrix", icon: <Shield size={15} /> },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "users" && (
        <Card>
          <div className="filters">
            <div className="search-box">
              <Search size={16} />
              <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by name, email, or role..." />
            </div>
            <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} aria-label="Filter by role">
              <option value="All">All roles</option>
              {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
            </select>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} aria-label="Filter by status">
              <option value="All">All statuses</option>
              <option value="Active">Active</option>
              <option value="Invited">Invited</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>

          {filteredUsers.length === 0 ? (
            <div className="empty-state">
              <Users size={26} />
              <strong>No users match your filters</strong>
              <span>Adjust your search query or invite a new team member.</span>
            </div>
          ) : (
            <Table
              head={["User", "Contact", "Role", "Status", "Last login", "Actions"]}
              rows={filteredUsers.map(u => [
                <div key={u.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span className="avatar avatar-sm avatar-teal">{initialsOf(u.name)}</span>
                  <div><strong>{u.name}</strong><div className="muted" style={{ fontSize: 12 }}>{u.email}</div></div>
                </div>,
                u.phone,
                <Badge key={u.id + "r"} tone="info">{u.role}</Badge>,
                <Badge key={u.id + "s"} tone={toneFor(u.status)}>{u.status}</Badge>,
                <span key={u.id + "l"} className="muted">{u.lastLogin}</span>,
                <div key={u.id + "a"} style={{ display: "flex", gap: 4 }}>
                  <Button variant="ghost" size="sm" onClick={() => openEdit(u)}>Edit</Button>
                  <Button variant="ghost" size="sm" onClick={() => toggleStatus(u)} title={u.status === "Suspended" ? "Activate" : "Suspend"}>
                    {u.status === "Suspended" ? <UserCheck size={14} /> : <UserX size={14} />}
                  </Button>
                  {u.role !== "Owner" && (
                    <Button variant="ghost" size="sm" onClick={() => removeUser(u)} title="Remove user" aria-label={`Remove ${u.name}`}>
                      <Trash2 size={14} color="var(--critical)" />
                    </Button>
                  )}
                </div>,
              ])}
            />
          )}
        </Card>
      )}

      {tab === "roles" && (
        <div className="grid">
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
        </div>
      )}

      <Modal open={userModal} title={editingUser ? "Edit User" : "Invite New User"} onClose={() => setUserModal(false)}>
        <form onSubmit={saveUser} style={{ display: "grid", gap: 14 }}>
          {uErr && <div className="alert danger" style={{ marginBottom: 0 }}>{uErr}</div>}
          <Field label="Full name *">
            <input type="text" value={uName} onChange={e => setUName(e.target.value)} placeholder="e.g. Meet Joshi" />
          </Field>
          <div className="form-grid">
            <Field label="Email address *">
              <input type="email" value={uEmail} onChange={e => setUEmail(e.target.value)} placeholder="user@business.in" />
            </Field>
            <Field label="Phone number">
              <input type="tel" value={uPhone} onChange={e => setUPhone(e.target.value)} placeholder="+91 98250 00000" />
            </Field>
          </div>
          <Field label="Assigned role">
            <select value={uRole} onChange={e => setURole(e.target.value)}>
              {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
            </select>
          </Field>
          <div className="form-actions">
            <Button variant="ghost" onClick={() => setUserModal(false)}>Cancel</Button>
            <Button type="submit">{editingUser ? "Save changes" : "Send invite"}</Button>
          </div>
        </form>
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
