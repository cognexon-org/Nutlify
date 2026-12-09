"use client";

import { motion } from "framer-motion";
import { contactLink } from "@/config/site";
import { fresh, purpose } from "@/data/roadmap";

/*
 * What we're working on next: NUVANA Fresh (the morning counter) and NUVANA Purpose
 * (nutrition-led packaged foods). All words and statuses live in src/data/roadmap.js.
 */
export default function NextLines() {
  return (
    <section id="next" className="section" aria-labelledby="next-title">
      <div className="container-x">
        <div className="max-w-2xl">
          <h2 id="next-title" className="text-4xl text-ink sm:text-5xl">
            What we’re working on next
          </h2>
          <p className="mt-5 max-w-prose text-muted">
            Beyond the Originals, Nutlify is growing in two directions: {fresh.name}, a morning counter for freshly made
            food, and {purpose.name}, packaged foods that each set out to do one thing well.
          </p>
        </div>

        <Fresh />
        <Purpose />
      </div>
    </section>
  );
}

/* NUVANA Fresh: the counter and its draft morning menu. */
function Fresh() {
  const gate = fresh.gates[fresh.gate];
  return (
    <div className="mt-16 grid items-start gap-12 border-t border-line pt-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
      <div>
        <h3 className="text-3xl text-ink sm:text-4xl">{fresh.name}</h3>
        <p className="mt-2 font-serif text-lg italic text-gold">{fresh.kind}</p>
        <p className="mt-4 max-w-prose text-muted">{fresh.intro}</p>
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Made for">
          {fresh.occasions.map((o) => (
            <li key={o} className="rounded-full border border-line px-3 py-1.5 text-sm text-ink">
              {o}
            </li>
          ))}
        </ul>
        <Tracker steps={fresh.gates} current={fresh.gate} label="Launch gates" />
        <p className="mt-3 text-sm text-muted">
          Now: {gate.hint}. Prices are set only after costing and a customer pilot.
        </p>
        <a
          href={contactLink(`Hi Nutlify, please tell me when the ${fresh.name} counter opens.`)}
          target="_blank"
          rel="noreferrer"
          className="btn-primary mt-8"
        >
          Tell me when the counter opens
        </a>
      </div>

      <MenuBoard />
    </div>
  );
}

/* A counter awning that rolls down over a forest-green menu board. */
function MenuBoard() {
  return (
    <div className="relative mx-auto w-full max-w-xl" aria-label={`${fresh.name} draft morning menu`} role="group">
      <motion.div
        aria-hidden="true"
        className="relative z-10 -mx-3 origin-top sm:-mx-5"
        initial={{ scaleY: 0 }}
        whileInView={{ scaleY: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="h-3 rounded-t-md bg-walnut" />
        <div className="awning-stripes h-10 sm:h-12" />
        <div className="awning-scallops h-[13px]" />
      </motion.div>

      <motion.div
        className="relative -mt-[13px] rounded-b-2xl bg-forest-deep px-6 pb-7 pt-9 text-cream ring-1 ring-[#DEB870]/25 sm:px-9"
        initial={{ opacity: 0, y: -8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, delay: 0.5 }}
      >
        <div className="flex items-baseline justify-between gap-4">
          <p className="font-serif text-2xl text-[#DEB870] sm:text-3xl">Morning menu</p>
          <p className="text-right text-xs text-cream/60">Draft recipes, in kitchen trials</p>
        </div>

        <p className="mt-6 text-sm text-cream/60">The first four</p>
        <ul className="mt-2 divide-y divide-cream/10">
          {fresh.menu.first.map((item, i) => (
            <MenuItem key={item.name} item={item} i={i} />
          ))}
        </ul>

        <p className="mt-7 text-sm text-cream/60">Added after the pilot</p>
        <ul className="mt-2 divide-y divide-cream/10 opacity-75">
          {fresh.menu.later.map((item, i) => (
            <MenuItem key={item.name} item={item} i={i + fresh.menu.first.length} />
          ))}
        </ul>

        <p className="mt-6 border-t border-dashed border-cream/20 pt-4 text-xs leading-relaxed text-cream/55">
          Prices, portions and full allergen details will be listed here once recipes are final. The draft menu
          includes milk, soy, wheat, peanut and tree nuts.
        </p>
      </motion.div>
    </div>
  );
}

function MenuItem({ item, i }) {
  return (
    <motion.li
      className="py-3"
      initial={{ opacity: 0, x: -8 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.4, delay: 0.7 + i * 0.08 }}
    >
      <p className="font-serif text-xl leading-snug">{item.name}</p>
      <p className="mt-0.5 text-sm text-cream/65">{item.with}</p>
    </motion.li>
  );
}

/* NUVANA Purpose: one shared empty label, then a card per product. */
function Purpose() {
  return (
    <div className="mt-20 border-t border-line pt-14">
      <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1.3fr)_auto] md:gap-16">
        <div>
          <h3 className="text-3xl text-ink sm:text-4xl">{purpose.name}</h3>
          <p className="mt-4 max-w-prose text-muted">{purpose.intro}</p>
          <a
            href={contactLink(`Hi Nutlify, please tell me when ${purpose.name} products launch.`)}
            target="_blank"
            rel="noreferrer"
            className="btn-ghost mt-7"
          >
            Tell me when they launch
          </a>
        </div>
        <EmptyLabel />
      </div>

      <ul className="mt-12 grid gap-5 md:grid-cols-2">
        {purpose.products.map((p) => (
          <PurposeCard key={p.id} p={p} />
        ))}
      </ul>
    </div>
  );
}

const STATUS = {
  priority: { label: "In development", className: "border-gold/60 bg-gold/10 text-ink" },
  later: { label: "Next in line", className: "border-line text-muted" },
  hold: { label: "On hold", className: "border-line text-muted" },
};

function PurposeCard({ p }) {
  const status = STATUS[p.status] || STATUS.later;
  const active = p.status === "priority";
  return (
    <li className={`flex flex-col rounded-2xl border p-6 sm:p-7 ${active ? "border-line bg-bg" : "border-line/70 bg-surface/40"}`}>
      <div className="flex items-start justify-between gap-4">
        <h4 className={`font-serif text-3xl ${active ? "text-ink" : "text-ink/80"}`}>{p.name}</h4>
        <span className={`mt-1.5 shrink-0 rounded-full border px-3 py-1 text-xs ${status.className}`}>{status.label}</span>
      </div>
      <p className="mt-1 text-[0.98rem] text-ink/90">{p.format}</p>
      <p className="mt-1 font-serif text-lg italic text-gold">{p.madeWith}</p>
      {p.aim && (
        <p className="mt-4 text-[0.98rem] text-muted">
          <span className="text-ink">Aim: </span>
          {p.aim}
        </p>
      )}
      {active ? (
        <>
          <Tracker steps={purpose.stages} current={p.stage} label="Development stage" />
          <p className="mt-3 text-sm text-muted">
            Now: {purpose.stages[p.stage].hint}.
          </p>
        </>
      ) : (
        <p className="mt-auto pt-6 text-sm text-muted">
          {p.status === "hold"
            ? "Waiting for a written regulatory opinion before any commercial development."
            : "Planned after the first two products."}
        </p>
      )}
    </li>
  );
}

/* The label every Purpose pack will carry, left blank until lab results exist. */
function EmptyLabel() {
  return (
    <div className="graph-paper relative mx-auto grid w-full max-w-[20rem] place-items-center rounded-2xl border border-line p-7 md:mx-0">
      <div className="relative w-full max-w-[15rem] border-2 border-ink bg-bg px-4 pb-4 pt-3 text-ink">
        <p className="font-sans text-lg font-semibold">Nutrition</p>
        <p className="text-xs text-muted">per serving</p>
        <div className="mt-2 border-t-[6px] border-ink" />
        <dl>
          {["Energy", "Protein", "Total sugars", "Sodium", "Calcium"].map((r) => (
            <div key={r} className="flex items-baseline justify-between gap-4 border-b border-ink/30 py-1.5 text-sm">
              <dt>{r}</dt>
              <dd className="w-12 border-b border-dashed border-ink/40" aria-label="not yet tested" />
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs leading-snug text-muted">Filled in only from lab tests of the finished food.</p>
        <motion.span
          aria-hidden="true"
          className="absolute -right-5 top-6 rounded-md border-2 border-gold/80 bg-bg/85 px-2.5 py-1 font-serif text-base italic text-gold"
          initial={{ scale: 1.6, opacity: 0, rotate: -20 }}
          whileInView={{ scale: 1, opacity: 1, rotate: -8 }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ type: "spring", stiffness: 380, damping: 18, delay: 0.2 }}
        >
          Awaiting lab results
        </motion.span>
      </div>
    </div>
  );
}

/* Dots for a sequence of stages, with the current one highlighted. */
function Tracker({ steps, current, label }) {
  return (
    <ol className="mt-7 flex items-center" aria-label={label}>
      {steps.map((s, i) => (
        <li key={s.name} className="flex flex-1 items-center last:flex-none" aria-current={i === current ? "step" : undefined}>
          <span className="flex flex-col items-start gap-1.5">
            <span
              className={`block h-3 w-3 rounded-full border-2 ${
                i < current ? "border-brand bg-brand" : i === current ? "border-gold bg-gold ring-4 ring-gold/20" : "border-line bg-bg"
              }`}
            />
            <span className={`text-xs sm:text-sm ${i === current ? "font-medium text-ink" : "text-muted"}`}>{s.name}</span>
          </span>
          {i < steps.length - 1 && <span className={`mx-1.5 mb-5 h-px flex-1 sm:mx-2 ${i < current ? "bg-brand" : "bg-line"}`} />}
        </li>
      ))}
    </ol>
  );
}
