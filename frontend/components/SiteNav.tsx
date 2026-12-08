"use client";

import Link from "next/link";
import { Brand } from "./Brand";

export function SiteNav() {
  return (
    <header className="site-nav">
      <Brand />
      <nav aria-label="Primary navigation">
        <Link href="/help">Help center</Link>
        <Link href="/tickets/new">Submit a ticket</Link>
        <Link className="nav-admin" href="/admin">Admin</Link>
        <Link className="button button-small button-primary" href="/chat">Start a conversation</Link>
      </nav>
    </header>
  );
}
