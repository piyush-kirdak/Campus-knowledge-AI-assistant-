import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { AUTH_COOKIE_NAME, getBackendUrl } from "@/lib/authConfig";

export default async function ProtectedDashboard({ children }) {

    const cookieStore = await cookies();

    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

    // Check if JWT exists
    console.log("JWT Token Exists:", Boolean(token));

    if (!token) {
        redirect("/login");
    }

    let user = null;

    try {
        const backendUrl = getBackendUrl();

        console.log("Backend URL:", backendUrl);

        const response = await fetch(`${backendUrl}/auth/me`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
            },
            cache: "no-store",
        });

        console.log("Auth API Status:", response.status);

        if (response.ok) {
            user = await response.json();
            console.log("User verification successful");
        } else {
            console.error(
                "Authentication failed:",
                response.status,
                await response.text()
            );
        }

    } catch (error) {

        console.error("FastAPI connection error:", error.message);

    }

    if (!user) {
        redirect("/login");
    }

    return (
        <DashboardShell user={user}>
            {children}
        </DashboardShell>
    );
}