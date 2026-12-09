"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useTransform } from "framer-motion";
import { Scissors } from "lucide-react";
import { mixes } from "@/data/mixes";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useSectionProgress } from "@/hooks/useSectionProgress";

/*
 * "Open the pack": the What's inside section.
 * The section is tall and its stage stays pinned while you scroll through it.
 * Scrolling drives one sequence: scissors cut along the pouch's tear notch, the top strip
 * flies off, and the mix's ingredients burst out and settle in a ring around the pouch.
 * Switching mix replays the burst. Visitors who prefer reduced motion get the settled
 * layout with no pinning.
 */

const ease = [0.22, 1, 0.36, 1];

// Where each ingredient settles, as % of the stage (x, y). Chosen by how many ingredients a mix has.
const layouts = {
  5: [[17, 20], [83, 20], [86, 60], [14, 60], [50, 89]],
  4: [[16, 24], [84, 24], [16, 70], [84, 70]],
};
function ringLayout(n) {
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return [50 + Math.cos(a) * 36, 52 + Math.sin(a) * 36];
  });
}

const MOUTH = -22; // the pouch's open top, as % of the stage from its centre
const TEAR = 7; // the tear notch, as % of the pouch height (matches the printed notch)
const BURST = 0.36; // scroll progress where ingredients start flying out

// Zigzag tear edge shared by the pouch body and the strip that comes off.
const zig = Array.from({ length: 21 }, (_, i) => `${i * 5}% ${TEAR + (i % 2 ? 0.9 : -0.6)}%`);
const bodyClip = `polygon(${zig.join(", ")}, 100% 100%, 0% 100%)`;
const stripClip = `polygon(0% 0%, 100% 0%, ${[...zig].reverse().join(", ")})`;

// Stable pseudo-random numbers, so the server and browser draw the same particles.
const rand = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return Math.round((x - Math.floor(x)) * 1000) / 1000;
};

export default function OpenPack() {
  const [mixId, setMixId] = useState(mixes[0].id);
  const [active, setActive] = useState(null);
  const [switches, setSwitches] = useState(0);
  const reduced = usePrefersReducedMotion();
  const ref = useRef(null);
  const p = useSectionProgress(ref, { still: reduced });

  const mix = mixes.find((m) => m.id === mixId);
  const spots = layouts[mix.ingredients.length] || ringLayout(mix.ingredients.length);

  useEffect(() => {
    mixes.forEach((m) =>
      [m.pouch, ...m.ingredients.map((i) => i.img)].filter(Boolean).forEach((src) => {
        const img = new Image();
        img.src = src;
      })
    );
  }, []);

  const switchMix = (id) => {
    if (id === mixId) return;
    setMixId(id);
    setActive(null);
    setSwitches((s) => s + 1);
  };

  const cueOpacity = useTransform(p, [0, 0.12], [1, 0]);

  return (
    <section
      id="inside"
      ref={ref}
      aria-labelledby="inside-title"
      className={reduced ? "section" : "relative h-[280vh]"}
    >
      <div className={reduced ? "" : "sticky top-0 flex h-[100svh] items-center overflow-hidden pt-16 sm:pt-20"}>
        <div className="container-x grid w-full items-center gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10">
          {/* Words */}
          <div>
            <h2 id="inside-title" className="max-w-[20ch] text-3xl text-ink sm:text-5xl">
              What’s inside each mix
            </h2>

            <div role="tablist" aria-label="Choose a mix" className="mt-5 inline-flex rounded-full border border-line p-1 sm:mt-8">
              {mixes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={mixId === m.id}
                  aria-controls="mix-panel"
                  onClick={() => switchMix(m.id)}
                  className={`relative whitespace-nowrap rounded-full px-3 py-2 text-[0.8rem] font-medium transition-colors sm:px-5 sm:text-sm ${
                    mixId === m.id ? "text-on-brand" : "text-muted hover:text-ink"
                  }`}
                >
                  {mixId === m.id && (
                    <motion.span
                      layoutId="mix-pill"
                      className="absolute inset-0 rounded-full bg-brand"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">{m.name}</span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mix.id}
                id="mix-panel"
                role="tabpanel"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="hidden lg:block"
              >
                <p className="descriptor mt-8 text-sm">{mix.descriptor}</p>
                <p className="mt-3 max-w-prose text-muted">{mix.description}</p>
                <ul className="mt-6 max-w-lg border-t border-line">
                  {mix.ingredients.map((i) => (
                    <li key={i.name}>
                      <button
                        type="button"
                        onMouseEnter={() => setActive(i.name)}
                        onMouseLeave={() => setActive(null)}
                        onFocus={() => setActive(i.name)}
                        onBlur={() => setActive(null)}
                        className={`flex w-full items-center gap-3 border-b border-line/60 px-2 py-2.5 text-left transition-colors ${
                          active === i.name ? "bg-surface" : ""
                        }`}
                      >
                        <span className="h-3 w-3 shrink-0 rounded-full ring-1 ring-ink/10" style={{ background: i.color }} />
                        <span className="text-lg text-ink">{i.name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 max-w-lg text-sm text-muted">The full ingredient list is printed on every pack.</p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Stage */}
          <div className="flex flex-col items-center">
            <div
              key={reduced ? "still" : "moving"}
              className="relative aspect-square w-[min(92vw,50svh)] sm:w-[min(80vw,52svh)] lg:w-[min(40rem,72svh)]"
            >
              <Ring p={p} reduced={reduced} />
              <Glow p={p} />
              <AnimatePresence initial={false}>
                <Pouch key={mix.id} mix={mix} p={p} reduced={reduced} />
              </AnimatePresence>
              {!reduced && <Particles key={`p-${mix.id}`} mix={mix} p={p} />}
              {switches > 0 && !reduced && <SwitchBurst key={`s-${switches}`} mix={mix} />}
              {mix.ingredients.map((ing, i) => (
                <Flyer
                  key={`${mix.id}-${ing.name}`}
                  ing={ing}
                  i={i}
                  spot={spots[i]}
                  p={p}
                  replay={switches > 0}
                  active={active}
                  setActive={setActive}
                />
              ))}
              {!reduced && (
                <motion.p
                  style={{ opacity: cueOpacity }}
                  className="pointer-events-none absolute inset-x-0 -bottom-2 text-center text-sm text-muted"
                  aria-hidden="true"
                >
                  Scroll to open the pack
                </motion.p>
              )}
            </div>

            {/* Small screens: what the mix is, under the stage */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mix.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-6 max-w-md text-center lg:hidden"
              >
                <p className="descriptor text-xs sm:text-sm">{mix.descriptor}</p>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{mix.description}</p>
                <ul className="sr-only">
                  {mix.ingredients.map((i) => (
                    <li key={i.name}>{i.name}</li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* The pouch. Its top strip is a second copy of the image, clipped along the tear line. */
function Pouch({ mix, p, reduced }) {
  const jolt = useTransform(p, [0.24, 0.3, 0.36, 0.44], [0, -5, 2, 0]);
  const drop = useTransform(p, [0.24, 0.3, 0.44], ["0%", "2%", "0%"]);
  const stripX = useTransform(p, [0.26, 0.44], ["0%", "26%"]);
  const stripY = useTransform(p, [0.26, 0.44], ["0%", "-34%"]);
  const stripR = useTransform(p, [0.26, 0.44], [0, 32]);
  const stripO = useTransform(p, [0.36, 0.46], [1, 0]);
  const cutX = useTransform(p, [0.06, 0.26], ["0%", "90%"]);
  const cutO = useTransform(p, [0.02, 0.06, 0.26, 0.3], [0, 1, 1, 0]);
  const alt = `NUVANA ${mix.name} pouch`;

  return (
    <motion.div
      className="absolute inset-0 grid place-items-center"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.45, ease }}
    >
      <motion.div
        className="relative aspect-[602/967] h-[52%] drop-shadow-[0_30px_28px_rgba(40,24,12,0.35)]"
        style={reduced ? undefined : { rotate: jolt, y: drop }}
      >
        {reduced ? (
          <img src={mix.pouch} alt={alt} className="absolute inset-0 h-full w-full" draggable="false" />
        ) : (
          <>
            <img src={mix.pouch} alt={alt} className="absolute inset-0 h-full w-full" style={{ clipPath: bodyClip }} draggable="false" />
            <motion.img
              src={mix.pouch}
              alt=""
              aria-hidden="true"
              draggable="false"
              className="absolute inset-0 h-full w-full"
              style={{ clipPath: stripClip, x: stripX, y: stripY, rotate: stripR, opacity: stripO, transformOrigin: "96% 7%" }}
            />
            {/* Cut line and scissors */}
            <motion.div className="pointer-events-none absolute inset-x-[3%]" style={{ top: `${TEAR}%`, opacity: cutO }} aria-hidden="true">
              <div className="border-t-[1.5px] border-dashed border-gold/80" />
              <motion.div className="absolute inset-x-0 -top-[11px]" style={{ x: cutX }}>
                <span className="grid h-[22px] w-[22px] place-items-center rounded-full bg-gold text-cream shadow-md">
                  <Scissors size={13} strokeWidth={2.25} className="-rotate-90" />
                </span>
              </motion.div>
            </motion.div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

/* One ingredient: flies from the pouch mouth to its spot as you scroll, then floats. */
function Flyer({ ing, i, spot, p, replay, active, setActive }) {
  const [tx, ty] = spot;
  const dx = tx - 50;
  const dy = ty - 50;
  const dir = dx >= 0 ? 1 : -1;
  const t0 = BURST + i * 0.045;
  const t1 = t0 + 0.11;
  const t2 = t0 + 0.26;
  const apex = Math.min(dy, MOUTH) - 14;

  const x = useTransform(p, [t0, t1, t2], ["0%", `${dx * 0.55}%`, `${dx}%`]);
  const y = useTransform(p, [t0, t1, t2], [`${MOUTH}%`, `${apex}%`, `${dy}%`]);
  const scale = useTransform(p, [t0, t1, t2], [0.3, 0.95, 1]);
  const rotate = useTransform(p, [t0, t1, t2], [dir * -70, dir * -20, 0]);
  const opacity = useTransform(p, [t0, t0 + 0.025], [0, 1]);
  const labelOpacity = useTransform(p, [t2 - 0.05, t2], [0, 1]);

  const dim = active && active !== ing.name;
  const lit = active === ing.name;

  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ x, y, scale, rotate, opacity }}>
      <motion.div
        className="absolute inset-0"
        initial={replay ? { x: `${-dx}%`, y: `${MOUTH - dy}%`, scale: 0.3, opacity: 0 } : false}
        animate={{ x: "0%", y: "0%", scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 15, delay: i * 0.06 }}
      >
        <div className="absolute left-1/2 top-1/2 w-[26%] -translate-x-1/2 -translate-y-1/2">
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 4 + i * 0.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <motion.div
              className="pointer-events-auto flex flex-col items-center"
              animate={{ scale: lit ? 1.1 : 1, opacity: dim ? 0.45 : 1 }}
              transition={{ duration: 0.25 }}
              onMouseEnter={() => setActive(ing.name)}
              onMouseLeave={() => setActive(null)}
            >
              <img
                src={ing.img}
                alt=""
                draggable="false"
                className="h-auto w-full drop-shadow-[0_14px_14px_rgba(40,24,12,0.25)]"
              />
              <motion.span
                aria-hidden="true"
                style={{ opacity: labelOpacity }}
                className="mt-0.5 whitespace-nowrap font-serif text-sm text-ink sm:text-lg"
              >
                {ing.name}
              </motion.span>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* A thin gold ring that draws itself once everything has landed, tying the blend together. */
function Ring({ p, reduced }) {
  const length = useTransform(p, [0.72, 0.96], [0, 1]);
  const opacity = useTransform(p, [0.7, 0.76], [0, 1]);
  return (
    <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      <motion.ellipse
        cx="50"
        cy="53"
        rx="38"
        ry="35"
        fill="none"
        stroke="rgb(var(--gold))"
        strokeOpacity="0.45"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
        style={reduced ? { pathLength: 1 } : { pathLength: length, opacity }}
      />
    </svg>
  );
}

function Glow({ p }) {
  const opacity = useTransform(p, [0.3, 0.7], [0.35, 1]);
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-[12%] rounded-full"
      style={{
        opacity,
        background: "radial-gradient(closest-side, rgb(var(--gold) / 0.22), rgb(var(--gold) / 0.08) 55%, transparent)",
      }}
    />
  );
}

/* Crumbs of the mix that fly out with the burst, tied to scroll. */
function Particles({ mix, p }) {
  const colors = mix.ingredients.map((i) => i.color);
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {Array.from({ length: 16 }, (_, k) => (
        <Crumb key={k} k={k} color={colors[k % colors.length]} p={p} />
      ))}
    </div>
  );
}
function Crumb({ k, color, p }) {
  const a = -Math.PI * (0.1 + rand(k) * 0.8); // upward fan
  const d = 18 + rand(k + 50) * 26;
  const t0 = BURST - 0.02 + rand(k + 9) * 0.08;
  // Positions are % of the stage: the wrapper fills the stage, so its translate is stage-relative.
  const x = useTransform(p, [t0, t0 + 0.22], ["0%", `${Math.cos(a) * d}%`]);
  const y = useTransform(
    p,
    [t0, t0 + 0.1, t0 + 0.22],
    [`${MOUTH}%`, `${MOUTH + Math.sin(a) * d}%`, `${MOUTH + Math.sin(a) * d + 12}%`]
  );
  const opacity = useTransform(p, [t0, t0 + 0.02, t0 + 0.16, t0 + 0.22], [0, 1, 1, 0]);
  const size = Math.round(6 + rand(k + 3) * 8);
  return (
    <motion.div className="absolute inset-0" style={{ x, y, opacity }}>
      <span
        className="absolute left-1/2 top-1/2 rounded-full"
        style={{ width: size, height: Math.round(size * 0.75), background: color, transform: `translate(-50%, -50%) rotate(${Math.round(rand(k) * 180)}deg)` }}
      />
    </motion.div>
  );
}

/* The same crumbs, played on a timer when someone switches mix after the pack is open. */
function SwitchBurst({ mix }) {
  const colors = mix.ingredients.map((i) => i.color);
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {Array.from({ length: 14 }, (_, k) => {
        const a = -Math.PI * (0.1 + rand(k + 20) * 0.8);
        const d = 70 + rand(k + 70) * 110;
        const size = Math.round(6 + rand(k + 5) * 8);
        return (
          <motion.span
            key={k}
            className="absolute left-1/2 rounded-full"
            style={{ top: "28%", width: size, height: Math.round(size * 0.75), background: colors[k % colors.length] }}
            initial={{ x: 0, y: 0, opacity: 0 }}
            animate={{
              x: [0, Math.cos(a) * d],
              y: [0, Math.sin(a) * d, Math.sin(a) * d + 60],
              opacity: [0, 1, 0],
            }}
            transition={{ duration: 0.9, ease: "easeOut", delay: rand(k) * 0.1 }}
          />
        );
      })}
    </div>
  );
}
