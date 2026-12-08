"use client";

import { useEffect, useState } from "react";

export function DemoBadge({ alwaysDemo = false, label = "Demo mode" }: { alwaysDemo?: boolean; label?: string }) {
  const [mode, setMode] = useState<"mock" | "live" | "invalid" | null>(null);
  useEffect(() => {
    if (alwaysDemo) return;
    fetch("/api/mode", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          setMode("invalid");
          return;
        }
        const body = await response.json();
        setMode(body.mode);
      })
      .catch(() => setMode("invalid"));
  }, [alwaysDemo]);

  if (alwaysDemo) {
    return <div className="demo-badge" title="This section uses demonstration data">{label}</div>;
  }
  if (mode === "live") return null;
  const statusLabel = mode === "mock" ? "Demo mode" : mode === "invalid" ? "Mode unavailable" : "Checking mode";
  return <div className="demo-badge" title={mode === "mock" ? "This interface is using demonstration data" : "Application data mode"}>{statusLabel}</div>;
}
