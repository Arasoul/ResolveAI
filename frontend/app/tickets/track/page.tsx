"use client";

import { useState } from "react";
import { DemoBadge } from "@/components/DemoBadge";
import { SiteNav } from "@/components/SiteNav";

export default function TrackPage() {
  const [verified, setVerified] = useState(false);

  return (
    <main className="customer-page">
      <SiteNav /><DemoBadge alwaysDemo label="Demo tracking" />
      <div className="page-shell">
        <div className="page-heading"><div><p className="hero-kicker" style={{ color: "#1ea7a8" }}>Request status</p><h1>Track your request</h1></div></div>
        {!verified ? (
          <form className="track-card" style={{ maxWidth: 620, margin: "0 auto", padding: 30 }} onSubmit={(event) => { event.preventDefault(); setVerified(true); }}>
            <p style={{ color: "#667085", marginTop: 0 }}>Live ticket lookup and ownership verification need a secure backend endpoint. View the sample record only.</p>
            <div className="field"><label>Sample ticket reference</label><input required placeholder="TKT-473" /></div>
            <button className="button button-primary" style={{ marginTop: 18 }} type="submit">View sample record</button>
          </form>
        ) : (
          <div className="track-card" style={{ maxWidth: 760, margin: "0 auto", padding: 30 }}>
            <p className="hero-kicker" style={{ color: "#1ea7a8" }}>TKT-473 · Demo record</p>
            <h2>Password reset link</h2>
            <span className="status responded">Responded</span>
            <div className="timeline">
              <div className="timeline-step done">Submitted</div>
              <div className="timeline-step done">AI classified</div>
              <div className="timeline-step done">AI response</div>
              <div className="timeline-step">Resolved</div>
            </div>
            <p style={{ color: "#667085" }}>Sample only. No live lookup or ownership verification was performed.</p>
          </div>
        )}
      </div>
    </main>
  );
}
