"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { askQuestion } from "@/services/api";
import { isCasualMessage } from "@/lib/chatUtils";

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildTitleFromQuestion(text) {
  const cleaned = text.trim();
  if (cleaned.length <= 42) return cleaned;
  return `${cleaned.slice(0, 42).trim()}...`;
}

/**
 * Custom hook encapsulating chat state, conversation history, and API calls.
 * Keeps UI components focused strictly on rendering and user interactions.
 *
 * Conversations live in React state for this session only (no fake pre-seeded
 * history and no fabricated AI answers).
 */
export function useChat() {
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Ref tracks the latest request so clearing/starting a new chat safely aborts it.
  const abortControllerRef = useRef(null);

  const activeConversation = useMemo(
    () => conversations.find((conv) => conv.id === activeConversationId) || null,
    [conversations, activeConversationId]
  );

  const messages = useMemo(
    () => activeConversation?.messages || [],
    [activeConversation]
  );

  const cancelPendingRequest = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLoading(false);
  }, []);

  const appendMessage = useCallback((conversationId, message) => {
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === conversationId
          ? {
              ...conv,
              updatedAt: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              messages: [...conv.messages, message],
            }
          : conv
      )
    );
  }, []);

  const fetchAnswerForConversation = useCallback(
    async (conversationId, questionText) => {
      cancelPendingRequest();
      const controller = new AbortController();
      abortControllerRef.current = controller;
      setIsLoading(true);

      try {
        const result = await askQuestion(questionText, {
          signal: controller.signal,
        });

        // Omit document citations for casual greetings / small talk
        const showSources = !isCasualMessage(questionText);

        appendMessage(conversationId, {
          id: createId("msg"),
          role: "assistant",
          content: result.answer,
          sources: showSources ? result.sources : [],
          question: questionText,
          createdAt: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        });
      } catch (error) {
        if (error.name === "AbortError") {
          return;
        }
        appendMessage(conversationId, {
          id: createId("msg"),
          role: "assistant",
          isError: true,
          content:
            error.message ||
            "Something went wrong while fetching an answer. Please try again.",
          sources: [],
          question: questionText,
          createdAt: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        });
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
          setIsLoading(false);
        }
      }
    },
    [appendMessage, cancelPendingRequest]
  );

  const sendMessage = useCallback(
    async (rawText) => {
      const trimmed = rawText.trim();
      if (!trimmed || isLoading) return false;

      const timestamp = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      const userMessage = {
        id: createId("msg"),
        role: "user",
        content: trimmed,
        createdAt: timestamp,
      };

      let targetConversationId = activeConversationId;

      if (!targetConversationId) {
        targetConversationId = createId("conv");
        const newConversation = {
          id: targetConversationId,
          title: buildTitleFromQuestion(trimmed),
          updatedAt: timestamp,
          messages: [userMessage],
        };
        setConversations((prev) => [newConversation, ...prev]);
        setActiveConversationId(targetConversationId);
      } else {
        appendMessage(targetConversationId, userMessage);
      }

      await fetchAnswerForConversation(targetConversationId, trimmed);
      return true;
    },
    [
      activeConversationId,
      appendMessage,
      fetchAnswerForConversation,
      isLoading,
    ]
  );

  const regenerateLastResponse = useCallback(async () => {
    if (!activeConversationId || isLoading || messages.length === 0) return;

    // Find the most recent user message to re-submit to the RAG backend
    const lastUserMessage = [...messages]
      .reverse()
      .find((msg) => msg.role === "user");

    if (!lastUserMessage) return;

    // Remove the trailing assistant/error message so the regenerated reply replaces it
    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== activeConversationId) return conv;
        const nextMessages =
          conv.messages.at(-1)?.role === "assistant"
            ? conv.messages.slice(0, -1)
            : conv.messages;
        return { ...conv, messages: nextMessages };
      })
    );

    await fetchAnswerForConversation(
      activeConversationId,
      lastUserMessage.content
    );
  }, [activeConversationId, fetchAnswerForConversation, isLoading, messages]);

  const startNewChat = useCallback(() => {
    cancelPendingRequest();
    setActiveConversationId(null);
  }, [cancelPendingRequest]);

  const selectConversation = useCallback(
    (conversationId) => {
      if (conversationId === activeConversationId) return;
      cancelPendingRequest();
      setActiveConversationId(conversationId);
    },
    [activeConversationId, cancelPendingRequest]
  );

  const deleteConversation = useCallback(
    (conversationId) => {
      if (conversationId === activeConversationId) {
        cancelPendingRequest();
        setActiveConversationId(null);
      }
      setConversations((prev) =>
        prev.filter((conv) => conv.id !== conversationId)
      );
    },
    [activeConversationId, cancelPendingRequest]
  );

  const clearActiveConversation = useCallback(() => {
    if (!activeConversationId) return;
    cancelPendingRequest();
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConversationId ? { ...conv, messages: [] } : conv
      )
    );
  }, [activeConversationId, cancelPendingRequest]);

  return {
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
  };
}
