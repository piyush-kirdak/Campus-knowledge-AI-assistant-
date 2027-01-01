import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import ProtectedDashboard from "@/components/dashboard/ProtectedDashboard";

function DashboardLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted">
      <Loader2
        className="mr-2 h-4 w-4 animate-spin text-accent"
        aria-hidden="true"
      />
      Verifying session...
    </div>
  );
}

/**
 * Shared protected layout for all /dashboard routes.
 * Suspense allows dynamic server-side cookie verification under Next.js Cache Components.
 */
export default function DashboardLayout({ children }) {
  return (
    <Suspense fallback={<DashboardLoadingFallback />}>
      <ProtectedDashboard>{children}</ProtectedDashboard>
    </Suspense>
  );
}
