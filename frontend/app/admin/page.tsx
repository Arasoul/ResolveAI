"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AdminShell } from "@/components/AdminShell";
import { volumeData } from "@/lib/mock-data";

export default function AdminOverviewPage() {
  const kpis = [
    ["Total tickets", "185", "+12 this week"],
    ["Open tickets", "24", "5 require review"],
    ["Resolved tickets", "147", "79.5% of total"],
    ["AI resolution rate", "68%", "Demo metric"],
    ["Human escalation", "22%", "Demo metric"],
    ["Average response", "6m 42s", "Across demo records"],
    ["SLA compliance", "94%", "Demo metric"],
    ["Overdue tickets", "3", "Requires attention"]
  ];

  return (
    <AdminShell title="Operations overview">
      <div className="kpi-grid">
        {kpis.map(([label, value, note]) => (
          <article className="kpi-card" key={label}><span>{label}</span><strong>{value}</strong><em>{note}</em></article>
        ))}
      </div>
      <div className="dashboard-grid">
        <article className="chart-card">
          <h2>Ticket volume</h2>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeData}>
                <CartesianGrid stroke="#edf0f5" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#667085" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#667085" }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="tickets" stroke="#5b67f1" fill="#e9ebff" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>
        <article className="chart-card">
          <h2>Response mix</h2>
          <div style={{ height: 260, display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "end", gap: 12, padding: "18px 12px" }}>
            {[["Automatic", 68, "#52d2d1"], ["Human", 22, "#5b67f1"], ["Pending", 10, "#d79a35"]].map(([label, value, color]) => (
              <div key={String(label)}>
                <div style={{ height: `${Number(value) * 2}px`, maxHeight: 160, borderRadius: "8px 8px 2px 2px", background: String(color) }} />
                <strong style={{ display: "block", marginTop: 8, fontSize: 12 }}>{label}</strong>
                <span style={{ color: "#667085", fontSize: 11 }}>{value}%</span>
              </div>
            ))}
          </div>
        </article>
      </div>
    </AdminShell>
  );
}
