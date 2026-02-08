"use client";

import { useState, useEffect, useRef, useCallback } from "react";

// ── Types ───────────────────────────────────────────────────────────────
export interface ChatUser {
  id: string;
  username: string | null;
  displayName: string | null;
  image: string | null;
}

export interface ChatMessageData {
  id: string;
  streamId: string;
  userId: string;
  content: string;
  createdAt: string;
  user: ChatUser;
}

interface UseChatReturn {
  messages: ChatMessageData[];
  sendMessage: (content: string) => Promise<{ error?: string }>;
  isConnected: boolean;
  isLoading: boolean;
}

const MAX_MESSAGES = 200;

// ── Hook ────────────────────────────────────────────────────────────────
export function useChat(streamId: string): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessageData[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const eventSourceRef = useRef<EventSource | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttemptRef = useRef(0);
  const messageIdsRef = useRef<Set<string>>(new Set());
  const mountedRef = useRef(true);

  // ── Dedup + append messages ─────────────────────────────────────────
  const appendMessages = useCallback((newMessages: ChatMessageData[]) => {
    setMessages((prev) => {
      const merged = [...prev];
      for (const msg of newMessages) {
        if (!messageIdsRef.current.has(msg.id)) {
          messageIdsRef.current.add(msg.id);
          merged.push(msg);
        }
      }
      // Trim to MAX_MESSAGES
      if (merged.length > MAX_MESSAGES) {
        const removed = merged.splice(0, merged.length - MAX_MESSAGES);
        for (const r of removed) {
          messageIdsRef.current.delete(r.id);
        }
      }
      return merged;
    });
  }, []);

  // ── Connect to SSE ──────────────────────────────────────────────────
  const connectSSE = useCallback(() => {
    if (!mountedRef.current) return;

    // Close existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    const es = new EventSource(`/api/chat/${streamId}/stream`);
    eventSourceRef.current = es;

    es.onmessage = (event) => {
      if (!mountedRef.current) return;

      try {
        const data = JSON.parse(event.data);

        switch (data.type) {
          case "connected":
            setIsConnected(true);
            reconnectAttemptRef.current = 0;
            break;

          case "message":
            if (data.message) {
              appendMessages([data.message]);
            }
            break;

          case "reconnect":
            // Server wants us to reconnect
            es.close();
            scheduleReconnect();
            break;

          case "ping":
            // Keepalive, no action needed
            break;
        }
      } catch {
        // Ignore parse errors
      }
    };

    es.onerror = () => {
      if (!mountedRef.current) return;
      setIsConnected(false);
      es.close();
      eventSourceRef.current = null;
      scheduleReconnect();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streamId, appendMessages]);

  // ── Reconnect with exponential backoff ──────────────────────────────
  const scheduleReconnect = useCallback(() => {
    if (!mountedRef.current) return;
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    const attempt = reconnectAttemptRef.current;
    // Backoff: 1s, 2s, 4s, 8s, max 30s
    const delay = Math.min(1000 * Math.pow(2, attempt), 30_000);
    reconnectAttemptRef.current = attempt + 1;

    reconnectTimeoutRef.current = setTimeout(() => {
      if (mountedRef.current) {
        connectSSE();
      }
    }, delay);
  }, [connectSSE]);

  // ── Fetch initial messages ──────────────────────────────────────────
  useEffect(() => {
    mountedRef.current = true;
    messageIdsRef.current.clear();
    setMessages([]);
    setIsLoading(true);
    setIsConnected(false);

    async function fetchInitial() {
      try {
        const res = await fetch(`/api/chat/${streamId}`);
        if (!res.ok) throw new Error("Failed to fetch messages");
        const data = await res.json();

        if (mountedRef.current && Array.isArray(data.messages)) {
          const msgs = data.messages as ChatMessageData[];
          for (const m of msgs) {
            messageIdsRef.current.add(m.id);
          }
          setMessages(msgs.slice(-MAX_MESSAGES));
        }
      } catch (error) {
        console.error("[useChat] Failed to fetch initial messages:", error);
      } finally {
        if (mountedRef.current) {
          setIsLoading(false);
        }
      }
    }

    fetchInitial().then(() => {
      if (mountedRef.current) {
        connectSSE();
      }
    });

    return () => {
      mountedRef.current = false;
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      setIsConnected(false);
    };
  }, [streamId, connectSSE]);

  // ── Send message ────────────────────────────────────────────────────
  const sendMessage = useCallback(
    async (content: string): Promise<{ error?: string }> => {
      // Optimistic message with temporary ID
      const tempId = `optimistic-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const optimisticMsg: ChatMessageData = {
        id: tempId,
        streamId,
        userId: "optimistic",
        content,
        createdAt: new Date().toISOString(),
        user: {
          id: "optimistic",
          username: null,
          displayName: "You",
          image: null,
        },
      };

      // Add optimistic message
      messageIdsRef.current.add(tempId);
      setMessages((prev) => {
        const next = [...prev, optimisticMsg];
        if (next.length > MAX_MESSAGES) {
          const removed = next.splice(0, next.length - MAX_MESSAGES);
          for (const r of removed) {
            messageIdsRef.current.delete(r.id);
          }
        }
        return next;
      });

      try {
        const res = await fetch(`/api/chat/${streamId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content }),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          const error = data.error || `Error ${res.status}`;

          // Remove optimistic message on failure
          messageIdsRef.current.delete(tempId);
          setMessages((prev) => prev.filter((m) => m.id !== tempId));

          return { error };
        }

        const data = await res.json();
        const realMsg = data.message as ChatMessageData;

        // Replace optimistic message with real one
        messageIdsRef.current.delete(tempId);
        messageIdsRef.current.add(realMsg.id);
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? realMsg : m))
        );

        return {};
      } catch {
        // Remove optimistic message on network error
        messageIdsRef.current.delete(tempId);
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        return { error: "Failed to send message" };
      }
    },
    [streamId]
  );

  return { messages, sendMessage, isConnected, isLoading };
}
