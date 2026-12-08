import { AdminShell } from "@/components/AdminShell";

export default function SlaPage() {
  const rows = [
    ["Within SLA", 126, "#27a96a"], ["At risk", 19, "#d79a35"],
    ["Breached", 3, "#d95050"], ["Resolved within SLA", 147, "#5b67f1"]
  ];
  return (
    <AdminShell title="SLA monitoring">
      <div className="kpi-grid">
        {rows.map(([label, value, color]) => (
          <article className="kpi-card" key={String(label)}><span>{label}</span><strong style={{ color: String(color) }}>{value}</strong><em>Demo record</em></article>
        ))}
      </div>
      <div className="table-card" style={{ marginTop: 14, padding: 16 }}>
        <h2>Current policy</h2>
        <table className="ticket-table"><thead><tr><th>Urgency</th><th>Response target</th><th>Operational rule</th></tr></thead>
          <tbody><tr><td>Critical</td><td>30 minutes</td><td>UTC deadline</td></tr><tr><td>High</td><td>1 hour</td><td>UTC deadline</td></tr><tr><td>Medium</td><td>4 hours</td><td>UTC deadline</td></tr><tr><td>Low</td><td>24 hours</td><td>UTC deadline</td></tr></tbody>
        </table>
      </div>
    </AdminShell>
  );
}
