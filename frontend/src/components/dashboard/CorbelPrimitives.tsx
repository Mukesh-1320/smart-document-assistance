"use client";

import Link from "next/link";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { ArrowUp, Info, Layers, X } from "lucide-react";
import "./corbel.css";

/* ── Shared Types & Constants ───────────────────────────────────────────── */
export interface DocumentItem {
  _id: string;
  title: string;
  createdAt: string;
  fileType?: string;
}

export interface User {
  name?: string;
  email?: string;
  avatar?: string;
}

export type CorbelPalette = "pastel" | "mono" | "ocean" | "sage";
export type CorbelTheme = "light" | "dark";
export type TimeScope = "all" | "month" | "week";

export const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];
export const BACK: [number, number, number, number] = [0.22, 1, 0.36, 1];

/* ── Helpers ────────────────────────────────────────────────────────────── */
export const num = (n: number) => Math.round(n).toLocaleString("en-US");
const fillY = (v: number, max: number) =>
  (1 - Math.min(1, max > 0 ? v / max : 0)) * 100;

export function initialsOf(name: string) {
  return (
    name
      .replace(/[^a-zA-Z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase())
      .join("") || "SD"
  );
}

export function hueFromString(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) % 360;
  }
  return h;
}

export function relTimeFromDate(dateStr?: string) {
  if (!dateStr) return "No activity";
  const ts = new Date(dateStr).getTime();
  if (Number.isNaN(ts)) return "Unknown";
  const min = Math.max(0, (Date.now() - ts) / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${Math.round(min)} min ago`;
  if (min < 1440) return `${Math.round(min / 60)} h ago`;
  const d = Math.round(min / 1440);
  return d === 1 ? "yesterday" : `${d} days ago`;
}

export function formatDate(dateStr?: string) {
  if (!dateStr) return "No uploads";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "Unknown";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function normalizeFileType(fileType?: string) {
  if (!fileType) return "DOC";
  const cleaned = fileType.includes("/")
    ? fileType.split("/").pop() || fileType
    : fileType.replace(/^\./, "");
  return cleaned.toUpperCase().slice(0, 8);
}

/* ── Motion Primitives ──────────────────────────────────────────────────── */
export function Count({
  value,
  format = num,
  duration = 1.15,
  delay = 0,
  className,
}: {
  value: number;
  format?: (n: number) => string;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => format(v));

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, {
      duration,
      delay,
      ease: [0.33, 1, 0.68, 1],
    });
    return () => c.stop();
  }, [value, duration, delay, reduce, mv]);

  return <motion.span className={className}>{text}</motion.span>;
}

export function RiseTitle({ text }: { text: string }) {
  const words = text.split(" ");
  let n = 0;
  return (
    <h1
      aria-label={text}
      className="text-[28px] font-semibold leading-[1.08] tracking-[-0.025em] lg:text-[clamp(28px,2.5vw,38px)]"
    >
      {words.map((w, wi) => (
        <span key={`${text}-${wi}`} aria-hidden="true">
          <span className="inline-block overflow-hidden pb-[.08em] align-top -mb-[.08em]">
            {[...w].map((c, ci) => {
              const d = n++ * 0.018;
              return (
                <motion.span
                  key={ci}
                  className="inline-block"
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.75, ease: EXPO, delay: d }}
                >
                  {c}
                </motion.span>
              );
            })}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </h1>
  );
}

export function InfoDot({ text }: { text: string }) {
  return (
    <span
      className="cb-faint inline-grid place-items-center rounded-full"
      tabIndex={0}
      role="note"
      aria-label={text}
      title={text}
    >
      <Info size={14} aria-hidden="true" />
    </span>
  );
}

export function Segmented<T extends string>({
  items,
  value,
  onChange,
  label,
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  const i = Math.max(
    0,
    items.findIndex((x) => x.id === value)
  );
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const n =
      (i + (e.key === "ArrowRight" ? 1 : items.length - 1)) % items.length;
    const next = items[n];
    if (!next) return;
    onChange(next.id);
    e.currentTarget.querySelectorAll("button")[n]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      onKeyDown={onKey}
      className="cb-well relative inline-grid auto-cols-fr grid-flow-col rounded-full p-[3px]"
    >
      <span
        className="pointer-events-none absolute inset-y-[3px] left-[3px]"
        style={{ width: `calc((100% - 6px) / ${items.length})` }}
        aria-hidden="true"
      >
        <motion.span
          className="block h-full rounded-full bg-[var(--cb-glass-3)] shadow-[0_2px_8px_rgba(20,40,56,.1)] [.cb[data-theme=dark]_&]:bg-white/15"
          initial={false}
          animate={{ x: `${i * 100}%` }}
          transition={{ duration: 0.5, ease: EXPO }}
        />
      </span>
      {items.map((it) => {
        const on = it.id === value;
        return (
          <button
            key={it.id}
            type="button"
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(it.id)}
            className={`relative z-[1] inline-flex h-8 items-center justify-center whitespace-nowrap rounded-full px-3.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
              on ? "" : "cb-muted hover:text-[var(--cb-text)]"
            }`}
          >
            {it.label}
          </button>
        );
      })}
    </div>
  );
}

export function Land({
  i = 0,
  className = "",
  children,
  label,
}: {
  i?: number;
  className?: string;
  children: ReactNode;
  label?: string;
}) {
  return (
    <motion.section
      aria-label={label}
      className={className}
      initial={{ opacity: 0, y: 26, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.85, ease: EXPO, delay: 0.05 + i * 0.07 }}
    >
      {children}
    </motion.section>
  );
}

/* ── KPI Tile & Micro-Charts ────────────────────────────────────────────── */
export function KpiTile({
  i,
  tone,
  label,
  tip,
  valueNode,
  badgeText,
  deltaPositive = true,
  footerLabel,
  footerHref,
  onFooterClick,
  children,
}: {
  i: number;
  tone: "sky" | "mint" | "lemon" | "coral";
  label: string;
  tip: string;
  valueNode: ReactNode;
  badgeText: string;
  deltaPositive?: boolean;
  footerLabel: string;
  footerHref?: string;
  onFooterClick?: () => void;
  children: ReactNode;
}) {
  const footerClasses =
    "cb-muted inline-flex w-full items-center gap-1.5 border-t border-dashed border-[var(--cb-line-2)] pt-2.5 text-left text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:decoration-current max-sm:text-xs cursor-pointer";

  return (
    <motion.article
      className={`cb-tile cb-${tone} grid min-w-0 gap-3 px-5 pb-4 pt-[18px] max-sm:gap-2 max-sm:p-3.5`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: BACK, delay: 0.18 + i * 0.07 }}
      whileHover={{ y: -3, transition: { duration: 0.4, ease: BACK } }}
    >
      <h2 className="cb-muted flex items-center gap-1.5 text-[12.5px] font-semibold">
        {label} <InfoDot text={tip} />
      </h2>
      <div className="flex items-end justify-between gap-3">
        <div className="grid min-w-0 gap-2">
          <p className="whitespace-nowrap text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[22px]">
            {valueNode}
          </p>
          <p className="cb-faint flex flex-wrap items-center gap-1.5 text-[12px]">
            <span className={`cb-delta ${deltaPositive ? "" : "is-down"}`}>
              <ArrowUp size={11} strokeWidth={2.4} aria-hidden="true" />
              {badgeText}
            </span>
          </p>
        </div>
        <div
          className="flex h-11 w-[84px] flex-none items-end justify-end max-sm:hidden"
          aria-hidden="true"
        >
          {children}
        </div>
      </div>
      {footerHref ? (
        <Link href={footerHref} className={footerClasses}>
          {footerLabel}
        </Link>
      ) : (
        <button type="button" onClick={onFooterClick} className={footerClasses}>
          {footerLabel}
        </button>
      )}
    </motion.article>
  );
}

export function MiniBars({ values, delay }: { values: number[]; delay: number }) {
  const max = Math.max(1, ...values);
  return (
    <span className="flex h-[42px] items-stretch gap-[5px]">
      {values.map((v, i) => (
        <span
          key={i}
          className="cb-well relative w-[13px] overflow-hidden rounded-[5px]"
        >
          <motion.span
            className="absolute inset-0 rounded-[5px]"
            style={{
              background:
                i === values.length - 1 ? "var(--cb-primary)" : "var(--cb-c2)",
            }}
            initial={{ y: "100%" }}
            animate={{ y: `${fillY(Math.max(v, max * 0.14), max)}%` }}
            transition={{ duration: 1, ease: EXPO, delay: delay + i * 0.08 }}
          />
        </span>
      ))}
    </span>
  );
}

export function Spark({ values, delay }: { values: number[]; delay: number }) {
  const id = useId().replace(/:/g, "");
  const pts = values.length >= 2 ? values : [0, 1, 1, 2, 1, 3, 2, 4];
  const lo = Math.min(...pts) * 0.85;
  const hi = Math.max(lo + 1, ...pts);
  const xy = pts.map(
    (v, i) =>
      [4 + i * (76 / (pts.length - 1)), 34 - ((v - lo) / (hi - lo)) * 28] as const
  );
  const line = xy
    .map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  const end = xy[xy.length - 1] ?? [80, 20];

  return (
    <svg viewBox="0 0 84 40" className="h-10 w-[84px] overflow-visible">
      <defs>
        <linearGradient id={`${id}g`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--cb-c1)", stopOpacity: 0.28 }} />
          <stop offset="1" style={{ stopColor: "var(--cb-c1)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <motion.path
        d={`${line} L80 40 L4 40 Z`}
        fill={`url(#${id}g)`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: delay + 0.5 }}
      />
      <motion.path
        d={line}
        fill="none"
        stroke="var(--cb-c1)"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, ease: IN_OUT, delay }}
      />
      <motion.circle
        cx={end[0]}
        cy={end[1]}
        r={3.2}
        fill="var(--cb-surface)"
        stroke="var(--cb-c1)"
        strokeWidth={2.2}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5, ease: BACK, delay: delay + 1.05 }}
      />
    </svg>
  );
}

export function MiniRing({ share, delay }: { share: number; delay: number }) {
  const clamped = Math.max(0, Math.min(1, share));
  return (
    <span className="relative h-[46px] w-[46px]">
      <svg viewBox="0 0 44 44" className="h-full w-full -rotate-90">
        <circle
          cx="22"
          cy="22"
          r="17"
          fill="none"
          strokeWidth={5}
          stroke="var(--cb-well)"
        />
        <motion.circle
          cx="22"
          cy="22"
          r="17"
          fill="none"
          strokeWidth={5}
          stroke="var(--cb-c3)"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: clamped }}
          transition={{ duration: 1.3, ease: IN_OUT, delay }}
        />
      </svg>
      <b className="absolute inset-0 grid place-items-center text-[11px] font-semibold">
        <Count
          value={clamped * 100}
          format={(n) => `${Math.round(n)}%`}
          duration={1.3}
          delay={delay}
        />
      </b>
    </span>
  );
}

export function Equaliser({ values, delay }: { values: number[]; delay: number }) {
  const max = Math.max(1, ...values);
  return (
    <span className="flex h-[42px] items-stretch gap-[3px]">
      {values.map((v, i) => (
        <span
          key={i}
          className="cb-well relative w-[5px] overflow-hidden rounded-[3px]"
        >
          <motion.span
            className="absolute inset-0 rounded-[3px]"
            style={{
              background:
                i === values.length - 1 ? "var(--cb-primary)" : "var(--cb-c2)",
            }}
            initial={{ y: "100%" }}
            animate={{ y: `${fillY(Math.max(v, max * 0.2), max)}%` }}
            transition={{ duration: 0.9, ease: EXPO, delay: delay + i * 0.04 }}
          />
        </span>
      ))}
    </span>
  );
}

/* ── Semicircular Activity Gauge ────────────────────────────────────────── */
const TICKS = 31;
const GAUGE_ARC = "M30 125 A90 90 0 0 1 210 125";
const TICK_LINES = Array.from({ length: TICKS }, (_, i) => {
  const a = Math.PI - (i / (TICKS - 1)) * Math.PI;
  const r1 = 104;
  const r2 = i % 5 === 0 ? 113 : 109;
  return {
    x1: 120 + r1 * Math.cos(a),
    y1: 125 - r1 * Math.sin(a),
    x2: 120 + r2 * Math.cos(a),
    y2: 125 - r2 * Math.sin(a),
  };
});

export function ActivityGauge({ score, delta }: { score: number; delta: number }) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const v = useMotionValue(0);
  const first = useRef(true);

  useEffect(() => {
    if (reduce) {
      v.set(score);
      return;
    }
    const c = animate(v, score, {
      duration: 1.5,
      delay: first.current ? 0.35 : 0,
      ease: IN_OUT,
    });
    first.current = false;
    return () => c.stop();
  }, [score, reduce, v]);

  const len = useTransform(v, (x) => x / 100);
  const kx = useTransform(v, (x) => 120 + 90 * Math.cos(Math.PI - (x / 100) * Math.PI));
  const ky = useTransform(v, (x) => 125 - 90 * Math.sin(Math.PI - (x / 100) * Math.PI));
  const txt = useTransform(v, (x) => String(Math.round(x)));
  const [lit, setLit] = useState(-1);

  useMotionValueEvent(v, "change", (x) => {
    const n = x > 0.5 ? Math.round((x / 100) * (TICKS - 1)) : -1;
    setLit((p) => (p === n ? p : n));
  });

  return (
    <div className="relative mx-auto mt-1 w-full max-w-[270px]">
      <svg
        viewBox="0 0 240 136"
        className="block h-auto w-full overflow-visible"
        role="img"
        aria-label={`Workspace score ${score} of 100`}
      >
        <defs>
          <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" style={{ stopColor: "var(--cb-c2)" }} />
            <stop offset=".55" style={{ stopColor: "var(--cb-c1)" }} />
            <stop offset="1" style={{ stopColor: "var(--cb-c4)" }} />
          </linearGradient>
        </defs>
        <g>
          {TICK_LINES.map((t, i) => (
            <line
              key={i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke="var(--cb-primary)"
              strokeWidth={2}
              strokeLinecap="round"
              style={{ opacity: i <= lit ? 0.85 : 0.14, transition: "opacity .25s" }}
            />
          ))}
        </g>
        <path
          d={GAUGE_ARC}
          fill="none"
          stroke="var(--cb-well)"
          strokeWidth={16}
          strokeLinecap="round"
        />
        <motion.path
          d={GAUGE_ARC}
          fill="none"
          stroke={`url(#${id}g)`}
          strokeWidth={16}
          strokeLinecap="round"
          style={{ pathLength: len }}
        />
        <motion.circle
          r={10}
          cx={kx}
          cy={ky}
          fill="var(--cb-surface)"
          stroke="var(--cb-primary)"
          strokeWidth={3}
        />
        <motion.circle r={4} cx={kx} cy={ky} fill="var(--cb-primary)" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 grid justify-items-center gap-0.5">
        <p className="flex items-center gap-1.5">
          <motion.b className="text-[34px] font-semibold leading-none tracking-[-0.035em]">
            {txt}
          </motion.b>
          <span className={`cb-delta ${delta < 0 ? "is-down" : ""}`}>
            <ArrowUp size={12} strokeWidth={2.4} aria-hidden="true" />
            {delta >= 0 ? "+" : "−"}
            {Math.abs(delta)}
          </span>
        </p>
        <small className="cb-faint text-xs">workspace index</small>
      </div>
    </div>
  );
}

/* ── Slide-Over Document Preview Sheet ──────────────────────────────────── */
export function DocumentSheet({
  doc,
  onClose,
}: {
  doc: DocumentItem | null;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!doc) return;
    const t = window.setTimeout(() => closeRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [doc, onClose]);

  const fmt = normalizeFileType(doc?.fileType);

  return (
    <AnimatePresence>
      {doc && (
        <div className="fixed inset-0 z-[70]">
          <motion.div
            className="absolute inset-0 bg-[rgba(14,24,32,.28)] backdrop-blur-[6px] [.cb[data-theme=dark]_&]:bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={doc.title}
            className="cb-float absolute bottom-3 right-3 top-3 flex w-[min(440px,calc(100vw-24px))] flex-col overflow-hidden rounded-[28px] max-sm:inset-0 max-sm:w-full max-sm:rounded-none"
            initial={{ x: "105%" }}
            animate={{ x: 0 }}
            exit={{ x: "105%" }}
            transition={{ duration: 0.52, ease: EXPO }}
          >
            <div className="flex items-center gap-3 border-b border-[var(--cb-line)] px-[22px] py-5">
              <span
                className="cb-thumb h-10 w-10 rounded-xl text-[13px]"
                style={{ ["--h" as string]: String(hueFromString(doc.title)) } as CSSProperties}
                aria-hidden="true"
              >
                {initialsOf(doc.title)}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-[18px] font-bold tracking-[-0.02em]">
                  {doc.title}
                </h2>
                <p className="cb-faint text-xs">
                  Uploaded {relTimeFromDate(doc.createdAt)}
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="cb-muted grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)] cursor-pointer"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="grid flex-1 content-start gap-4 overflow-y-auto p-[22px]">
              <div className="grid grid-cols-2 gap-3">
                <div className="cb-well rounded-[16px] p-3.5">
                  <p className="cb-faint text-xs font-semibold">Format</p>
                  <p className="mt-1 text-[15px] font-semibold">{fmt}</p>
                </div>
                <div className="cb-well rounded-[16px] p-3.5">
                  <p className="cb-faint text-xs font-semibold">Date added</p>
                  <p className="mt-1 text-[15px] font-semibold">
                    {formatDate(doc.createdAt)}
                  </p>
                </div>
              </div>

              <div className="cb-well rounded-[16px] p-4 space-y-1.5">
                <p className="cb-faint text-xs font-semibold">Document ID</p>
                <p className="break-all font-mono text-xs cb-muted">{doc._id}</p>
              </div>

              <div className="rounded-[16px] bg-[var(--cb-primary-soft)] p-4 text-[13px] text-[var(--cb-primary-ink)]">
                Open this file in your Documents library to inspect extracted
                text, search content, or download a copy.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[var(--cb-line)] px-[22px] py-3.5">
              <button type="button" className="cb-btn" onClick={onClose}>
                Close
              </button>
              <Link href="/documents" className="cb-btn cb-btn-ink">
                <Layers size={15} aria-hidden="true" />
                Open in Documents
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ── Loading Skeleton ───────────────────────────────────────────────────── */
export function DashboardSkeleton() {
  return (
    <div
      data-theme="light"
      data-palette="pastel"
      className="cb relative isolate min-h-screen w-full overflow-x-clip px-4 py-6 sm:px-6 lg:px-8"
    >
      <div
        className="cb-mesh pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <i />
        <i />
        <i />
      </div>
      <div className="mx-auto max-w-[100rem] animate-pulse space-y-4">
        <div className="flex items-center justify-between py-2">
          <div className="h-10 w-64 rounded-full bg-white/60" />
          <div className="h-9 w-40 rounded-full bg-white/60" />
        </div>
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {["cb-sky", "cb-mint", "cb-lemon", "cb-coral"].map((tone) => (
            <div key={tone} className={`cb-tile ${tone} h-36 opacity-75`} />
          ))}
        </div>
        <div className="grid grid-cols-12 gap-4">
          <div className="cb-ocean col-span-12 h-80 opacity-80 xl:col-span-4" />
          <div className="cb-pane col-span-12 h-80 xl:col-span-8" />
        </div>
        <div className="grid grid-cols-12 gap-4">
          <div className="cb-pane col-span-12 h-72 xl:col-span-5" />
          <div className="cb-pane col-span-12 h-72 xl:col-span-7" />
        </div>
      </div>
    </div>
  );
}