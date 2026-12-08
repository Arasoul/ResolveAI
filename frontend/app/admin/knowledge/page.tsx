import { AdminShell } from "@/components/AdminShell";

export default function KnowledgePage() {
  const articles = [
    ["KB-101", "Account Access", "Resetting a forgotten password"],
    ["KB-118", "Subscription Management", "Scheduling a plan downgrade"],
    ["KB-124", "Billing and Refunds", "Reviewing duplicate invoice charges"],
    ["KB-137", "Technical Support", "Troubleshooting timed-out exports"]
  ];
  return (
    <AdminShell title="Knowledge base">
      <div className="table-card" style={{ padding: 16 }}>
        <h2>Demo articles</h2>
        <div className="filter-row"><input placeholder="Search articles..." /><select><option>All categories</option></select></div>
        <table className="ticket-table"><thead><tr><th>Article ID</th><th>Category</th><th>Title</th><th>State</th></tr></thead>
          <tbody>{articles.map(([id, category, title]) => <tr key={id}><td>{id}</td><td>{category}</td><td>{title}</td><td>Demo</td></tr>)}</tbody>
        </table>
      </div>
    </AdminShell>
  );
}
