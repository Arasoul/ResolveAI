import { AdminShell } from "@/components/AdminShell";

export default function AuditPage() {
  const rows = [
    ["LOG-8421", "TKT-485", "Human review requested", "System", "Open", "Human Review", "Recorded"],
    ["LOG-8420", "TKT-473", "AI response delivered", "AI workflow", "Open", "Responded", "Recorded"],
    ["LOG-8419", "TKT-491", "Human review requested", "System", "Open", "Human Review", "Recorded"]
  ];
  return (
    <AdminShell title="Audit logs">
      <div className="table-card" style={{ padding: 16 }}>
        <h2>Structured audit timeline · Demo</h2>
        <table className="ticket-table"><thead><tr><th>Log ID</th><th>Ticket</th><th>Action</th><th>Actor</th><th>Previous</th><th>New</th><th>Result</th></tr></thead>
          <tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </AdminShell>
  );
}
