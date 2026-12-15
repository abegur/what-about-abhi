"use client";
// components/checkout/LiveStats.tsx
// The Track your order numbers and the two Insights lines, from /api/stats (totals only,
// cached for five minutes). A row keeps its loading bar until its number arrives, as in the
// prototype; an Insights line keeps its bar, under "Still counting", until there is enough data.

import { useEffect, useState, type CSSProperties } from "react";
import type { PublicStats } from "@/types/analytics";
import { insightLines, type InsightsCopy } from "@/lib/insightsHelpers";

type Labels = { visitors: string; experience: string; project: string; eggs: string };

function Row({ label, value, width }: { label: string; value?: string; width: number }) {
  return (
    <li>
      <span>{label}</span>
      {value ? <b>{value}</b> : <i className="skel" style={{ "--w": `${width}px` } as CSSProperties}></i>}
    </li>
  );
}

const BAR_WIDTHS = ["100%", "72%"];

export default function LiveStats({ labels, names, insights }: { labels: Labels; names: Record<string, string>; insights: InsightsCopy }) {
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

  const lines = stats ? insightLines(stats, insights, names) : null;

  return (
    <>
    <ol className="tracker">
      <Row label={labels.visitors} value={count(stats?.visitors_this_month)} width={84} />
      <Row label={labels.experience} value={name(stats?.most_opened_experience?.id)} width={112} />
      <Row label={labels.project} value={name(stats?.most_opened_project?.id)} width={96} />
      <Row label={labels.eggs} value={count(stats?.easter_eggs_found)} width={48} />
    </ol>
    <h4>{insights.title}</h4>
    {lines?.some((line) => !line) && (
      <p className="note note--start"><span className="live" aria-hidden="true"></span>{insights.counting}</p>
    )}
    {(lines ?? [null, null]).map((line, i) =>
      line
        ? <p key={i} className="insight">{line}</p>
        : <i key={i} className="skel" style={{ "--w": BAR_WIDTHS[i] } as CSSProperties}></i>
    )}
    </>
  );
}
