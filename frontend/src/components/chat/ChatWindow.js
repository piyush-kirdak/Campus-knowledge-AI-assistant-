"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  History,
  Plus,
  Trash2,
} from "lucide-react";
import { useChat } from "@/hooks/useChat";
import ChatSidebar from "@/components/chat/ChatSidebar";
import ChatMessage from "@/components/chat/ChatMessage";
import ChatInput from "@/components/chat/ChatInput";
import TypingIndicator from "@/components/chat/TypingIndicator";
import SuggestedQuestions from "@/components/chat/SuggestedQuestions";
import BackendStatusBadge from "@/components/chat/BackendStatusBadge";

/**
 * Full conversational AI workspace combining history sidebar, message feed,
 * empty-state suggestions, typing indicator, and pinned multiline composer.
 */
export default function ChatWindow() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const {
    conversations,
    activeConversation,
    activeConversationId,
    messages,
    isLoading,
    sendMessage,
    regenerateLastResponse,
    startNewChat,
    selectConversation,
    deleteConversation,
    clearActiveConversation,
  } = useChat();

  // Prefill composer when navigating from dashboard quick actions or search bar
  const [inputValue, setInputValue] = useState(initialQuery);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const messagesEndRef = useRef(null);

  // Scroll smoothly to the latest message whenever thread updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isLoading]);

  async function handleSend(textOverride) {
    const textToSend = typeof textOverride === "string" ? textOverride : inputValue;
    if (!textToSend.trim() || isLoading) return;

    setInputValue("");
    await sendMessage(textToSend);
  }

  function handleClearConversation() {
    if (!activeConversationId || messages.length === 0) return;
    clearActiveConversation();
  }

  const lastMessage = messages.at(-1);
  const lastAssistantId =
    lastMessage?.role === "assistant" ? lastMessage.id : null;

  return (
    <div className="flex h-[calc(100dvh-4rem)] overflow-hidden bg-background">
      {/* Left Conversation History Panel */}
      <ChatSidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onNewChat={startNewChat}
        onSelectConversation={selectConversation}
        onDeleteConversation={deleteConversation}
        isMobileOpen={isHistoryOpen}
        onCloseMobile={() => setIsHistoryOpen(false)}
      />

      {/* Right Main Chat Pane */}
      <section className="flex min-w-0 flex-1 flex-col">
        {/* Chat Sub-Header */}
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-background px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              aria-label="Open conversation history"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground-secondary transition-colors hover:text-foreground md:hidden cursor-pointer"
            >
              <History className="h-4 w-4" aria-hidden="true" />
            </button>

            <h2 className="truncate text-sm font-medium text-foreground">
              {activeConversation?.title || "New Conversation"}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <BackendStatusBadge />

            <button
              type="button"
              onClick={startNewChat}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground-secondary transition-colors hover:bg-surface-hover hover:text-foreground md:hidden cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New</span>
            </button>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClearConversation}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-surface hover:text-danger cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Clear chat</span>
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Message Thread / Empty Welcome Screen */}
        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center px-4 py-10 text-center sm:px-6">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-accent-soft text-accent shadow-sm">
                <BookOpen className="h-6 w-6" aria-hidden="true" />
              </div>

              <h3 className="mt-5 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                How can I help with campus policies today?
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
                Ask about attendance requirements, examination rules,
                placements, internships, or leave policies. Answers come with
                exact document citations.
              </p>

              <div className="mt-8 w-full flex justify-center">
                <SuggestedQuestions
                  onSelect={(question) => handleSend(question)}
                  disabled={isLoading}
                />
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  isLastAssistant={message.id === lastAssistantId}
                  isLoading={isLoading}
                  onRegenerate={regenerateLastResponse}
                />
              ))}

              {isLoading && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Pinned Composer */}
        <div className="shrink-0 border-t border-border/70 bg-background/95 backdrop-blur-sm">
          <ChatInput
            value={inputValue}
            onChange={setInputValue}
            onSend={() => handleSend()}
            isLoading={isLoading}
          />
        </div>
      </section>
    </div>
  );
}
