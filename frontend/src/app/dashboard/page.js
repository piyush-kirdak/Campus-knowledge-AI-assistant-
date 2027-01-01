import WelcomeSection from "@/components/dashboard/WelcomeSection";
import QuickActions from "@/components/dashboard/QuickActions";
import RecentConversations from "@/components/dashboard/RecentConversations";
import PopularTopics from "@/components/dashboard/PopularTopics";

export const metadata = {
  title: "Dashboard",
  description: "Student workspace for Campus Knowledge AI.",
};

/**
 * Main Student Dashboard page.
 * Composes modular dashboard sections with a responsive two-column lower layout.
 */
export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <WelcomeSection />

      <QuickActions />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <RecentConversations />
        </div>
        <div className="xl:col-span-5">
          <PopularTopics />
        </div>
      </div>
    </div>
  );
}
