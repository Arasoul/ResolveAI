import { AdminShell } from "@/components/AdminShell";
import { demoTickets } from "@/lib/mock-data";

export default async function TicketDetailPage({ params }: { params: Promise<{ ticketId: string }> }) {
  const { ticketId } = await params;
  const ticket = demoTickets.find((item) => item.id === ticketId) ?? demoTickets[0];

  return (
    <AdminShell title={`Ticket ${ticket.id}`}>
      <div className="dashboard-grid" style={{ gridTemplateColumns: "1fr 340px" }}>
        <div className="table-card" style={{ padding: 22 }}>
          <p className="hero-kicker" style={{ color: "#1ea7a8" }}>{ticket.channel} · {ticket.category}</p>
          <h2 style={{ marginTop: 0 }}>{ticket.subject}</h2>
          <p style={{ lineHeight: 1.7 }}>{ticket.message}</p>
          <div className="timeline">
            <div className="timeline-step done">Submitted</div>
            <div className="timeline-step done">Available data recorded</div>
            <div className="timeline-step done">{ticket.status === "Human Review" ? "Human review" : "Response"}</div>
            <div className={ticket.status === "Resolved" ? "timeline-step done" : "timeline-step"}>{ticket.status === "Resolved" ? "Resolved" : "Pending resolution"}</div>
          </div>
          <h3>AI draft</h3>
          <p style={{ color: "#667085" }}>{ticket.aiDraft ?? "No AI draft is available in the demo record."}</p>
          {ticket.finalResponse && <><h3>Final response</h3><p>{ticket.finalResponse}</p></>}
        </div>
        <aside className="table-card" style={{ padding: 18 }}>
          <h2>Record details</h2>
          <p><strong>Status</strong><br /><span style={{ color: "#667085" }}>{ticket.status}</span></p>
          <p><strong>Urgency</strong><br /><span style={{ color: "#667085" }}>{ticket.urgency}</span></p>
          <p><strong>Sentiment</strong><br /><span style={{ color: "#667085" }}>{ticket.sentiment}</span></p>
          <p><strong>AI confidence</strong><br /><span style={{ color: "#667085" }}>{ticket.confidence}%</span></p>
          <p><strong>SLA deadline</strong><br /><span style={{ color: "#667085" }}>{new Date(ticket.slaDeadline).toUTCString()}</span></p>
          {ticket.reviewReason && <p><strong>Review reason</strong><br /><span style={{ color: "#667085" }}>{ticket.reviewReason}</span></p>}
        </aside>
      </div>
    </AdminShell>
  );
}
