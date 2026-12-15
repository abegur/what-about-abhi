// components/checkout/Thread.tsx
// Words inside a dropdown answer as a message thread from Abhi: one bubble per sentence.
// Rendered on the server, so without JavaScript every bubble simply shows. The first time the
// dropdown opens, the behaviour script types the bubbles out (behavior/dropdowns.ts).

import { slug } from "@/lib/slug";

/** Same split as the prototype: after . ! or ? when the next sentence starts with a capital, quote or bracket. */
export function sentences(text: string): string[] {
  return text.trim().replace(/([.!?])\s+(?=[A-Z“"(])/g, "$1\u0000").split("\u0000");
}

export default function Thread({ text }: { text: string }) {
  return (
    <div className="thread-wrap">
      <ol className="thread">
        {sentences(text).map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      <span className="thread__who" aria-hidden="true">ab</span>
    </div>
  );
}

/** One expandable row (a role's activity, The honest why): title, amount, and the thread.
 *  `card` marks a role's activity row, so opening it sends experience_detail_open. */
export function Txn({ what, amount, word, detail, card }: { what: string; amount?: string; word?: boolean; detail: string; card?: string }) {
  const track = card ? { "data-track": "experience_detail_open", "data-track-card": card, "data-track-detail": slug(what) } : {};
  return (
    <li>
      <details className="txn" {...track}>
        <summary>
          <span className="txn__what">{what}</span>
          {amount ? <span className={word ? "txn__amt txn__amt--word" : "txn__amt"}>{amount}</span> : <span></span>}
          <span className="plus" aria-hidden="true"></span>
        </summary>
        <Thread text={detail} />
      </details>
    </li>
  );
}
