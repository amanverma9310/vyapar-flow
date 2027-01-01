# VyaparFlow — Manav Chotai Sir's Module Specification

**Owner:** Manav Chotai Sir  
**Module:** User Management & Platform Administration  
**Theme:** Shop Asset Management · Modern POS · Light Mode  

---

## Assigned Pages & Routes

| Page | Route | Status | Description |
| :--- | :--- | :--- | :--- |
| Login & Registration | `/login`, `/register` | Implemented | Sign in, create business account, forgot password, demo quick-login, validation |
| Business Workspace Selection | `/workspaces` | Removed | Removed per project direction (single-shop deployment) |
| User & Role Management | `/users` | Implemented | Manage users, invite/edit/suspend users, editable RBAC permission matrix |
| Business Settings | `/settings` | Implemented | Business profile, GST/invoice preferences with live preview, operational preferences |
| Staff Account Management | `/staff` | Implemented | Staff directory, employee IDs, shifts, add/edit/reset password, activate/deactivate |
| Platform Administration | `/admin` | Removed | Removed per project direction (sold per shop, no subscription model) |

> **Shared Workflow Note:** All four developers share the same design system (`src/styles.css`, `src/components/ui.tsx`), layout shell (`src/components/Layout.tsx`), and agreed routing table (`src/modules.ts`).

---

## Final Proposed Design System

### Typography
- **Font family:** `Inter` (`400`, `500`, `600`, `700`) — used throughout the application.

### Core Surface Palette (Light Mode)
| Role | Hex | CSS Variable |
| :--- | :--- | :--- |
| Deep Teal · Sidebar and header | `#064E49` | `--teal` |
| Fresh Emerald · Buttons and active states | `#10B981` | `--emerald` |
| Mint workspace · Page background | `#EDF7F5` | `--mint` |
| Card surfaces | `#FFFFFF` | `--card` |
| Primary text | `#253431` | `--text` |
| Borders / separators | `#E5EFEC` | `--line` |

### Status Palette
| Status | Hex | CSS Variable |
| :--- | :--- | :--- |
| Success / Paid | `#16A36A` | `--success` |
| Pending | `#E8A317` | `--pending` |
| Low stock | `#F0B429` | `--low` |
| Critical stock | `#DC5555` | `--critical` |
| Information | `#4285C5` | `--info` |

---

## Security & Backend Integration Notes

- All current records in `src/manavData.ts` are realistic **sample data** persisted in `localStorage` for frontend demonstration.
- Replace mock actions with agreed REST API endpoints once backend services (Node.js/Express + PostgreSQL) are ready.
- Client-side validation and role-aware UI states are for usability only; **backend-enforced authentication, authorization, and tenant isolation remain mandatory**.
