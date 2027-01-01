import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import ChatWindow from "@/components/chat/ChatWindow";

export const metadata = {
  title: "AI Assistant",
  description: "Chat with Campus Knowledge AI grounded in college documents.",
};

function ChatLoadingFallback() {
  return (
    <div className="flex h-[calc(100dvh-4rem)] items-center justify-center bg-background text-sm text-muted">
      <Loader2 className="mr-2 h-4 w-4 animate-spin text-accent" aria-hidden="true" />
      Loading assistant...
    </div>
  );
}

/**
 * AI Assistant route. Wraps ChatWindow in Suspense because it reads
 * optional query parameters (`?q=...`) with useSearchParams().
 */
export default function ChatPage() {
  return (
    <Suspense fallback={<ChatLoadingFallback />}>
      <ChatWindow />
    </Suspense>
  );
}
