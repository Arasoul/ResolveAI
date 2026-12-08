import Link from "next/link";
import { ArrowRight, Bot, Headphones, ShieldCheck, Zap } from "lucide-react";
import { DemoBadge } from "@/components/DemoBadge";
import { SiteNav } from "@/components/SiteNav";

export default function HomePage() {
  return (
    <main>
      <SiteNav />
      <DemoBadge />
      <section className="hero">
        <div className="hero-copy">
          <p className="hero-kicker">AI support operations</p>
          <h1>Instant answers.<br /><span>Real human support.</span></h1>
          <p className="hero-lead">ResolveAI brings knowledge-grounded AI and human oversight into one calm, transparent support experience.</p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/chat">Start a conversation <ArrowRight size={17} /></Link>
            <Link className="button button-secondary" href="/tickets/new">Submit a ticket</Link>
          </div>
          <Link className="track-link" href="/tickets/track">Track an existing request <ArrowRight size={14} /></Link>
        </div>
        <div className="support-window" aria-label="ResolveAI chat demonstration">
          <div className="window-bar">
            <span className="window-status" />
            <span>ResolveAI support</span>
            <span className="window-live">Usually replies instantly</span>
          </div>
          <div className="chat-preview">
            <div className="message customer">I forgot my password. How do I reset it?</div>
            <div className="message assistant">
              <span className="ai-label"><Bot size={13} /> AI answer</span>
              Open the sign-in page and select <strong>Forgot password</strong>. We will send a secure reset link to your account email.
              <span className="reply-note">Knowledge-grounded response</span>
            </div>
          </div>
          <Link className="preview-input" href="/chat" aria-label="Start a conversation">
            <span>Ask a question...</span><span className="preview-send" aria-hidden="true">↑</span>
          </Link>
        </div>
      </section>

      <section className="proof-strip" aria-label="Platform capabilities">
        <div><Zap size={17} /><span>Instant routing</span></div>
        <div><ShieldCheck size={17} /><span>Grounded answers</span></div>
        <div><Headphones size={17} /><span>Human escalation</span></div>
        <div><Bot size={17} /><span>Reviewable AI</span></div>
      </section>

      <section className="feature-section">
        <div className="section-heading">
          <p className="hero-kicker">One support layer</p>
          <h2>Automation with accountability.</h2>
        </div>
        <div className="feature-grid">
          <article><span className="feature-index">01</span><h3>Classified with context</h3><p>Requests are categorized and routed before the customer waits.</p></article>
          <article><span className="feature-index">02</span><h3>Grounded in knowledge</h3><p>Answers draw from support content instead of guessing from generic language.</p></article>
          <article><span className="feature-index">03</span><h3>Human when needed</h3><p>Important or sensitive requests move to an explicit support review path.</p></article>
        </div>
      </section>

      <section className="human-section">
        <div className="human-flow">
          <div className="flow-node"><Bot size={18} /><span>AI receives request</span></div>
          <div className="flow-line" />
          <div className="flow-node"><ShieldCheck size={18} /><span>Grounding check</span></div>
          <div className="flow-line" />
          <div className="flow-node active"><Headphones size={18} /><span>Human review if needed</span></div>
        </div>
        <div>
          <p className="hero-kicker">Human-in-the-loop</p>
          <h2>AI moves quickly. People stay in control.</h2>
          <p>ResolveAI separates automatic, human-reviewed, and failed or unavailable actions. Customers always receive clear status updates.</p>
        </div>
      </section>
    </main>
  );
}
