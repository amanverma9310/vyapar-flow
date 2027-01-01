import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ReactNode } from "react";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import Notifications from "./pages/Notifications";
import Business from "./pages/Business";
import ComingSoon from "./pages/ComingSoon";
import Auth from "./pages/Auth";
import UsersRoles from "./pages/UsersRoles";
import BusinessSettings from "./pages/BusinessSettings";
import StaffAccounts from "./pages/StaffAccounts";
import { AppSessionProvider, useAppSession } from "./manavData";
import { pending } from "./modules";
import "./styles.css";

const IMPLEMENTED_PATHS = new Set(["login", "register", "users", "settings", "staff"]);

function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAppSession();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PublicAuth() {
  const { isAuthenticated } = useAppSession();
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <Auth />;
}

createRoot(document.getElementById("root")!).render(
  <AppSessionProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<PublicAuth />} />
        <Route path="/register" element={<PublicAuth />} />
        <Route
          element={
            <RequireAuth>
              <Layout />
            </RequireAuth>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="reports" element={<Reports />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="business" element={<Business />} />
          <Route path="users" element={<UsersRoles />} />
          <Route path="settings" element={<BusinessSettings />} />
          <Route path="staff" element={<StaffAccounts />} />
          {pending
            .filter(([path]) => !IMPLEMENTED_PATHS.has(path))
            .map(([path, title, owner]) => (
              <Route key={path} path={path} element={<ComingSoon title={title} owner={owner} />} />
            ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </AppSessionProvider>
);
