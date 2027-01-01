// Agreed routes. Each owner replaces the placeholder for their own path in main.tsx.
const S = "Sarika Mam", N = "Neethu Mam", M = "Manav Chotai Sir";
export const groups = {
  Sales: [["sales", "Sales & orders", N], ["billing", "Billing & invoices", N], ["payments", "Payments", N], ["transactions", "Transaction history", N]],
  Products: [["products", "Products", S], ["categories", "Categories", S], ["inventory", "Inventory", S], ["stock-adjustments", "Stock adjustments", S], ["purchases", "Purchases", S], ["suppliers", "Suppliers", S]],
  Customers: [["customers", "Customers", N]],
  Settings: [["settings", "Business settings", M], ["users", "Users & roles", M], ["staff", "Staff accounts", M], ["admin", "Platform admin", M]],
};
export const account = [["login", "Login & registration", M], ["workspaces", "Switch workspace", M]];
export const pending = [...Object.values(groups).flat(), ...account];
