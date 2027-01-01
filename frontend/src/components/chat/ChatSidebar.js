"use client";

import { useEffect } from "react";
import { MessageSquare, Plus, Trash2, X } from "lucide-react";
import Button from "@/components/common/Button";

/**
 * Conversation history sidebar inside the AI Chat workspace.
 * Displays as a secondary rail on xl/md screens and a slide-over drawer on mobile.
 */
export default function ChatSidebar({
  conversations = [],
  activeConversationId,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
  isMobileOpen = false,
  onCloseMobile,
}) {
  // Allow closing mobile conversation history with the Escape key
  useEffect(() => {
    if (!isMobileOpen) return;
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onCloseMobile?.();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  function handleSelect(id) {
    onSelectConversation(id);
    onCloseMobile?.();
  }

  function handleNewChat() {
    onNewChat();
    onCloseMobile?.();
  }

  const content = (
    <div className="flex h-full flex-col bg-surface/70">
      {/* Top Action */}
      <div className="flex items-center gap-2 border-b border-border p-3">
        <Button
          variant="primary"
          size="sm"
          fullWidth
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={handleNewChat}
        >
          New Chat
        </Button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close conversation history"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted transition-colors hover:text-foreground md:hidden cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-y-auto p-3">
        <p className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
          History
        </p>

        {conversations.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border px-3 py-6 text-center">
            <MessageSquare
              className="mx-auto h-5 w-5 text-muted/70"
              aria-hidden="true"
            />
            <p className="mt-2 text-xs text-muted">
              No conversations in this session yet.
            </p>
          </div>
        ) : (
          <ul className="space-y-1">
            {conversations.map((conversation) => {
              const isActive = conversation.id === activeConversationId;
              return (
                <li
                  key={conversation.id}
                  className={`group flex items-center gap-1 rounded-lg transition-colors ${
                    isActive
                      ? "bg-accent-soft text-accent"
                      : "text-foreground-secondary hover:bg-surface-hover hover:text-foreground"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelect(conversation.id)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-2 text-left text-xs font-medium cursor-pointer"
                  >
                    <MessageSquare
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isActive ? "text-accent" : "text-muted"
                      }`}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">
                        {conversation.title}
                      </span>
                      {conversation.updatedAt && (
                        <span className="block text-[10px] font-normal text-muted">
                          {conversation.updatedAt}
                        </span>
                      )}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteConversation(conversation.id)}
                    aria-label={`Delete conversation ${conversation.title}`}
                    className="mr-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted opacity-70 transition-all hover:bg-background hover:text-danger md:opacity-0 md:group-hover:opacity-100 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop / Tablet Secondary Sidebar */}
      <aside className="hidden w-56 xl:w-64 shrink-0 border-r border-border md:flex md:flex-col">
        {content}
      </aside>

      {/* Mobile Slide-Over History Drawer */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Conversation history"
        >
          <button
            type="button"
            aria-label="Close history backdrop"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px] cursor-pointer"
          />
          <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col border-r border-border bg-background shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
