// components/experience/Timeline.tsx
// Renders a vertical timeline of experience / education entries.
// Each card slides in from the left with a staggered delay as the user scrolls.
// A continuous vertical line runs through the centre-left, with a dot
// at each entry point. The current role gets a pulsing dot and a "Current role" tag.
"use client";

import { motion } from "framer-motion";
import { experiences, certifications } from "@/lib/data";

// Colour-code the entry type badge
const typeBadgeClass: Record<string, string> = {
  "Full-time":  "bg-terracotta/15 text-terracotta border-terracotta/30",
  "Internship": "bg-cream/10      text-cream      border-cream/25",
  "Education":  "bg-warm/10       text-warm/60    border-warm/20",
  "Research":   "bg-cream/10      text-cream      border-cream/25",
  "Academic":   "bg-warm/10       text-warm/60    border-warm/20",
};

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-warm/65 text-sm leading-relaxed">
          <span className="mt-[0.6rem] h-1 w-1 shrink-0 rounded-full bg-terracotta/70" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Timeline() {
  return (
    <div className="max-w-3xl mx-auto px-6 pb-20">
      <div className="relative">

      {/* Vertical guide line: spans the entries only, not the certifications */}
      <div className="absolute left-[0.35rem] top-0 bottom-0 w-px bg-warm/8" />

      <ul className="space-y-6">
        {experiences.map((exp, i) => (
          <motion.li
            key={exp.id}
            // Each card slides in from the left, staggered by index
            initial={{ opacity: 0, x: -32 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55, delay: i * 0.08, ease: "easeOut" }}
            className="relative flex gap-6 md:gap-8"
          >
            {/* Timeline dot: pulses for the current role */}
            <div className="shrink-0 mt-1 flex flex-col items-center z-10">
              {exp.current ? (
                <span className="relative flex h-3 w-3 rounded-full ring-4 ring-background">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-terracotta/60" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-terracotta" />
                </span>
              ) : (
                <div className="w-3 h-3 rounded-full bg-terracotta/50 ring-4 ring-background" />
              )}
            </div>

            {/* Card */}
            <div
              className={`
                flex-1 bg-surface rounded-2xl p-5 border transition-colors duration-300
                ${exp.current
                  ? "border-terracotta/30 hover:border-terracotta/50"
                  : "border-warm/5 hover:border-terracotta/20"}
              `}
            >
              {/* Top row: company + badges, then title + period */}
              <div className="mb-3">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <p className="text-warm/40 text-xs uppercase tracking-widest">
                    {exp.company}
                  </p>
                  <span
                    className={`
                      text-[10px] px-2 py-0.5 rounded-full border
                      tracking-wider uppercase shrink-0
                      ${typeBadgeClass[exp.type] ?? typeBadgeClass["Full-time"]}
                    `}
                  >
                    {exp.type}
                  </span>
                  {exp.current && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full tracking-wider uppercase shrink-0 bg-terracotta text-background font-medium">
                      Current role
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-xl text-cream whitespace-pre-line mb-1">{exp.title}</h3>
                <span className="text-warm/35 text-xs">{exp.period}</span>
              </div>

              {/* Location */}
              <p className="text-warm/30 text-xs mb-3">📍 {exp.location}</p>

              {/* Description: only rendered when non-empty */}
              {exp.description && (
                <p className="text-warm/75 text-sm leading-relaxed mb-4 whitespace-pre-line">{exp.description}</p>
              )}

              {exp.highlights && <Bullets items={exp.highlights} />}

              {/* Nested side role (e.g. mentorship program) */}
              {exp.sideRole && (
                <div className="mt-5 pt-4 border-t border-warm/5">
                  <p className="text-cream text-sm font-medium">{exp.sideRole.title}</p>
                  <p className="text-warm/35 text-xs mb-3">{exp.sideRole.period}</p>
                  <Bullets items={exp.sideRole.highlights} />
                </div>
              )}
            </div>
          </motion.li>
        ))}
      </ul>
      </div>

      {/* Certifications */}
      {certifications.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="mt-12 pl-12 md:pl-14"
        >
          <p className="text-terracotta text-xs tracking-[0.3em] uppercase mb-3">Certifications</p>
          <ul className="space-y-2">
            {certifications.map((c) => (
              <li key={c.name} className="flex items-baseline justify-between gap-4 text-sm">
                <span className="text-warm/75">{c.name}</span>
                <span className="text-warm/35 text-xs shrink-0">{c.date}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      )}
    </div>
  );
}
