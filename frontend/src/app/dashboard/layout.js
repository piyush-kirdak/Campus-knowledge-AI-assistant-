import DashboardShell from "@/components/dashboard/DashboardShell";

/**
 * Shared layout for all /dashboard routes.
 * Future auth protection (Auth.js session redirect) can be enforced here.
 */
export default function DashboardLayout({ children }) {
  return <DashboardShell>{children}</DashboardShell>;
}
