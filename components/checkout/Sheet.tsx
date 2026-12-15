// components/checkout/Sheet.tsx
// The sheet that rises over the checkout: one pane at a time, for a wallet card, a project,
// Track your order, or What is this?. Opening, closing, the card flight and swipe-to-close
// live in behavior/sheet.ts. Markup matches prototypes/checkout/index.html.

import type { CSSProperties } from "react";
import { help, shelf, trackOrder, wallet, type ShelfProject, type WalletCard } from "@/lib/data";
import { Txn } from "./Thread";
import LiveStats from "./LiveStats";

function PaneHead({ id, mini, title, meta }: { id: string; mini: React.ReactNode; title: string; meta: string }) {
  return (
    <div className="pane__head">
      {mini}
      <div>
        <h3 id={`pane-${id}`} tabIndex={-1}>{title}</h3>
        <div className="pane__meta">{meta}</div>
      </div>
    </div>
  );
}

function RolePane({ card }: { card: WalletCard }) {
  return (
    <section className="pane" data-pane={card.id} hidden>
      <PaneHead id={card.id} mini={<span className={`mini card--${card.finish}`} aria-hidden="true"></span>} title={card.title} meta={card.meta} />
      <div className="pane__fig hl"></div>
      {card.lede && <p className="pane__lede">{card.lede}</p>}
      {card.activity.length > 0 && (
        <>
          <h4>Activity</h4>
          <ul className="activity">
            {card.activity.map((row) => <Txn key={row.what} {...row} card={card.id} />)}
          </ul>
        </>
      )}
    </section>
  );
}

function ProjectPane({ project: p }: { project: ShelfProject }) {
  return (
    <section className="pane" data-pane={p.id} hidden>
      <PaneHead
        id={p.id}
        mini={<span className={`mini mini--square card--${p.finish}`} aria-hidden="true">{p.art === "mark" ? "ab." : null}</span>}
        title={p.name}
        meta={p.meta}
      />
      <div className="pane__fig hl"></div>
      <p className="pane__lede">{p.lede}</p>
      <ul className="chips">{p.chips.map((c) => <li key={c}>{c}</li>)}</ul>
      {(p.github || p.story) && (
        <div className="pane__actions">
          {p.github && <a className="btn btn--ghost btn--block" href={p.github} data-track="project_github_click" data-track-project={p.id}>View on GitHub</a>}
          {p.story && <button className="btn btn--ghost btn--block" type="button" data-pane="help" data-track="help_open">The story behind it</button>}
        </div>
      )}
    </section>
  );
}

function InsightsPane() {
  const names = Object.fromEntries([...wallet, ...shelf].map((x) => [x.id, x.name]));
  return (
    <section className="pane" data-pane="insights" hidden>
      <PaneHead id="insights" mini={<span className="mini mini--square" aria-hidden="true"><span className="live"></span></span>} title={trackOrder.title} meta={trackOrder.sub} />
      <div className="pane__fig hl"></div>
      <LiveStats labels={trackOrder.stats} names={names} />
      <h4>Insights</h4>
      <i className="skel" style={{ "--w": "100%" } as CSSProperties}></i>
      <i className="skel" style={{ "--w": "72%" } as CSSProperties}></i>
    </section>
  );
}

function HelpPane() {
  return (
    <section className="pane" data-pane="help" hidden>
      <PaneHead id="help" mini={<span className="mini mini--square" aria-hidden="true">?</span>} title={help.title} meta={help.meta} />
      <div className="pane__fig hl"></div>
      <p className="pane__lede">{help.lede}</p>
      <ul className="activity">
        <Txn what={help.whyTitle} detail={help.why} />
      </ul>
      <h4>Built with</h4>
      <ul className="chips">{help.builtWith.map((c) => <li key={c}>{c}</li>)}</ul>
    </section>
  );
}

export default function Sheet() {
  return (
    <dialog className="sheet" id="sheet" aria-labelledby={`pane-${wallet[0].id}`}>
      <div className="sheet__bar"><span className="grabber" aria-hidden="true"></span><button className="done" type="button" data-close>Done</button></div>
      <div className="sheet__body" id="sheet-body">
        {wallet.map((card) => <RolePane key={card.id} card={card} />)}
        {shelf.map((p) => <ProjectPane key={p.id} project={p} />)}
        <InsightsPane />
        <HelpPane />
      </div>
    </dialog>
  );
}
