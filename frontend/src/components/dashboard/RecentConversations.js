import Link from "next/link";
import { ArrowRight, Clock, MessageSquare } from "lucide-react";
import Button from "@/components/common/Button";

/**
 * Displays recent student conversations.
 * Defaults to an honest empty state when no real conversation history is passed in.
 */
export default function RecentConversations({ conversations = [] }) {
  return (
    <section
      id="recent-conversations"
      aria-labelledby="recent-conversations-heading"
      className="scroll-mt-24 rounded-xl border border-border bg-surface-elevated shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
        <div>
          <h3
            id="recent-conversations-heading"
            className="text-sm font-semibold text-foreground"
          >
            Recent Conversations
          </h3>
          <p className="mt-0.5 text-xs text-muted">
            Pick up where you left off with the AI Assistant.
          </p>
        </div>

        <Link
          href="/dashboard/chat"
          className="inline-flex items-center gap-1 text-xs font-medium text-accent transition-colors hover:text-accent-hover"
        >
          Open chat
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {conversations.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-muted">
            <MessageSquare className="h-5 w-5" aria-hidden="true" />
          </span>
          <h4 className="mt-4 text-sm font-semibold text-foreground">
            No conversations yet
          </h4>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted">
            Ask your first question about college policies and your chat history
            will appear here.
          </p>
          <div className="mt-5">
            <Button href="/dashboard/chat" variant="primary" size="sm">
              Start New Chat
            </Button>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {conversations.map((item) => (
            <li key={item.id}>
              <Link
                href={`/dashboard/chat?id=${encodeURIComponent(item.id)}`}
                className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-surface sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface text-muted">
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {item.title}
                    </p>
                    {item.updatedAt && (
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {item.updatedAt}
                      </p>
                    )}
                  </div>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-muted"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
