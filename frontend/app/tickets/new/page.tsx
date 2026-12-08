"use client";

import { useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { DemoBadge } from "@/components/DemoBadge";
import { SiteNav } from "@/components/SiteNav";

type TicketRequest = {
  request_id: string;
  name: string;
  email: string;
  subject: string;
  category?: string;
  message: string;
};

type TicketConfirmation = {
  demo: boolean;
  ticket_id: string;
  route: "AUTO_REPLY" | "HUMAN_REVIEW" | "duplicate";
  status: string;
  duplicate?: boolean;
  reply?: string;
};

export default function NewTicketPage() {
  const [confirmation, setConfirmation] = useState<TicketConfirmation | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [retryRequest, setRetryRequest] = useState<TicketRequest | null>(null);
  const submissionInFlight = useRef(false);

  async function sendTicket(ticket: TicketRequest) {
    if (submissionInFlight.current) return;
    submissionInFlight.current = true;
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ticket)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not submit this request.");
      if (
        typeof result.ticket_id !== "string" ||
        typeof result.status !== "string" ||
        (result.route !== "AUTO_REPLY" && result.route !== "HUMAN_REVIEW" && result.route !== "duplicate") ||
        typeof result.demo !== "boolean"
      ) {
        throw new Error("The server returned an invalid ticket confirmation.");
      }
      setConfirmation({
        demo: result.demo,
        ticket_id: result.ticket_id,
        route: result.route,
        status: result.status,
        duplicate: result.duplicate === true,
        ...(typeof result.reply === "string" ? { reply: result.reply } : {})
      });
      setRetryRequest(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not submit this request.");
      setRetryRequest(ticket);
    } finally {
      submissionInFlight.current = false;
      setSubmitting(false);
    }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionInFlight.current || retryRequest) return;
    const form = new FormData(event.currentTarget);
    void sendTicket({
      request_id: `webform-${crypto.randomUUID().replace(/-/g, "")}`,
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      subject: String(form.get("subject") ?? ""),
      category: String(form.get("category") ?? "") || undefined,
      message: String(form.get("message") ?? "")
    });
  }

  return (
    <main className="customer-page">
      <SiteNav />
      <DemoBadge />
      <div className="page-shell">
        <div className="page-heading">
          <div><p className="hero-kicker" style={{ color: "#1ea7a8" }}>Support request</p><h1>Submit a ticket</h1></div>
          <p>Send your support request and we’ll show its confirmed status.</p>
        </div>
        {confirmation ? (
          <div className="form-card" style={{ maxWidth: 760, margin: "0 auto", padding: 36, textAlign: "center" }}>
            <CheckCircle2 size={42} color="#27a96a" />
            <h2>{confirmation.demo ? "Demo request created" : confirmation.duplicate ? "Request already received" : "Request received"}</h2>
            <p>{confirmation.demo ? "Demo reference" : "Ticket ID"} <strong>{confirmation.ticket_id}</strong></p>
            {confirmation.demo ? (
              <p style={{ color: "#667085" }}>Mock data only; no live ticket was submitted.</p>
            ) : confirmation.route === "duplicate" ? (
              <p style={{ color: "#667085" }}>This request was already received. Its existing ticket status is <strong>{confirmation.status}</strong>.</p>
            ) : confirmation.route === "AUTO_REPLY" ? (
              <>
                <p>This request was automatically resolved by the support workflow.</p>
                <p>Status: <strong>{confirmation.status}</strong></p>
                {confirmation.reply && <p>{confirmation.reply}</p>}
                <p style={{ color: "#667085" }}>A response will be delivered by email when applicable.</p>
              </>
            ) : (
              <p style={{ color: "#667085" }}>Status: <strong>{confirmation.status}</strong>. Your request is with a support specialist for human review. Any follow-up will be sent to the email address you provided.</p>
            )}
          </div>
        ) : (
          <form className="ticket-form form-card" onSubmit={submit}>
            <div className="field"><label htmlFor="name">Customer name</label><input id="name" name="name" required disabled={submitting || !!retryRequest} /></div>
            <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" required disabled={submitting || !!retryRequest} /></div>
            <div className="field full"><label htmlFor="subject">Subject</label><input id="subject" name="subject" required disabled={submitting || !!retryRequest} /></div>
            <div className="field full"><label htmlFor="category">Category (optional)</label>
              <select id="category" name="category" defaultValue="" disabled={submitting || !!retryRequest}><option value="">Let AI classify</option><option>Account Access</option><option>Billing and Refunds</option><option>Technical Support</option></select>
            </div>
            <div className="field full"><label htmlFor="message">Message</label><textarea id="message" name="message" required disabled={submitting || !!retryRequest} /></div>
            <div className="form-actions">
              {retryRequest ? (
                <>
                  <button className="button button-primary" type="button" disabled={submitting} onClick={() => void sendTicket(retryRequest)}>{submitting ? "Retrying..." : "Retry submission"}</button>
                  <button className="button button-secondary" type="button" disabled={submitting} onClick={() => { setRetryRequest(null); setError(""); }}>Edit request</button>
                </>
              ) : (
                <button className="button button-primary" type="submit" disabled={submitting}>{submitting ? "Submitting..." : "Submit request"}</button>
              )}
            </div>
            {submitting && <p className="field full" role="status">Submitting your request to support...</p>}
            {error && <p className="chat-error field full" role="alert">{error}</p>}
          </form>
        )}
      </div>
    </main>
  );
}
