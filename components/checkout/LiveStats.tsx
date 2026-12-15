"use client";
// components/checkout/LiveStats.tsx
// The Track your order numbers, from /api/stats (totals only, cached for five minutes).
// A row keeps its loading bar until its number arrives, as in the prototype.

import { useEffect, useState, type CSSProperties } from "react";
import type { PublicStats } from "@/types/analytics";

type Labels = { visitors: string; experience: string; project: string; eggs: string };

function Row({ label, value, width }: { label: string; value?: string; width: number }) {
  return (
    <li>
      <span>{label}</span>
      {value ? <b>{value}</b> : <i className="skel" style={{ "--w": `${width}px` } as CSSProperties}></i>}
    </li>
  );
}

export default function LiveStats({ labels, names }: { labels: Labels; names: Record<string, string> }) {
  const [stats, setStats] = useState<PublicStats | null>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/stats")
      .then((r) => r.json())
      .then((d) => { if (live && d?.ok) setStats(d as PublicStats); })
      .catch(() => {});
    return () => { live = false; };
  }, []);

  const count = (n?: number) => (typeof n === "number" ? n.toLocaleString("en-US") : undefined);
  const name = (id?: string) => (id ? names[id] : undefined);

  return (
    <ol className="tracker">
      <Row label={labels.visitors} value={count(stats?.visitors_this_month)} width={84} />
      <Row label={labels.experience} value={name(stats?.most_opened_experience?.id)} width={112} />
      <Row label={labels.project} value={name(stats?.most_opened_project?.id)} width={96} />
      <Row label={labels.eggs} value={count(stats?.easter_eggs_found)} width={48} />
    </ol>
  );
}
