import AuthLayout from "@/components/auth/AuthLayout";
import SignupForm from "@/components/auth/SignupForm";

export const metadata = {
  title: "Create Account",
  description: "Create your Campus Knowledge AI student account.",
};

export default function SignupPage() {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join Campus Knowledge AI to get instant, source-verified college answers."
    >
      <SignupForm />
    </AuthLayout>
  );
}
