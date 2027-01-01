import { ArrowRight } from "lucide-react";
import Button from "@/components/common/Button";

/**
 * Closing call-to-action banner encouraging students to create an account.
 */
export default function CTASection() {
  return (
    <section className="bg-surface/40 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-border bg-surface-elevated px-6 py-12 text-center shadow-sm sm:px-12 sm:py-16">
          <h2 className="mx-auto max-w-xl text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Ready to find campus answers in seconds?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            Create your student account to access the AI assistant, revisit past
            conversations, and explore verified institutional policies.
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              href="/signup"
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              Get Started
            </Button>
            <Button
              href="/login"
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
            >
              Sign In
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
