"use client";

import { useState } from "react";
import { DemoBadge } from "@/components/DemoBadge";
import { SiteNav } from "@/components/SiteNav";

const articles = [
  ["Resetting your password", "Account Access"],
  ["Reviewing active sessions", "Account Access"],
  ["Understanding subscription changes", "Subscription Management"],
  ["Billing invoices and duplicate charges", "Billing and Refunds"],
  ["Troubleshooting export failures", "Technical Support"]
];

export default function HelpPage() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const categories = ["All", "Account Access", "Password Reset", "Subscription Management", "Billing and Refunds", "Technical Support"];
  const filtered = articles.filter(([title, articleCategory]) =>
    (category === "All" || category === articleCategory || (category === "Password Reset" && title.includes("password"))) &&
    title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main className="customer-page">
      <SiteNav /><DemoBadge alwaysDemo label="Demo articles" />
      <div className="page-shell">
        <div className="page-heading"><div><p className="hero-kicker" style={{ color: "#1ea7a8" }}>Knowledge center</p><h1>How can we help?</h1></div></div>
        <div className="help-grid">
          <aside className="help-sidebar">
            {categories.map((item) => <button className={category === item ? "active" : ""} key={item} onClick={() => setCategory(item)}>{item}</button>)}
          </aside>
          <section className="help-results">
            <input className="help-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search demo articles..." />
            {filtered.map(([title, articleCategory]) => (
              <article className="article-row" key={title}><strong>{title}</strong><span>{articleCategory} · Demo</span></article>
            ))}
            {filtered.length === 0 && <p style={{ color: "#667085" }}>No demo articles match this search.</p>}
          </section>
        </div>
      </div>
    </main>
  );
}
