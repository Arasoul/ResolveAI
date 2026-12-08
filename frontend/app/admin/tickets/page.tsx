"use client";

import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { demoTickets } from "@/lib/mock-data";

export default function AdminTicketsPage() {
  return (
    <AdminShell title="Ticket management">
      <div className="table-card" style={{ padding: 16 }}>
        <h2>All tickets</h2>
        <div className="filter-row">
          <input placeholder="Search ticket, subject, or customer..." />
          <select defaultValue=""><option value="">All statuses</option><option>Open</option><option>Human Review</option><option>Resolved</option></select>
          <select defaultValue=""><option value="">All urgency</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select>
        </div>
        <table className="ticket-table">
          <thead><tr><th>Ticket</th><th>Channel</th><th>Category</th><th>Subject</th><th>Urgency</th><th>Status</th><th>Created</th></tr></thead>
          <tbody>
            {demoTickets.map((ticket) => (
              <tr key={ticket.id}>
                <td><Link href={`/admin/tickets/${ticket.id}`} style={{ color: "#4d58b7", fontWeight: 800 }}>{ticket.id}</Link></td>
                <td>{ticket.channel}</td><td>{ticket.category}</td><td>{ticket.subject}</td><td>{ticket.urgency}</td>
                <td><span className={`status ${ticket.status.toLowerCase().replace(" ", "-")}`}>{ticket.status}</span></td>
                <td>{new Date(ticket.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
