"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Archive, BarChart3, Clock3, Inbox, LayoutDashboard, Search } from "lucide-react";
import { Brand } from "./Brand";
import { DemoBadge } from "./DemoBadge";

const links = [
  ["/admin", "Overview", LayoutDashboard],
  ["/admin/tickets", "Tickets", Inbox],
  ["/admin/review", "Human review", Activity],
  ["/admin/sla", "SLA monitor", Clock3],
  ["/admin/knowledge", "Knowledge base", Search],
  ["/admin/audit", "Audit logs", Archive]
] as const;

export function AdminShell({ title, children }: { title: string; children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand"><Brand /></div>
        <nav className="admin-nav" aria-label="Administration">
          {links.map(([href, label, Icon]) => (
            <Link className={pathname === href ? "active" : ""} href={href} key={href}>
              <Icon size={16} /><span>{label}</span>
            </Link>
          ))}
        </nav>
      </aside>
      <section className="admin-main">
        <header className="admin-topbar"><h1>{title}</h1><span style={{ color: "#667085", fontSize: 12 }}>Support operations</span></header>
        <div className="admin-content">{children}</div>
      </section>
      <DemoBadge alwaysDemo label="Mock admin data" />
    </main>
  );
}
