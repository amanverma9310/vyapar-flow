import { FormEvent, useState } from "react";
import { Building2, FileText, Save, SlidersHorizontal } from "lucide-react";
import { Badge, Button, Card, Field, PageHeader, Tabs, Toast } from "../components/ui";
import { BusinessSettingsData, INITIAL_SETTINGS, useAppSession, useToast } from "../manavData";

export default function BusinessSettings() {
  const { activeWorkspace, addAuditLog } = useAppSession();
  const { toast, show } = useToast();

  const [tab, setTab] = useState<"profile" | "invoice" | "prefs">("profile");
  const [form, setForm] = useState<BusinessSettingsData>(() => {
    try {
      const saved = localStorage.getItem("vf_business_settings");
      return saved ? (JSON.parse(saved) as BusinessSettingsData) : { ...INITIAL_SETTINGS, businessName: activeWorkspace.name };
    } catch {
      return { ...INITIAL_SETTINGS, businessName: activeWorkspace.name };
    }
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = <K extends keyof BusinessSettingsData>(key: K, value: BusinessSettingsData[K]) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.businessName.trim().length < 2) errs.businessName = "Business name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = "Enter a valid email address.";
    if (form.gstEnabled && form.gstin.trim() && form.gstin.trim().length !== 15) errs.gstin = "GSTIN must be 15 characters.";
    if (form.lowStockThreshold < 1) errs.lowStockThreshold = "Must be at least 1 unit.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      show("Please fix the highlighted fields.", "error");
      return;
    }

    localStorage.setItem("vf_business_settings", JSON.stringify(form));
    addAuditLog("Updated business settings", form.businessName, "Success");
    show("Business settings saved.");
  };

  const sampleInvoiceNo = `${form.invoicePrefix}${form.nextInvoiceNo}`;

  return (
    <>
      <PageHeader
        title="Business Settings"
        text="Manage business profile, GST invoice details, and operational preferences."
        action={<Button onClick={handleSave}><Save size={16} /> Save changes</Button>}
      />

      <Tabs
        items={[
          { key: "profile", label: "Business Profile", icon: <Building2 size={15} /> },
          { key: "invoice", label: "Invoice & Tax", icon: <FileText size={15} /> },
          { key: "prefs", label: "Preferences & Alerts", icon: <SlidersHorizontal size={15} /> },
        ]}
        active={tab}
        onChange={setTab}
      />

      <form onSubmit={handleSave}>
        {tab === "profile" && (
          <Card title="Profile Information">
            <div className="form-grid">
              <Field label="Display business name *" error={errors.businessName}>
                <input type="text" value={form.businessName} onChange={e => update("businessName", e.target.value)} />
              </Field>
              <Field label="Registered legal name">
                <input type="text" value={form.legalName} onChange={e => update("legalName", e.target.value)} />
              </Field>
              <Field label="Business category">
                <select value={form.category} onChange={e => update("category", e.target.value)}>
                  <option>Retail Shop</option>
                  <option>Wholesaler</option>
                  <option>Distributor</option>
                  <option>Small Manufacturer</option>
                </select>
              </Field>
              <Field label="GSTIN" error={errors.gstin} hint="15-character Indian GST number">
                <input type="text" value={form.gstin} onChange={e => update("gstin", e.target.value.toUpperCase())} maxLength={15} />
              </Field>
              <Field label="Contact email *" error={errors.email}>
                <input type="email" value={form.email} onChange={e => update("email", e.target.value)} />
              </Field>
              <Field label="Phone number">
                <input type="tel" value={form.phone} onChange={e => update("phone", e.target.value)} />
              </Field>
              <Field label="Street address" full>
                <input type="text" value={form.address} onChange={e => update("address", e.target.value)} />
              </Field>
              <Field label="City">
                <input type="text" value={form.city} onChange={e => update("city", e.target.value)} />
              </Field>
              <Field label="State">
                <input type="text" value={form.state} onChange={e => update("state", e.target.value)} />
              </Field>
              <Field label="PIN code">
                <input type="text" value={form.pincode} onChange={e => update("pincode", e.target.value)} maxLength={6} />
              </Field>
            </div>
            <div className="form-actions">
              <Button type="submit"><Save size={15} /> Save profile</Button>
            </div>
          </Card>
        )}

        {tab === "invoice" && (
          <div className="grid two">
            <Card title="Invoice & Tax Configuration">
              <div className="form-grid">
                <Field label="Invoice prefix">
                  <input type="text" value={form.invoicePrefix} onChange={e => update("invoicePrefix", e.target.value.toUpperCase())} />
                </Field>
                <Field label="Next invoice number">
                  <input type="number" min={1} value={form.nextInvoiceNo} onChange={e => update("nextInvoiceNo", Number(e.target.value) || 1)} />
                </Field>
                <Field label="Default GST rate (%)">
                  <select value={form.defaultGst} onChange={e => update("defaultGst", Number(e.target.value))}>
                    <option value={0}>0% (Exempt)</option>
                    <option value={5}>5%</option>
                    <option value={12}>12%</option>
                    <option value={18}>18%</option>
                    <option value={28}>28%</option>
                  </select>
                </Field>
                <Field label="GST billing status">
                  <label className="switch" style={{ paddingTop: 6 }}>
                    <input type="checkbox" checked={form.gstEnabled} onChange={e => update("gstEnabled", e.target.checked)} />
                    <span className="switch-track" />
                    <span>{form.gstEnabled ? "GST enabled" : "Non-GST billing"}</span>
                  </label>
                </Field>
                <Field label="Invoice terms &amp; conditions" full>
                  <textarea value={form.terms} onChange={e => update("terms", e.target.value)} />
                </Field>
              </div>
              <div className="form-actions">
                <Button type="submit"><Save size={15} /> Save invoice settings</Button>
              </div>
            </Card>

            <Card title="Live Invoice Header Preview" action={<Badge tone="info">{sampleInvoiceNo}</Badge>}>
              <div className="invoice-preview">
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <strong style={{ fontSize: 16, color: "var(--teal)" }}>{form.businessName || "Your Business"}</strong>
                    <div className="muted">{form.address}, {form.city}, {form.state} - {form.pincode}</div>
                    <div className="muted">{form.phone} · {form.email}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <strong style={{ color: "var(--teal)" }}>{form.gstEnabled ? "TAX INVOICE" : "BILL OF SUPPLY"}</strong>
                    <div className="muted">No: {sampleInvoiceNo}</div>
                    {form.gstEnabled && <div className="muted">GSTIN: {form.gstin || "Not set"}</div>}
                  </div>
                </div>
                <div style={{ borderTop: "1px solid var(--line)", paddingTop: 10, display: "flex", justifyContent: "space-between" }}>
                  <span>Sample Item (5 × ₹150)</span>
                  <strong>₹750.00</strong>
                </div>
                {form.gstEnabled && (
                  <div style={{ display: "flex", justifyContent: "space-between" }} className="muted">
                    <span>GST ({form.defaultGst}%)</span>
                    <span>₹{((750 * form.defaultGst) / 100).toFixed(2)}</span>
                  </div>
                )}
                <div style={{ borderTop: "1px solid var(--line)", paddingTop: 8, display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                  <span>Total</span>
                  <span style={{ color: "var(--teal)" }}>
                    ₹{(form.gstEnabled ? 750 * (1 + form.defaultGst / 100) : 750).toFixed(2)}
                  </span>
                </div>
                <small className="muted" style={{ borderTop: "1px solid var(--line)", paddingTop: 8 }}>{form.terms}</small>
              </div>
            </Card>
          </div>
        )}

        {tab === "prefs" && (
          <Card title="Operational Preferences & Notifications">
            <div className="form-grid" style={{ marginBottom: 16 }}>
              <Field label="Currency">
                <select value={form.currency} onChange={e => update("currency", e.target.value as "INR" | "USD")}>
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </Field>
              <Field label="Financial year">
                <select value={form.financialYear} onChange={e => update("financialYear", e.target.value as BusinessSettingsData["financialYear"])}>
                  <option value="April – March">April – March</option>
                  <option value="January – December">January – December</option>
                </select>
              </Field>
              <Field label="Default low-stock threshold" error={errors.lowStockThreshold}>
                <input type="number" min={1} value={form.lowStockThreshold} onChange={e => update("lowStockThreshold", Number(e.target.value) || 0)} />
              </Field>
            </div>

            <div style={{ borderTop: "1px solid var(--line)", paddingTop: 8 }}>
              <div className="setting-row">
                <div><strong>Email alerts</strong><div className="muted" style={{ fontSize: 13 }}>Receive low stock and payment overdue summaries.</div></div>
                <label className="switch">
                  <input type="checkbox" checked={form.emailAlerts} onChange={e => update("emailAlerts", e.target.checked)} />
                  <span className="switch-track" />
                </label>
              </div>
              <div className="setting-row">
                <div><strong>Automatic daily backup</strong><div className="muted" style={{ fontSize: 13 }}>Schedule nightly snapshot of business records.</div></div>
                <label className="switch">
                  <input type="checkbox" checked={form.autoBackup} onChange={e => update("autoBackup", e.target.checked)} />
                  <span className="switch-track" />
                </label>
              </div>
            </div>

            <div className="form-actions">
              <Button type="submit"><Save size={15} /> Save preferences</Button>
            </div>
          </Card>
        )}
      </form>

      <Toast message={toast?.message ?? null} tone={toast?.tone} />
    </>
  );
}
