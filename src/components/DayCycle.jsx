"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useTransform,
} from "framer-motion";
import { Play, X } from "lucide-react";
import Plate from "./Plate";
import MomentsVideo from "./MomentsVideo";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useSectionProgress } from "@/hooks/useSectionProgress";

/*
 * "A day with NUVANA": the moments section.
 * The stage stays pinned while you scroll and the day passes: the sky moves from late
 * morning to festival night, the clock runs, and each moment's illustration takes the plate.
 * At night the diyas on the rooftop wall light one by one.
 * Reduced motion: four still cards, one per moment, with the film underneath.
 */

const moments = [
  {
    id: "desk",
    short: "Desk",
    title: "At your desk",
    body: "A handful between meetings or study sessions, from a pouch that zips shut again.",
    img: "/assets/illustrations/handful.webp",
    alt: "A handful of NUVANA mix",
    minutes: 11 * 60,
    sky: ["#D9E8DE", "#FCF0DC"],
  },
  {
    id: "chai",
    short: "Chai",
    title: "With evening chai",
    body: "A small plate next to your cup, when you want something more than biscuits.",
    img: "/assets/illustrations/tea-time.webp",
    alt: "A cup of chai with nuts beside it",
    minutes: 17 * 60 + 30,
    sky: ["#B9727A", "#F2B866"],
  },
  {
    id: "home",
    short: "Home",
    title: "Shared at home",
    body: "A bowl on the table for the family, for guests, or for whoever walks past.",
    img: "/assets/illustrations/bowl-of-mix.webp",
    alt: "A glass bowl of the mix",
    minutes: 20 * 60,
    sky: ["#0F2733", "#1E3D3C"],
  },
  {
    id: "gift",
    short: "Gift",
    title: "As a gift",
    body: "A box that looks the part for festivals, visits and thank-yous.",
    img: "/assets/illustrations/gifting.webp",
    alt: "A green gift box with a gold ribbon and a NUVANA tag",
    minutes: 21 * 60 + 30,
    sky: ["#06150F", "#11372A"],
  },
];

// Scroll stops: start, the middle of each moment, end.
const STOPS = [0, 0.125, 0.375, 0.625, 0.875, 1];
const along = (first, list, last) => [first, ...list, last];
// Parapet colours follow the sky stops used in MovingDay.

const INK = "#3A2214";
const CREAM = "#F6E9D0";

const clock = (m) => {
  const h24 = Math.floor(m / 60) % 24;
  const mins = Math.floor((m % 60) / 5) * 5;
  const h = h24 % 12 || 12;
  return { time: `${h}:${String(mins).padStart(2, "0")}`, half: h24 < 12 ? "am" : "pm" };
};

// Stable pseudo-random numbers, so the server and browser place the stars the same way.
const rand = (i) => {
  const x = Math.sin(i * 91.7 + 47.3) * 43758.5453;
  return x - Math.floor(x);
};
const r2 = (v) => Math.round(v * 100) / 100; // rounded, so server and browser styles match exactly
const stars = Array.from({ length: 46 }, (_, i) => ({
  left: r2(rand(i) * 100),
  top: r2(4 + rand(i + 100) * 52),
  size: r2(1 + rand(i + 200) * 2.2),
  delay: r2(rand(i + 300) * 3),
}));
const DIYAS = [6, 19, 32, 45, 58, 71, 84, 95];

export default function DayCycle() {
  const reduced = usePrefersReducedMotion();
  return reduced ? <StillDay /> : <MovingDay />;
}

function MovingDay() {
  const ref = useRef(null);
  const p = useSectionProgress(ref);
  const [index, setIndex] = useState(0);
  const [filmOpen, setFilmOpen] = useState(false);

  // Fetch all four illustrations up front so the plate never shows empty while one loads.
  useEffect(() => {
    moments.forEach((m) => {
      const img = new Image();
      img.src = m.img;
    });
  }, []);

  // Which moment is showing. Chai hands over to home a little early, together with the
  // sky turning dark and the type turning light (see FLIP below).
  useMotionValueEvent(p, "change", (v) => {
    const i = v < 0.25 ? 0 : v < 0.47 ? 1 : v < 0.75 ? 2 : 3;
    setIndex((cur) => (cur === i ? cur : i));
  });

  // Sky and type colours through the day.
  // The sunset holds until late in the chai moment, then drops quickly to a deep dusk, so type
  // never sits on a mid-tone sky. Type flips from dark to light inside that drop.
  const SKY = [0, 0.125, 0.375, 0.44, 0.5, 0.625, 0.875, 1];
  const [sunset, night, festival] = [moments[1].sky, moments[2].sky, moments[3].sky];
  const skyTop = useTransform(p, SKY, ["#CFE0D6", moments[0].sky[0], sunset[0], sunset[0], "#22304A", night[0], festival[0], festival[0]]);
  const skyBottom = useTransform(p, SKY, ["#FBEFD9", moments[0].sky[1], sunset[1], sunset[1], "#6E4A45", night[1], festival[1], festival[1]]);
  const sky = useMotionTemplate`linear-gradient(to bottom, ${skyTop}, ${skyBottom})`;
  const FLIP = [0, 0.46, 0.48, 1];
  const ink = useTransform(p, FLIP, [INK, INK, CREAM, CREAM]);
  const soft = useTransform(p, FLIP, ["rgba(58,34,20,0.8)", "rgba(58,34,20,0.8)", "rgba(246,233,208,0.8)", "rgba(246,233,208,0.8)"]);
  const accent = useTransform(p, [0, 0.2, 0.3, 0.46, 0.48, 1], ["#004B39", "#004B39", "#5A2A12", "#5A2A12", "#DEB870", "#DEB870"]);

  // Clock
  const minutes = useTransform(p, STOPS, along(9 * 60 + 30, moments.map((m) => m.minutes), 22 * 60));
  const time = useTransform(minutes, (m) => clock(m).time);
  const half = useTransform(minutes, (m) => clock(m).half);

  // Sun: rises left, sets right around chai time. Moon comes up after.
  const sunT = useTransform(p, [0, 0.125, 0.375, 0.5], [0.12, 0.35, 0.86, 1.06]);
  const sunX = useTransform(sunT, (t) => `${8 + 84 * t}%`);
  const sunY = useTransform(sunT, (t) => `${70 - 56 * Math.sin(Math.PI * Math.min(t, 1.2))}%`);
  const sunColor = useTransform(p, [0, 0.2, 0.42], ["#FFF7DF", "#FFF1C9", "#F59A4A"]);
  const sunOpacity = useTransform(p, [0.44, 0.5], [1, 0]);
  const moonOpacity = useTransform(p, [0.52, 0.62], [0, 1]);
  const moonX = useTransform(p, [0.52, 1], ["90%", "82%"]);
  const moonY = useTransform(p, [0.52, 0.7, 1], ["30%", "17%", "13%"]);
  const starOpacity = useTransform(p, [0.5, 0.66], [0, 1]);
  const plateGlow = useTransform(p, [0.55, 0.8], [0, 1]);

  const jumpTo = (i) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const y = top + ((i + 0.5) / moments.length) * (el.offsetHeight - window.innerHeight);
    window.scrollTo({ top: y, behavior: "smooth" });
  };

  const m = moments[index];
  const now = clock(m.minutes);

  return (
    <section ref={ref} id="moments" className="relative h-[400vh]" aria-labelledby="moments-title">
      <motion.div className="sticky top-0 h-[100svh] overflow-hidden" style={{ background: sky }}>
        {/* Sky */}
        <motion.div className="pointer-events-none absolute inset-0" style={{ opacity: starOpacity }} aria-hidden="true">
          {stars.map((s, i) => (
            <span
              key={i}
              className="twinkle absolute rounded-full bg-[#FFF3D6]"
              style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
            />
          ))}
        </motion.div>
        <motion.div className="pointer-events-none absolute inset-0" style={{ x: sunX, y: sunY, opacity: sunOpacity }} aria-hidden="true">
          <motion.span
            className="absolute left-0 top-0 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-28 sm:w-28"
            style={{ background: sunColor, boxShadow: "0 0 80px 30px rgba(255,214,140,0.45)" }}
          />
        </motion.div>
        <motion.div className="pointer-events-none absolute inset-0" style={{ x: moonX, y: moonY, opacity: moonOpacity }} aria-hidden="true">
          <span
            className="absolute left-0 top-0 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F6E9D0] sm:h-20 sm:w-20"
            style={{
              WebkitMaskImage: "radial-gradient(circle at 68% 38%, transparent 44%, #000 45%)",
              maskImage: "radial-gradient(circle at 68% 38%, transparent 44%, #000 45%)",
              filter: "drop-shadow(0 0 18px rgba(246,233,208,0.45))",
            }}
          />
        </motion.div>
        <FestoonLights p={p} />

        {/* Words and plate */}
        <div className="container-x relative z-10 flex h-full flex-col pb-[7.5rem] pt-20 sm:pb-36 sm:pt-28">
          <motion.h2 id="moments-title" style={{ color: ink }} className="max-w-xl text-3xl sm:text-5xl">
            Made for the moments between meals
          </motion.h2>

          <div className="grid flex-1 content-center items-center gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">
            {/* Plate */}
            <div className="relative mx-auto lg:order-2">
              <motion.div
                aria-hidden="true"
                className="absolute -inset-[18%] rounded-full"
                style={{ opacity: plateGlow, background: "radial-gradient(closest-side, rgba(255,190,110,0.45), rgba(255,170,80,0.12) 60%, transparent)" }}
              />
              <Plate src={m.img} id={m.id} alt={m.alt} className="w-[min(56vw,29svh)] sm:w-[min(40vw,34svh)] lg:w-[min(28rem,46svh)]" imgClassName="w-[80%]" />
            </div>

            {/* Clock and words */}
            <div className="text-center lg:order-1 lg:text-left" aria-live="polite">
              <motion.p style={{ color: accent }} className="font-serif text-6xl leading-none tabular-nums sm:text-8xl lg:text-[8.5rem]">
                <span className="sr-only">{`${now.time} ${now.half}`}</span>
                <motion.span aria-hidden="true">{time}</motion.span>
                <motion.span aria-hidden="true" className="ml-2 align-top text-xl sm:text-3xl">
                  {half}
                </motion.span>
              </motion.p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <motion.h3 style={{ color: ink }} className="mt-3 font-serif text-2xl italic sm:mt-5 sm:text-4xl">
                    {m.title}
                  </motion.h3>
                  <motion.p style={{ color: soft }} className="mx-auto mt-2 max-w-md text-[0.98rem] sm:text-lg lg:mx-0">
                    {m.body}
                  </motion.p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Moments and film */}
          <motion.div style={{ color: ink }} className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 lg:justify-between">
            <nav aria-label="Moments of the day" className="flex items-center gap-1 sm:gap-2">
              {moments.map((mo, i) => (
                <button
                  key={mo.id}
                  type="button"
                  onClick={() => jumpTo(i)}
                  aria-current={i === index ? "step" : undefined}
                  aria-label={`${mo.title}, ${clock(mo.minutes).time} ${clock(mo.minutes).half}`}
                  className="group flex flex-col items-center gap-1.5 px-2 py-1 text-sm"
                >
                  <span className={`transition-opacity ${i === index ? "opacity-100" : "opacity-60 group-hover:opacity-90"}`}>{mo.short}</span>
                  <span className={`block h-[3px] rounded-full bg-current transition-all duration-500 ${i === index ? "w-8" : "w-3 opacity-40"}`} />
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => setFilmOpen(true)}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm shadow-[inset_0_0_0_1px_currentColor] backdrop-blur-sm transition-colors hover:bg-white/10"
            >
              <Play size={15} className="translate-x-px" /> Watch the film
            </button>
          </motion.div>
        </div>

        <Parapet p={p} />
      </motion.div>

      <FilmDialog open={filmOpen} onClose={() => setFilmOpen(false)} />
    </section>
  );
}

/* A rooftop wall (chhat parapet) with a row of clay diyas. The diyas light one by one at night. */
function Parapet({ p }) {
  const wall = useTransform(p, STOPS, ["#E4CBA2", "#E6CDA4", "#C9905F", "#15302A", "#0C221B", "#0C221B"]);
  const ledge = useTransform(p, STOPS, ["#F0DDBB", "#F1DFBD", "#D9A774", "#1D3D34", "#143127", "#143127"]);
  const jali = useTransform(p, STOPS, ["#CDAE80", "#CFB083", "#A9703F", "#0A1B16", "#071511", "#071511"]);
  const warm = useTransform(p, [0.8, 0.95], [0, 1]);
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0" aria-hidden="true">
      {/* warm light the diyas throw on the wall */}
      <motion.div
        className="absolute inset-x-0 bottom-0 h-40"
        style={{ opacity: warm, background: "linear-gradient(to top, rgba(255,166,77,0.0), rgba(255,166,77,0.22) 55%, transparent)" }}
      />
      <div className="relative h-14">
        {DIYAS.map((left, i) => (
          <Diya key={left} left={left} i={i} p={p} />
        ))}
      </div>
      <motion.div className="h-2.5 shadow-[0_2px_0_rgba(0,0,0,0.08)]" style={{ background: ledge }} />
      <motion.div className="flex h-16 justify-center gap-7 overflow-hidden pt-3 sm:h-20 sm:gap-9" style={{ background: wall }}>
        {Array.from({ length: 48 }, (_, k) => (
          <motion.span key={k} className="h-9 w-4 shrink-0 rounded-t-full sm:h-11 sm:w-5" style={{ background: jali }} />
        ))}
      </motion.div>
    </div>
  );
}

function Diya({ left, i, p }) {
  const start = 0.78 + i * 0.014;
  const flame = useTransform(p, [start, start + 0.02], [0, 1]);
  return (
    <div className="absolute bottom-0 w-9 -translate-x-1/2 sm:w-11" style={{ left: `${left}%` }}>
      <motion.div className="absolute -top-5 left-1/2 h-14 w-14 -translate-x-1/2 rounded-full" style={{ opacity: flame, background: "radial-gradient(closest-side, rgba(255,196,102,0.75), rgba(255,150,60,0.25) 55%, transparent)" }} />
      <motion.div className="absolute bottom-[13px] left-1/2 h-4 w-2.5 -translate-x-1/2 sm:h-5 sm:w-3" style={{ opacity: flame }}>
        <span className="flicker block h-full w-full" style={{ animationDelay: `${i * 0.23}s` }}>
          <svg viewBox="0 0 10 16" className="h-full w-full">
            <defs>
              <linearGradient id={`flame-${i}`} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="#FF8A2B" />
                <stop offset="0.55" stopColor="#FFC24A" />
                <stop offset="1" stopColor="#FFF3C4" />
              </linearGradient>
            </defs>
            <path d="M5 0 C8 5 10 9 5 16 C0 9 2 5 5 0 Z" fill={`url(#flame-${i})`} />
          </svg>
        </span>
      </motion.div>
      <svg viewBox="0 0 36 14" className="relative block w-full">
        <path d="M1 3 Q18 4 35 3 Q31 13 18 13 Q5 13 1 3 Z" fill="#8E4B24" />
        <path d="M1 3 Q18 4 35 3 Q33 6 18 6 Q3 6 1 3 Z" fill="#B5652F" />
        <ellipse cx="18" cy="3.4" rx="17" ry="1.6" fill="#6E3617" />
      </svg>
    </div>
  );
}

/* Festival lights strung across the top of the sky, on only at the last moment. */
function FestoonLights({ p }) {
  const wire = useTransform(p, [0.74, 0.8], [0, 0.5]);
  const bulbs = useTransform(p, [0.8, 0.86], [0, 1]);
  const n = 22;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-16 h-10 sm:top-20 sm:h-14" aria-hidden="true">
      <motion.svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" style={{ opacity: wire }}>
        <path d="M0,0 Q50,100 100,0" fill="none" stroke="#E8D3A8" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </motion.svg>
      <motion.div className="absolute inset-0" style={{ opacity: bulbs }}>
        {Array.from({ length: n - 1 }, (_, k) => {
          const t = (k + 1) / n;
          return (
            <span
              key={k}
              className="twinkle absolute h-1.5 w-1.5 -translate-x-1/2 rounded-full sm:h-2 sm:w-2"
              style={{
                left: `${r2(t * 100)}%`,
                top: `${r2(200 * t * (1 - t))}%`,
                background: k % 3 === 0 ? "#FFD27A" : k % 3 === 1 ? "#FFB86B" : "#FFF0C2",
                boxShadow: "0 0 10px 3px rgba(255,200,110,0.55)",
                animationDelay: `${(k % 5) * 0.4}s`,
              }}
            />
          );
        })}
      </motion.div>
    </div>
  );
}

/* The 15-second film, in an overlay. */
function FilmDialog({ open, onClose }) {
  const closeRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="NUVANA through the day, a 15-second film"
          className="fixed inset-0 z-[70] grid place-items-center bg-[#06150F]/85 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="relative w-full max-w-4xl"
            initial={{ scale: 0.96, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="absolute -top-12 right-0 grid h-10 w-10 place-items-center rounded-full bg-cream text-forest-deep"
              aria-label="Close the film"
            >
              <X size={20} />
            </button>
            <MomentsVideo />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* Reduced motion: the same four moments, still. */
function StillDay() {
  return (
    <section id="moments" className="bg-band py-20 text-cream sm:py-28" aria-labelledby="moments-title">
      <div className="container-x">
        <h2 id="moments-title" className="max-w-xl text-4xl sm:text-5xl">
          Made for the moments between meals
        </h2>
        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {moments.map((m) => {
            const c = clock(m.minutes);
            return (
              <li key={m.id} className="overflow-hidden rounded-2xl ring-1 ring-cream/15">
                <div className="grid place-items-center py-8" style={{ background: `linear-gradient(to bottom, ${m.sky[0]}, ${m.sky[1]})` }}>
                  <Plate src={m.img} id={m.id} alt={m.alt} className="w-40" imgClassName="w-[80%]" />
                </div>
                <div className="p-5">
                  <p className="font-serif text-3xl text-[#DEB870]">
                    {c.time} <span className="text-base">{c.half}</span>
                  </p>
                  <h3 className="mt-1 font-serif text-2xl italic">{m.title}</h3>
                  <p className="mt-2 text-[0.98rem] text-cream/75">{m.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="mt-12">
          <MomentsVideo />
        </div>
      </div>
    </section>
  );
}
