"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BarChart3 } from "lucide-react";
import { BACK, Count, EXPO, num } from "./CorbelPrimitives";

interface ChartDocument {
  _id?: string;
  title?: string;
  createdAt: string;
  fileType?: string;
}

type Props = {
  documents: ChartDocument[];
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function computeAxisMax(topValue: number) {
  const target = Math.max(4, Math.ceil(topValue * 1.15));
  const steps = [1, 2, 3, 4, 5, 10, 15, 20, 25, 50, 100, 250];
  const step =
    steps.find((s) => s * 4 >= target) ?? Math.ceil(target / 4 / 100) * 100;
  return step * 4;
}

function fillPercent(value: number, max: number) {
  if (max <= 0 || value <= 0) return 100;
  return (1 - Math.min(1, value / max)) * 100;
}

export default function DocumentsChart({ documents }: Props) {
  const reduce = useReducedMotion();
  const plotRef = useRef<HTMLDivElement>(null);
  const colsRef = useRef<HTMLDivElement>(null);
  const btnsRef = useRef<(HTMLButtonElement | null)[]>([]);

  const [plotHeight, setPlotHeight] = useState(232);
  const [entered, setEntered] = useState(false);
  const [capKey, setCapKey] = useState(0);

  const monthlyCounts = useMemo(() => {
    const counts = Array(12).fill(0) as number[];
    documents.forEach((doc) => {
      const d = new Date(doc.createdAt);
      if (!Number.isNaN(d.getTime())) {
        counts[d.getMonth()] += 1;
      }
    });
    return counts;
  }, [documents]);

  // Default focus to the most recent month with uploads (or current month)
  const defaultMonth = useMemo(() => {
    for (let i = 11; i >= 0; i--) {
      if (monthlyCounts[i] > 0) return i;
    }
    return new Date().getMonth();
  }, [monthlyCounts]);

  const [pinned, setPinned] = useState(defaultMonth);
  const [shown, setShown] = useState(defaultMonth);

  // Keep selection aligned when the timeframe filter updates the dataset
  useEffect(() => {
    setPinned(defaultMonth);
    setShown(defaultMonth);
  }, [defaultMonth]);

  useEffect(() => {
    const t = window.setTimeout(
      () => setEntered(true),
      reduce ? 0 : 1200
    );
    return () => window.clearTimeout(t);
  }, [reduce]);

  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.height > 0) {
        setPlotHeight(entry.contentRect.height);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const total = documents.length;
  const maxCount = Math.max(...monthlyCounts);
  const axisMax = computeAxisMax(maxCount);
  const avg = total / 12;

  const activeCount = monthlyCounts[shown] ?? 0;
  const share = total > 0 ? (activeCount / total) * 100 : 0;
  const diffFromAvg = activeCount - avg;
  const isPeak = activeCount > 0 && activeCount === maxCount;

  const barTop = (plotHeight * fillPercent(activeCount, axisMax)) / 100;
  const tipY = Math.max(-6, Math.min(plotHeight - 104, barTop - 104));

  const nearestMonth = (clientX: number) => {
    const box = colsRef.current?.getBoundingClientRect();
    if (!box || !box.width) return shown;
    return Math.max(
      0,
      Math.min(11, Math.floor(((clientX - box.left) / box.width) * 12))
    );
  };

  const handleKeyDown =
    (index: number) => (e: ReactKeyboardEvent<HTMLButtonElement>) => {
      const next =
        e.key === "ArrowRight"
          ? index + 1
          : e.key === "ArrowLeft"
            ? index - 1
            : e.key === "Home"
              ? 0
              : e.key === "End"
                ? 11
                : -1;
      if (next < 0 || next > 11) return;
      e.preventDefault();
      setPinned(next);
      setShown(next);
      btnsRef.current[next]?.focus();
    };

  if (total === 0) {
    return (
      <div className="cb-muted grid h-[270px] place-items-center text-center">
        <div className="grid justify-items-center gap-2">
          <span className="cb-well grid h-11 w-11 place-items-center rounded-2xl">
            <BarChart3 size={18} aria-hidden="true" />
          </span>
          <b className="text-sm font-semibold text-[var(--cb-text)]">
            No upload activity yet
          </b>
          <span className="max-w-xs text-xs">
            Upload your first document to visualize monthly activity here.
          </span>
        </div>
      </div>
    );
  }

  const glide = entered
    ? { duration: 0.5, ease: EXPO }
    : { duration: 0.7, ease: EXPO, delay: 1.05 };

  const hatchStyle = {
    background:
      "repeating-linear-gradient(-45deg, color-mix(in srgb, var(--cb-primary) 22%, transparent) 0 2px, transparent 2px 7px), color-mix(in srgb, var(--cb-primary) 5%, transparent)",
  };

  const lensStyle = {
    background:
      "linear-gradient(180deg, var(--cb-primary-2), var(--cb-primary) 42%, var(--cb-primary-ink))",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,.35)",
  };

  return (
    <div className="relative pt-3 pb-7 select-none">
      <div ref={plotRef} className="relative h-[232px] max-sm:h-[205px]">
        {/* Y-Axis: 5 dashed hairlines with integer labels */}
        <div
          className="absolute inset-0 flex flex-col justify-between"
          aria-hidden="true"
        >
          {Array.from({ length: 5 }, (_, i) => {
            const tickVal = Math.round(axisMax * (1 - i / 4));
            return (
              <div key={i} className="relative h-0 pl-9 max-sm:pl-8">
                <motion.i
                  className="block origin-left border-t border-dashed border-[var(--cb-line-2)]"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: 0.95,
                    ease: EXPO,
                    delay: 0.25 + i * 0.05,
                  }}
                />
                <span className="cb-faint absolute left-0 -top-2 w-7 text-right text-[11px] max-sm:w-6">
                  <Count value={tickVal} format={num} duration={0.75} />
                </span>
              </div>
            );
          })}
        </div>

        {/* Dashed Monthly Average Line */}
        <motion.div
          className="pointer-events-none absolute left-9 right-0 top-0 z-[2] h-0 border-t-[1.5px] border-dashed border-[var(--cb-c4)] max-sm:left-8"
          initial={{ opacity: 0, y: plotHeight }}
          animate={{ opacity: 1, y: plotHeight * (1 - avg / axisMax) }}
          transition={{ duration: 0.9, ease: EXPO, delay: entered ? 0.1 : 0.9 }}
          aria-hidden="true"
        >
          <span className="absolute -top-[21px] right-0 rounded-md bg-[var(--cb-sea-soft)] px-[7px] py-px text-[11px] font-semibold text-[var(--cb-sea)]">
            avg {avg < 10 ? avg.toFixed(1) : Math.round(avg)}/mo
          </span>
        </motion.div>

        {/* Interactive 12-Month Columns */}
        <div
          ref={colsRef}
          role="group"
          aria-label="Monthly document uploads. Use arrow keys to inspect each month."
          className="absolute inset-y-0 left-9 right-0 grid grid-cols-12 max-sm:left-8"
          onPointerMove={(e) => {
            if (e.pointerType === "mouse") {
              const i = nearestMonth(e.clientX);
              if (i !== shown) setShown(i);
            }
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setShown(pinned);
          }}
          onClick={(e) => {
            const i = nearestMonth(e.clientX);
            setPinned(i);
            setShown(i);
            setCapKey((k) => k + 1);
          }}
        >
          {/* Gliding Highlight Lens */}
          <motion.div
            className="pointer-events-none absolute inset-y-0 left-0 z-[1] flex justify-center"
            style={{ width: "calc(100% / 12)" }}
            initial={{ x: `${defaultMonth * 100}%`, opacity: 0 }}
            animate={{ x: `${shown * 100}%`, opacity: 1 }}
            transition={{
              x: glide,
              opacity: { duration: 0.3, delay: entered ? 0 : 0.95 },
            }}
            aria-hidden="true"
          >
            <span className="relative h-full w-[min(30px,68%)] overflow-hidden rounded-full">
              <motion.span
                className="absolute inset-0 rounded-full"
                style={lensStyle}
                initial={{ y: "100%" }}
                animate={{
                  y:
                    activeCount > 0
                      ? `${fillPercent(activeCount, axisMax)}%`
                      : "calc(100% - 6px)",
                }}
                transition={
                  entered
                    ? { duration: 0.55, ease: EXPO }
                    : { duration: 0.75, ease: EXPO, delay: 1.0 }
                }
              >
                {activeCount > 0 && (
                  <motion.span
                    key={capKey}
                    className="absolute left-1/2 top-[7px] -ml-[4.5px] h-[9px] w-[9px] rounded-full bg-[var(--cb-on-pill)] shadow-[0_0_0_3px_rgba(255,255,255,.28)]"
                    initial={{ scale: capKey ? 1.7 : 1 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.5, ease: BACK }}
                  />
                )}
              </motion.span>
            </span>
          </motion.div>

          {/* Hatched Background Bars + Month Axis Labels */}
          {MONTHS.map((month, i) => {
            const count = monthlyCounts[i] ?? 0;
            const isActive = i === shown;
            return (
              <button
                key={month}
                ref={(el) => {
                  btnsRef.current[i] = el;
                }}
                type="button"
                tabIndex={i === pinned ? 0 : -1}
                aria-label={`${month}: ${count} ${count === 1 ? "document" : "documents"}`}
                onFocus={() => setShown(i)}
                onBlur={() => setShown(pinned)}
                onKeyDown={handleKeyDown(i)}
                className="relative flex h-full justify-center rounded-[10px] cursor-pointer focus-visible:outline-offset-[-2px]"
              >
                <span className="relative h-full w-[min(30px,68%)] overflow-hidden rounded-full">
                  <motion.span
                    className="absolute inset-0 rounded-full"
                    style={hatchStyle}
                    initial={{ y: "100%" }}
                    animate={{
                      y:
                        count > 0
                          ? `${fillPercent(count, axisMax)}%`
                          : "calc(100% - 4px)",
                    }}
                    transition={{
                      duration: entered ? 0.65 : 0.95,
                      ease: EXPO,
                      delay: (entered ? 0.04 : 0.25) + i * 0.035,
                    }}
                  />
                </span>

                <motion.span
                  className={`absolute -bottom-[25px] text-[11px] transition-colors ${
                    isActive ? "font-semibold text-[var(--cb-text)]" : "cb-faint"
                  }`}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.25 + i * 0.025 }}
                >
                  {month}
                </motion.span>
              </button>
            );
          })}

          {/* Gliding Corbel Tooltip */}
          <motion.div
            className="pointer-events-none absolute left-0 top-0 z-[3]"
            style={{ width: "calc(100% / 12)" }}
            initial={{
              x: `${defaultMonth * 100}%`,
              y: tipY,
              opacity: 0,
              scale: 0.92,
            }}
            animate={{
              x: `${shown * 100}%`,
              y: tipY,
              opacity: 1,
              scale: 1,
            }}
            transition={{
              x: glide,
              y: glide,
              opacity: { duration: 0.35, delay: entered ? 0 : 1.25 },
              scale: { duration: 0.45, ease: BACK, delay: entered ? 0 : 1.25 },
            }}
            aria-hidden="true"
          >
            <motion.div
              className="absolute left-1/2 top-0 min-w-[152px] rounded-xl bg-[var(--cb-pill)] px-3 py-2.5 text-xs text-[var(--cb-on-pill)] shadow-[var(--cb-shadow-pop)]"
              initial={false}
              animate={{ x: `-${10 + (shown / 11) * 80}%` }}
              transition={glide}
            >
              <p className="mb-1.5 flex items-center justify-between gap-2 font-semibold">
                <span>{MONTHS[shown]}</span>
                {isPeak && (
                  <em className="rounded-[5px] bg-[color-mix(in_srgb,var(--cb-on-pill)_18%,transparent)] px-1.5 py-px text-[10.5px] not-italic">
                    Peak
                  </em>
                )}
              </p>
              <dl className="m-0 grid gap-1">
                <div className="flex justify-between gap-4">
                  <dt className="opacity-70">Uploads</dt>
                  <dd className="m-0 font-semibold">
                    <Count value={activeCount} format={num} duration={0.45} />
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="opacity-70">Share</dt>
                  <dd className="m-0 font-semibold">{Math.round(share)}%</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="opacity-70">vs avg</dt>
                  <dd
                    className={`m-0 font-semibold ${
                      diffFromAvg >= 0
                        ? "text-[#5ee6b4] [.cb[data-theme=dark]_&]:text-[#08775a]"
                        : "text-[#ff9ea2] [.cb[data-theme=dark]_&]:text-[#c22d34]"
                    }`}
                  >
                    {diffFromAvg >= 0 ? "+" : "−"}
                    {Math.abs(diffFromAvg).toFixed(1)}
                  </dd>
                </div>
              </dl>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {MONTHS[shown]}: {activeCount}{" "}
        {activeCount === 1 ? "document" : "documents"} ({Math.round(share)}% of
        total).
      </p>
    </div>
  );
}