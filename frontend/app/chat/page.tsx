"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { DemoBadge } from "@/components/DemoBadge";
import { SiteNav } from "@/components/SiteNav";

type Message = {
  id: string;
  role: "customer" | "assistant";
  content: string;
  createdAt: string;
  origin?: "AI" | "Human" | "Support";
  messageId?: string;
  ticketId?: string;
  status?: "processing" | "human_review" | "resolved" | "responded";
};

type PollMessage = {
  ticket_id?: string;
  message_id?: string;
  status?: string;
  message?: string;
  reply?: string | null;
  response_type?: string;
  created_at?: string;
};

function assistantId(ticketId: string) {
  return `assistant-${ticketId}`;
}

function messageTime(message: Message) {
  const parsed = Date.parse(message.createdAt);
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
}

function pollStatus(item: PollMessage): Message["status"] {
  const status = (item.status || "").toLowerCase();
  if (status === "resolved") return "resolved";
  if (typeof item.reply === "string" && item.reply.trim()) return "responded";
  if (status === "human_review" || status === "pending") return "human_review";
  return "processing";
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { id: "welcome", role: "assistant", content: "Hi — what can I help you with today?", createdAt: "", origin: "AI" }
  ]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState<{ message: string; messageId: string } | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const pendingTicketIds = useRef(new Set<string>());
  const submitting = useRef(false);
  const activePoll = useRef<AbortController | null>(null);
  const pollRevision = useRef(0);
  const hasPendingResponse = messages.some((message) =>
    message.role === "customer" &&
    (message.status === "processing" || message.status === "human_review")
  );

  const pollMessages = useCallback(async () => {
    if (submitting.current || activePoll.current) return;
    const revision = pollRevision.current;
    const controller = new AbortController();
    activePoll.current = controller;
    try {
      const response = await fetch("/api/chat/poll", {
        method: "POST",
        cache: "no-store",
        signal: controller.signal
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Could not refresh this conversation.");
      if (revision !== pollRevision.current) return;
      const polled: PollMessage[] = Array.isArray(body.messages) ? body.messages : [];

      setMessages((current) => {
        const next = [...current];
        for (const item of polled) {
          if (!item.ticket_id) continue;
          const createdAt = item.created_at || new Date().toISOString();
          const status = pollStatus(item);
          let customerIndex = next.findIndex((message) =>
            message.role === "customer" && message.ticketId === item.ticket_id
          );
          if (customerIndex === -1 && item.message_id) {
            customerIndex = next.findIndex((message) =>
              message.role === "customer" && message.messageId === item.message_id
            );
          }
          if (customerIndex === -1 && item.message) {
            customerIndex = next.findIndex((message) =>
              message.role === "customer" && !message.ticketId && message.content === item.message
            );
          }
          if (item.message) {
            if (customerIndex === -1) {
              next.push({
                id: `customer-${item.ticket_id}`,
                role: "customer",
                content: item.message,
                createdAt,
                ticketId: item.ticket_id,
                status
              });
              customerIndex = next.length - 1;
            } else {
              next[customerIndex] = {
                ...next[customerIndex],
                id: `customer-${item.ticket_id}`,
                ticketId: item.ticket_id,
                ...(item.message_id ? { messageId: item.message_id } : {}),
                createdAt,
                status
              };
            }
          } else if (customerIndex !== -1) {
            next[customerIndex] = {
              ...next[customerIndex],
              id: `customer-${item.ticket_id}`,
              ticketId: item.ticket_id,
              ...(item.message_id ? { messageId: item.message_id } : {}),
              createdAt,
              status
            };
          }
          if (typeof item.reply !== "string" || !item.reply.trim()) continue;
          const assistantIndex = next.findIndex((message) =>
            message.role === "assistant" && message.ticketId === item.ticket_id
          );
          const responseType = (item.response_type || "").toLowerCase();
          const existingOrigin = assistantIndex === -1 ? undefined : next[assistantIndex].origin;
          const origin: Message["origin"] = responseType.includes("human")
            ? "Human"
            : responseType.includes("auto")
              ? "AI"
              : pendingTicketIds.current.has(item.ticket_id)
                ? "Human"
                : existingOrigin ?? "Support";
          const replyMessage: Message = {
            id: assistantId(item.ticket_id),
            role: "assistant",
            content: item.reply,
            createdAt,
            origin,
            ticketId: item.ticket_id
          };
          if (assistantIndex === -1) next.push(replyMessage);
          else next[assistantIndex] = { ...next[assistantIndex], ...replyMessage };
          pendingTicketIds.current.delete(item.ticket_id);
        }
        return next;
      });
    } catch (caught) {
      if (!controller.signal.aborted && revision === pollRevision.current) {
        setError(caught instanceof Error ? caught.message : "Could not refresh this conversation.");
      }
    } finally {
      if (activePoll.current === controller) activePoll.current = null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/chat/session", { method: "POST" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not start a secure chat session.");
        if (!active) return;
        setSessionReady(true);
        await pollMessages();
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : "Could not start a secure chat session.");
      });
    return () => { active = false; };
  }, [pollMessages]);

  const customerMessages = messages
    .map((message, index) => ({ message, index }))
    .filter(({ message }) => message.role === "customer")
    .sort((left, right) => messageTime(left.message) - messageTime(right.message) || left.index - right.index)
    .map(({ message }) => message);
  const ticketIds = new Set(customerMessages.flatMap((message) => message.ticketId ? [message.ticketId] : []));
  const standaloneMessages = messages.filter((message) =>
    message.role === "assistant" && !message.ticketId
  );
  const unmatchedReplies = messages.filter((message) =>
    message.role === "assistant" && message.ticketId && !ticketIds.has(message.ticketId)
  );
  const displayMessages = [...standaloneMessages, ...customerMessages, ...unmatchedReplies];

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  useEffect(() => {
    if (!sessionReady || !hasPendingResponse) return;
    const timer = window.setInterval(pollMessages, 7000);
    return () => window.clearInterval(timer);
  }, [sessionReady, hasPendingResponse, pollMessages]);

  useEffect(() => () => {
    pollRevision.current += 1;
    activePoll.current?.abort();
  }, []);

  async function submitMessage(message: string, messageId = `msg-${crypto.randomUUID().replace(/-/g, "")}`) {
    if (!message.trim() || loading || !sessionReady) return;
    pollRevision.current += 1;
    activePoll.current?.abort();
    setLoading(true);
    submitting.current = true;
    setError("");
    setRetry(null);
    setMessages((current) => current.some((item) => item.id === `customer-${messageId}`)
      ? current
      : [...current, {
        id: `customer-${messageId}`,
        role: "customer",
        content: message,
        createdAt: new Date().toISOString(),
        messageId,
        status: "processing"
      }]
    );
    let shouldPoll = false;
    try {
      const response = await fetch("/api/chat/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, message_id: messageId })
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Could not send your message.");
      const ticketId = typeof body.ticket_id === "string" ? body.ticket_id : "";
      if (body.message_id && body.message_id !== messageId) {
        throw new Error("The support service returned a different message ID. Retry this message safely.");
      }
      const hasReply = typeof body.reply === "string" && !!body.reply.trim();
      const isHumanReview = body.route === "HUMAN_REVIEW" || body.status === "human_review" || body.status === "pending";
      const status: Message["status"] = body.status === "resolved"
        ? "resolved"
        : hasReply
          ? "responded"
          : isHumanReview
            ? "human_review"
            : "processing";
      if (ticketId && isHumanReview && !hasReply) pendingTicketIds.current.add(ticketId);
      if (ticketId) {
        setMessages((current) => current.map((item) =>
          item.role === "customer" && item.messageId === messageId
            ? {
              ...item,
              id: `customer-${ticketId}`,
              ticketId,
              status,
              ...(typeof body.created_at === "string" ? { createdAt: body.created_at } : {})
            }
            : item
        ));
      }
      if (hasReply && ticketId) {
        const reply: Message = {
          id: assistantId(ticketId),
          role: "assistant",
          content: body.reply,
          createdAt: typeof body.created_at === "string" ? body.created_at : new Date().toISOString(),
          origin: body.route === "HUMAN_REVIEW" ? "Human" : body.route === "AUTO_REPLY" ? "AI" : "Support",
          ticketId
        };
        setMessages((current) => {
          const existingIndex = current.findIndex((item) =>
            item.role === "assistant" && item.ticketId === ticketId
          );
          if (existingIndex === -1) return [...current, reply];
          return current.map((item, index) => index === existingIndex ? { ...item, ...reply } : item);
        });
        pendingTicketIds.current.delete(ticketId);
      }
      shouldPoll = true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not send your message.");
      setRetry({ message, messageId });
    } finally {
      submitting.current = false;
      setLoading(false);
      if (shouldPoll) void pollMessages();
    }
  }

  async function startNewConversation() {
    pollRevision.current += 1;
    activePoll.current?.abort();
    setSessionReady(false);
    setMessages([{ id: "welcome", role: "assistant", content: "Hi — what can I help you with today?", createdAt: "", origin: "AI" }]);
    setRetry(null);
    setError("");
    pendingTicketIds.current.clear();
    try {
      const response = await fetch("/api/chat/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset: true })
      });
      if (!response.ok) throw new Error("Could not start a new secure chat session.");
      setSessionReady(true);
      await pollMessages();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not start a new secure chat session.");
    }
  }

  return (
    <main className="customer-page">
      <SiteNav />
      <DemoBadge />
      <section className="chat-layout">
        <aside className="chat-sidebar">
          <h2>Suggested questions</h2>
          {[
            "How do I reset my password?",
            "I see an unexpected charge",
            "Why is my export timing out?",
            "What is my ticket status?"
          ].map((question) => (
            <button className="suggestion" key={question} disabled={!sessionReady || loading} onClick={() => submitMessage(question)}>{question}</button>
          ))}
        </aside>
        <div className="chat-main">
          <header className="chat-header">
            <div><strong>ResolveAI support</strong><span>{sessionReady ? "Secure conversation · replies refresh automatically" : "Starting secure session..."}</span></div>
            <div className="chat-actions"><button onClick={startNewConversation} disabled={loading}>New conversation</button></div>
          </header>
          <div className="chat-messages" aria-live="polite">
            {displayMessages.map((message) => {
              const isAssociatedReply = message.role === "assistant" && message.ticketId &&
                ticketIds.has(message.ticketId);
              if (isAssociatedReply) return null;

              const replies = message.role === "customer" && message.ticketId
                ? messages.filter((candidate) =>
                  candidate.role === "assistant" && candidate.ticketId === message.ticketId
                ).sort((left, right) => messageTime(left) - messageTime(right))
                : [];
              const renderBubble = (bubble: Message) => (
                <div className={`chat-bubble ${bubble.role}`} key={bubble.id}>
                  {bubble.content}
                  <div className="bubble-meta">
                    {bubble.role === "assistant" && `${bubble.origin === "AI" ? "AI-generated" : bubble.origin === "Human" ? "Human support" : "Support reply"} · `}
                    {bubble.createdAt && new Date(bubble.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
              );

              return (
                <div className={`chat-message-group ${message.role}`} key={message.id}>
                  {renderBubble(message)}
                  {message.role === "customer" && message.status === "human_review" && (
                    <div className="human-status">
                      Your request has been forwarded to our support team. A team member will review it and respond here.
                    </div>
                  )}
                  {message.role === "customer" && message.status === "resolved" && (
                    <div className="human-status">This request is marked as resolved.</div>
                  )}
                  {message.role === "customer" && message.status === "processing" && (
                    <div className="message-status" role="status">Waiting for a response. We’ll keep checking for updates.</div>
                  )}
                  {replies.map(renderBubble)}
                </div>
              );
            })}
            {loading && <div className="chat-bubble assistant">Checking the knowledge base...</div>}
            <div ref={endRef} />
          </div>
          <footer className="chat-compose">
            <form onSubmit={(event) => {
              event.preventDefault();
              if (!draft.trim()) return;
              const message = draft;
              setDraft("");
              void submitMessage(message);
            }}>
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={sessionReady ? "Write a message..." : "Starting secure session..."}
                maxLength={8000}
                aria-label="Message"
                disabled={!sessionReady || loading}
              />
              <button type="submit" aria-label="Send message" disabled={!sessionReady || loading || !draft.trim()}><Send size={16} /></button>
            </form>
            {error && <p className="chat-error" role="alert">{error}</p>}
            {retry && <button className="retry-button" onClick={() => submitMessage(retry.message, retry.messageId)}>Retry this message safely</button>}
          </footer>
        </div>
      </section>
    </main>
  );
}
