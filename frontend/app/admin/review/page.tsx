import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { demoTickets } from "@/lib/mock-data";

export default function HumanReviewPage() {
  const reviews = demoTickets.filter((ticket) => ticket.status === "Human Review" || ticket.status === "Open");
  return (
    <AdminShell title="Human review queue">
      {reviews.map((ticket) => (
        <article className="review-card" key={ticket.id}>
          <div>
            <p className="hero-kicker" style={{ color: "#1ea7a8", marginBottom: 6 }}>{ticket.id} · {ticket.urgency} urgency</p>
            <h3 style={{ margin: "0 0 6px" }}>{ticket.subject}</h3>
            <p>{ticket.message}</p>
            <p><strong>Review reason:</strong> {ticket.reviewReason}</p>
            <div className="review-meta"><span>Waiting: 18 min</span><span>SLA: 42 min remaining</span></div>
          </div>
          <Link className="button button-secondary" href={`/admin/tickets/${ticket.id}`}>Open read-only detail</Link>
        </article>
      ))}
    </AdminShell>
  );
}
