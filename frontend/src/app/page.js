import WelcomeCard from "@/components/WelcomeCard";
import FeatureCard from "@/components/FeatureCard";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white p-10">

      <div className="flex justify-center mb-12">
        <WelcomeCard />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        <FeatureCard
          title="Student Dashboard"
          description="Access important college information."
        />

        <FeatureCard
          title="Exam Information"
          description="Find examination rules and schedules."
        />

        <FeatureCard
          title="Placement Guidelines"
          description="Explore placement policies and opportunities."
        />

      </div>
    </main>
  );
}