"use client";

import Link from "next/link";
import { Instrument_Sans } from "next/font/google";
import {
  useEffect,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Check,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Layers,
  Lock,
  MessageSquare,
  Moon,
  Presentation,
  Scale,
  ScanText,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  UploadCloud,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  BACK,
  EXPO,
  Land,
  Segmented,
  hueFromString,
} from "@/components/dashboard/CorbelPrimitives";
import { useCorbelTheme } from "@/components/dashboard/useCorbelTheme";

const font = Instrument_Sans({ subsets: ["latin"] });

/* =========================================================================
   SmartDocs Landing Data
   ========================================================================= */
type DemoDocId = "pdf" | "xlsx" | "ocr";

interface DemoDocument {
  id: DemoDocId;
  tabLabel: string;
  fileName: string;
  badge: string;
  sourceMeta: string;
  lines: string[];
  qa: { q: string; a: string; line: number; matchTag: string }[];
}

const DEMO_DOCS: DemoDocument[] = [
  {
    id: "pdf",
    tabLabel: "Annual Report.pdf",
    fileName: "annual-report-2026.pdf",
    badge: "PDF · 42 pages",
    sourceMeta: "Page 12 · Financial Outlook",
    lines: [
      "Revenue grew 24% YoY across all three operating regions.",
      "Rising supply costs remain the largest risk to next year’s margin.",
      "A second fulfillment warehouse is scheduled to open in spring.",
      "Customer retention rose to 91% following the support redesign.",
    ],
    qa: [
      {
        q: "What is the biggest risk?",
        a: "Rising supply costs. The outlook section flags them as the largest threat to next year’s margin.",
        line: 1,
        matchTag: "Matched · Page 12, line 2",
      },
      {
        q: "What launches in spring?",
        a: "A second fulfillment warehouse is scheduled to open in spring to support regional demand.",
        line: 2,
        matchTag: "Matched · Page 12, line 3",
      },
      {
        q: "How did retention perform?",
        a: "Customer retention climbed to 91% after the team rolled out the support redesign.",
        line: 3,
        matchTag: "Matched · Page 12, line 4",
      },
    ],
  },
  {
    id: "xlsx",
    tabLabel: "Records.xlsx",
    fileName: "student-records.xlsx",
    badge: "XLSX · 4 sheets",
    sourceMeta: "Sheet 1 · Semester Summary",
    lines: [
      "CS-301 Algorithms — 68 enrolled · Avg score: 84.2% · Pass: 96%",
      "CS-304 Database Systems — 72 enrolled · Avg score: 88.7% · Pass: 99%",
      "CS-309 Cloud Computing — 54 enrolled · Avg score: 79.5% · Pass: 91%",
      "Lab attendance above 85% correlates with a +11 pt exam lift.",
    ],
    qa: [
      {
        q: "Which course had the highest average?",
        a: "CS-304 Database Systems led the semester with an 88.7% average score and a 99% pass rate.",
        line: 1,
        matchTag: "Matched · Sheet 1, Row 2",
      },
      {
        q: "Does attendance impact scores?",
        a: "Yes. Students with over 85% lab attendance scored an average of 11 points higher on exams.",
        line: 3,
        matchTag: "Matched · Sheet 1, Row 4",
      },
      {
        q: "How many enrolled in Cloud?",
        a: "54 students enrolled in CS-309 Cloud Computing, finishing with a 91% pass rate.",
        line: 2,
        matchTag: "Matched · Sheet 1, Row 3",
      },
    ],
  },
  {
    id: "ocr",
    tabLabel: "Scan Notes.jpg",
    fileName: "architecture-whiteboard.jpg",
    badge: "OCR · Image",
    sourceMeta: "OCR Extracted · 99.2% confidence",
    lines: [
      "1. Upload PDF, Office files, or images directly to the vault.",
      "2. Extract raw text cleanly — including OCR for scanned pages.",
      "3. Retrieve relevant chunks so every answer stays grounded.",
      "4. Export summaries, copy extracted text, or revisit chat history.",
    ],
    qa: [
      {
        q: "How are scanned images handled?",
        a: "Built-in OCR reads text straight from uploaded JPG and PNG scans so you can search and chat with them.",
        line: 1,
        matchTag: "Matched · OCR Block 2",
      },
      {
        q: "How does it avoid making things up?",
        a: "It retrieves the most relevant passages from your uploaded file and grounds each response directly in that text.",
        line: 2,
        matchTag: "Matched · OCR Block 3",
      },
      {
        q: "Can I reuse the extracted text?",
        a: "Yes — you can copy the full extracted text in one click, download the original file, or revisit saved chats.",
        line: 3,
        matchTag: "Matched · OCR Block 4",
      },
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Drop any file",
    desc: "Upload PDFs, Word docs, Excel sheets, PowerPoint decks, or scanned photos in seconds.",
    detail: "Automatic format detection with drag-and-drop vault organization.",
    icon: UploadCloud,
  },
  {
    step: "02",
    title: "Extract & index",
    desc: "SmartDocs parses tables, slides, and scanned images via OCR into clean, searchable text.",
    detail:
      "Every document becomes immediately searchable across your entire library.",
    icon: ScanText,
  },
  {
    step: "03",
    title: "Ask & save insights",
    desc: "Generate summaries, pull key points, or ask follow-up questions with saved chat history.",
    detail:
      "Copy extracted text or download files anytime from one clean workspace.",
    icon: Sparkles,
  },
];

type UseCaseId = "students" | "business" | "legal";

interface UseCaseItem {
  id: UseCaseId;
  label: string;
  icon: LucideIcon;
  headline: string;
  summary: string;
  tone: "sky" | "mint" | "coral";
  metricValue: string;
  metricLabel: string;
  files: string[];
  prompts: string[];
}

const USE_CASES: UseCaseItem[] = [
  {
    id: "students",
    label: "Students & Research",
    icon: BookOpen,
    headline: "Turn 60-page lecture slides and papers into clear study guides.",
    summary:
      "Upload research PDFs, PPTX decks, or photos of handwritten notes and ask targeted revision questions before exams.",
    tone: "sky",
    metricValue: "5 min",
    metricLabel: "Average prep from raw slides to crisp key points",
    files: ["ml-lecture-08.pptx", "research-paper.pdf", "board-notes.jpg"],
    prompts: [
      "Explain the methodology section in plain language",
      "List the 5 core definitions I should memorize",
      "Compare the results in Table 2 and Table 3",
    ],
  },
  {
    id: "business",
    label: "Business & Finance",
    icon: Briefcase,
    headline:
      "Pull metrics from quarterly reports and spreadsheets without hunting.",
    summary:
      "Inspect revenue decks, vendor quotes, and XLSX sheets side-by-side and get instant executive takeaways.",
    tone: "mint",
    metricValue: "100%",
    metricLabel: "Answers grounded strictly in your uploaded files",
    files: ["q4-revenue.pdf", "vendor-pricing.xlsx", "board-deck.pptx"],
    prompts: [
      "Summarize the top margin risks for next quarter",
      "Which region grew fastest in this report?",
      "Draft 4 bullet takeaways for our team standup",
    ],
  },
  {
    id: "legal",
    label: "Policies & Ops",
    icon: Scale,
    headline:
      "Spot clauses, deadlines, and obligations across dense documents.",
    summary:
      "Search across contracts, HR handbooks, and compliance forms to verify exact wording without skimming page by page.",
    tone: "coral",
    metricValue: "1 click",
    metricLabel: "Global search across every document in your vault",
    files: ["service-agreement.docx", "hr-policy-2026.pdf", "invoice-scan.png"],
    prompts: [
      "What are the renewal terms and notice period?",
      "Extract all deliverables and due dates",
      "Are there any cancellation penalties mentioned?",
    ],
  },
];

const SUPPORTED_FORMATS: { label: string; ext: string; icon: LucideIcon }[] = [
  { label: "PDF Documents", ext: ".PDF", icon: FileText },
  { label: "Word Files", ext: ".DOCX", icon: FileText },
  { label: "Spreadsheets", ext: ".XLSX", icon: FileSpreadsheet },
  { label: "Presentations", ext: ".PPTX", icon: Presentation },
  { label: "Scanned OCR", ext: ".JPG · .PNG", icon: ImageIcon },
];

const LIVE_SEARCH_SAMPLES = [
  { query: "margin risk 2026", hits: "3 hits" },
  { query: "CS-304 avg score", hits: "2 hits" },
  { query: "renewal notice period", hits: "4 hits" },
];

const FLOATING_CHIPS: {
  label: string;
  tag: string;
  icon: LucideIcon;
  pos: string;
  duration: number;
  dy: number;
  rot: number;
}[] = [
  {
    label: "annual-report.pdf",
    tag: "PDF",
    icon: FileText,
    pos: "left-[4%] top-[155px]",
    duration: 7.5,
    dy: 14,
    rot: -2.5,
  },
  {
    label: "student-records.xlsx",
    tag: "XLSX",
    icon: FileSpreadsheet,
    pos: "right-[4%] top-[175px]",
    duration: 8.6,
    dy: -16,
    rot: 2.5,
  },
  {
    label: "OCR · 99.2%",
    tag: "SCAN",
    icon: ScanText,
    pos: "left-[6%] top-[360px]",
    duration: 9.2,
    dy: -12,
    rot: 2,
  },
  {
    label: "pitch-deck.pptx",
    tag: "PPTX",
    icon: Presentation,
    pos: "right-[6%] top-[370px]",
    duration: 7.8,
    dy: 15,
    rot: -2,
  },
];

/* =========================================================================
   Animated Background Layer (Parallax Orbs + Cursor Grid + Floating Chips)
   ========================================================================= */
function AmbientBackdrop() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();

  const orb1Y = useTransform(scrollY, [0, 1400], [0, -140]);
  const orb2Y = useTransform(scrollY, [0, 1400], [0, 110]);
  const gridY = useTransform(scrollY, [0, 1600], [0, -90]);
  const chipsOpacity = useTransform(scrollY, [0, 520], [1, 0]);
  const chipsY = useTransform(scrollY, [0, 520], [0, -70]);

  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24, mass: 0.4 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24, mass: 0.4 });

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: globalThis.PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mouseX, mouseY, reduce]);

  const cursorSpotlight = useMotionTemplate`radial-gradient(460px circle at ${smoothX}px ${smoothY}px, color-mix(in srgb, var(--cb-primary-2) 22%, transparent), transparent 72%)`;

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
    >
      {/* 1. Corbel Drifting Color Mesh with Scroll Parallax */}
      <motion.div
        style={reduce ? undefined : { y: orb1Y }}
        animate={
          reduce
            ? undefined
            : {
                x: [0, 55, -25, 0],
                scale: [1, 1.09, 0.96, 1],
              }
        }
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -left-[16vmax] -top-[20vmax] h-[56vmax] w-[56vmax] rounded-full opacity-95 blur-[68px]"
        aria-hidden="true"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              "radial-gradient(closest-side, var(--cb-mesh-a), transparent)",
          }}
        />
      </motion.div>

      <motion.div
        style={reduce ? undefined : { y: orb2Y }}
        animate={
          reduce
            ? undefined
            : {
                x: [0, -60, 28, 0],
                scale: [1, 1.12, 0.95, 1],
              }
        }
        transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-[24vmax] -right-[18vmax] h-[64vmax] w-[64vmax] rounded-full opacity-95 blur-[72px]"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              "radial-gradient(closest-side, var(--cb-mesh-b), transparent)",
          }}
        />
      </motion.div>

      <motion.div
        animate={
          reduce
            ? undefined
            : {
                x: [0, -45, 35, 0],
                y: [0, 48, -22, 0],
                scale: [1, 0.92, 1.08, 1],
              }
        }
        transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-[8vmax] -top-[14vmax] h-[44vmax] w-[44vmax] rounded-full opacity-90 blur-[64px]"
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background:
              "radial-gradient(closest-side, var(--cb-mesh-c), transparent)",
          }}
        />
      </motion.div>

      {/* 2. Subtle Architectural Hairline Grid with Scroll Drift */}
      <motion.div
        style={{
          y: reduce ? 0 : gridY,
          backgroundImage:
            "radial-gradient(circle, color-mix(in srgb, var(--cb-text) 16%, transparent) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage:
            "radial-gradient(ellipse 85% 70% at 50% 25%, #000 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 70% at 50% 25%, #000 35%, transparent 100%)",
        }}
        className="absolute -inset-y-24 inset-x-0 opacity-55"
      />

      {/* 3. Soft Cursor-Following Ambient Light */}
      {!reduce && (
        <motion.div
          style={{ background: cursorSpotlight }}
          className="absolute inset-0 opacity-85"
        />
      )}

      {/* 4. Floating Peripheral Glass Document Chips (XL screens, hero only) */}
      <motion.div
        style={reduce ? undefined : { opacity: chipsOpacity, y: chipsY }}
        className="hidden 2xl:block"
      >
        {FLOATING_CHIPS.map((chip) => {
          const Icon = chip.icon;
          return (
            <motion.div
              key={chip.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={
                reduce
                  ? { opacity: 0.72, scale: 1 }
                  : {
                      opacity: [0.65, 0.9, 0.65],
                      y: [0, chip.dy, 0],
                      rotate: [chip.rot, -chip.rot, chip.rot],
                      scale: 1,
                    }
              }
              transition={{
                duration: chip.duration,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className={`cb-pane absolute ${chip.pos} flex items-center gap-2.5 rounded-full py-2 pl-2.5 pr-3.5 text-xs font-semibold`}
            >
              <span className="cb-well grid h-7 w-7 place-items-center rounded-full text-[var(--cb-primary)]">
                <Icon size={14} />
              </span>
              <span className="cb-muted">{chip.label}</span>
              <span className="rounded-full bg-[var(--cb-primary-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--cb-primary-ink)]">
                {chip.tag}
              </span>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}

/* =========================================================================
   Sub-components
   ========================================================================= */
function HeroHeading({ lines }: { lines: string[] }) {
  let idx = 0;
  return (
    <h1
      aria-label={lines.join(" ")}
      className="mx-auto max-w-4xl text-[42px] font-semibold leading-[1.03] tracking-[-0.035em] sm:text-6xl lg:text-[72px]"
    >
      {lines.map((line) => (
        <span key={line} className="block" aria-hidden="true">
          {line.split(" ").map((word, wi, arr) => {
            const delay = idx++ * 0.055;
            return (
              <span key={`${word}-${wi}`}>
                <span className="inline-block overflow-hidden pb-[0.1em] align-top -mb-[0.1em]">
                  <motion.span
                    className="inline-block"
                    initial={{ y: "108%" }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.78, ease: EXPO, delay }}
                  >
                    {word}
                  </motion.span>
                </span>
                {wi < arr.length - 1 ? " " : null}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

function InteractiveDemo() {
  const reduce = useReducedMotion();
  const [docId, setDocId] = useState<DemoDocId>("pdf");
  const [activeQ, setActiveQ] = useState(0);
  const [count, setCount] = useState(0);
  const [scanTick, setScanTick] = useState(0);

  const currentDoc = DEMO_DOCS.find((d) => d.id === docId) ?? DEMO_DOCS[0];
  const currentQA = currentDoc.qa[activeQ] ?? currentDoc.qa[0];
  const words = currentQA.a.split(" ");
  const done = count >= words.length;

  useEffect(() => {
    if (done) return;
    const timer = window.setTimeout(
      () => setCount(reduce ? words.length : count + 1),
      reduce ? 0 : 70
    );
    return () => window.clearTimeout(timer);
  }, [count, done, words.length, reduce]);

  const switchDoc = (nextId: DemoDocId) => {
    setDocId(nextId);
    setActiveQ(0);
    setCount(0);
    setScanTick((t) => t + 1);
  };

  return (
    <Land
      i={1}
      label="Interactive SmartDocs demo"
      className="cb-pane overflow-hidden rounded-[28px] text-left"
    >
      {/* Demo Top Window Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cb-line)] bg-[var(--cb-surface-2)] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--cb-coral)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--cb-lemon)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--cb-mint)]" />
          <span className="cb-faint ml-2 hidden text-xs font-semibold sm:inline">
            Interactive Preview
          </span>
        </div>

        <div className="max-w-full overflow-x-auto">
          <Segmented<DemoDocId>
            label="Sample document type"
            items={DEMO_DOCS.map((d) => ({ id: d.id, label: d.tabLabel }))}
            value={docId}
            onChange={switchDoc}
          />
        </div>
      </div>

      {/* Split Viewer + Grounded Chat */}
      <div className="grid lg:grid-cols-12">
        {/* Left: Document Reader Pane with Animated Scan Sweep */}
        <div className="relative overflow-hidden border-b border-[var(--cb-line)] bg-[var(--cb-surface-2)] p-5 sm:p-7 lg:col-span-6 lg:border-b-0 lg:border-r">
          {!reduce && (
            <motion.div
              key={scanTick}
              aria-hidden="true"
              initial={{ y: "-10%", opacity: 0.85 }}
              animate={{ y: "120%", opacity: 0 }}
              transition={{ duration: 1.05, ease: EXPO }}
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16"
              style={{
                background:
                  "linear-gradient(180deg, transparent, color-mix(in srgb, var(--cb-primary) 18%, transparent), transparent)",
                borderBottom:
                  "1.5px solid color-mix(in srgb, var(--cb-primary) 55%, transparent)",
              }}
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className="cb-thumb h-8 w-8 rounded-[10px]"
                style={
                  {
                    ["--h" as string]: String(hueFromString(currentDoc.fileName)),
                  } as CSSProperties
                }
                aria-hidden="true"
              >
                <FileText size={15} />
              </span>
              <div>
                <p className="text-[13.5px] font-semibold">
                  {currentDoc.fileName}
                </p>
                <p className="cb-faint text-[11.5px]">{currentDoc.sourceMeta}</p>
              </div>
            </div>
            <span className="cb-well cb-muted rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
              {currentDoc.badge}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentDoc.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32, ease: BACK }}
              className="mt-5 space-y-2 text-[14px] leading-7 cb-muted"
            >
              {currentDoc.lines.map((line, i) => {
                const highlighted = done && i === currentQA.line;
                return (
                  <motion.p
                    key={line}
                    animate={
                      highlighted
                        ? { x: 4, scale: 1.01 }
                        : { x: 0, scale: 1 }
                    }
                    transition={{ duration: 0.35, ease: BACK }}
                    className={`rounded-[14px] px-3.5 py-2 transition-colors duration-500 ${
                      highlighted
                        ? "bg-[var(--cb-primary-soft)] font-medium text-[var(--cb-primary-ink)] shadow-[inset_3px_0_0_var(--cb-primary)]"
                        : ""
                    }`}
                  >
                    {line}
                  </motion.p>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right: AI Chat Pane */}
        <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="cb-faint inline-flex items-center gap-1.5 text-xs font-semibold">
                <MessageSquare size={13} aria-hidden="true" />
                SmartDocs Assistant
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--cb-up)]">
                <span className="cb-ping relative h-1.5 w-1.5 rounded-full bg-[var(--cb-up)] text-[var(--cb-up)]" />
                Grounded in file
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${currentDoc.id}-${currentQA.q}`}
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.28, ease: BACK }}
                className="flex justify-end"
              >
                <p className="w-fit max-w-[85%] rounded-[20px] rounded-br-[6px] bg-[var(--cb-pill)] px-4 py-2.5 text-[13.5px] font-medium text-[var(--cb-on-pill)]">
                  {currentQA.q}
                </p>
              </motion.div>
            </AnimatePresence>

            <div
              className="min-h-[126px] rounded-[20px] rounded-bl-[6px] bg-[var(--cb-surface-2)] p-4 text-[14px] leading-7 shadow-[inset_0_0_0_1px_var(--cb-line)]"
              aria-live="polite"
              aria-busy={!done}
            >
              <p>
                {words.slice(0, count).join(" ")}
                {!done && (
                  <motion.span
                    animate={{ opacity: [1, 0.2, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="ml-1 inline-block h-4 w-1.5 rounded-full bg-[var(--cb-primary)] align-middle"
                    aria-hidden="true"
                  />
                )}
              </p>

              <AnimatePresence>
                {done && (
                  <motion.span
                    initial={{ opacity: 0, y: 6, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.35, ease: BACK }}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--cb-up-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--cb-up)]"
                  >
                    <Check size={11} strokeWidth={2.6} aria-hidden="true" />
                    {currentQA.matchTag}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--cb-line)] pt-4">
            {currentDoc.qa.map((item, i) => {
              const isActive = i === activeQ;
              return (
                <motion.button
                  key={item.q}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  aria-pressed={isActive}
                  onClick={() => {
                    setActiveQ(i);
                    setCount(0);
                  }}
                  className={`h-8 rounded-full px-3.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                      : "cb-muted bg-[var(--cb-glass-2)] shadow-[inset_0_0_0_1px_var(--cb-line-2)] hover:bg-[var(--cb-glass-3)] hover:text-[var(--cb-text)]"
                  }`}
                >
                  {item.q}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </Land>
  );
}

function FormatsTicker() {
  const reduce = useReducedMotion();
  const track = [...SUPPORTED_FORMATS, ...SUPPORTED_FORMATS];

  return (
    <section
      aria-label="Supported file formats"
      className="mx-auto max-w-6xl px-4 pb-6 sm:px-6"
    >
      <div className="cb-pane flex items-center gap-4 overflow-hidden px-5 py-3.5 sm:px-7">
        <span className="cb-faint shrink-0 text-xs font-semibold uppercase tracking-[0.07em]">
          Supported formats
        </span>

        <div
          className="relative flex-1 overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
            WebkitMaskImage:
              "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
          }}
        >
          <motion.ul
            className="flex w-max items-center gap-3"
            animate={reduce ? undefined : { x: ["0%", "-50%"] }}
            transition={{
              duration: 24,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            {track.map((fmt, idx) => {
              const Icon = fmt.icon;
              return (
                <li
                  key={`${fmt.label}-${idx}`}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[var(--cb-surface-2)] px-3.5 py-1.5 text-xs font-semibold shadow-[inset_0_0_0_1px_var(--cb-line)]"
                >
                  <Icon
                    size={13}
                    className="text-[var(--cb-primary)]"
                    aria-hidden="true"
                  />
                  <span>{fmt.label}</span>
                  <span className="cb-faint font-mono text-[10.5px]">
                    {fmt.ext}
                  </span>
                </li>
              );
            })}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}

function BentoCapabilities() {
  const reduce = useReducedMotion();
  const [searchIdx, setSearchIdx] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(
      () => setSearchIdx((i) => (i + 1) % LIVE_SEARCH_SAMPLES.length),
      3200
    );
    return () => window.clearInterval(t);
  }, [reduce]);

  const handleCardGlow = (e: ReactPointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const activeSearch = LIVE_SEARCH_SAMPLES[searchIdx];

  return (
    <section
      id="features"
      aria-label="Core capabilities"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6 sm:py-16"
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.65, ease: EXPO }}
        className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
      >
        <div>
          <p className="cb-faint text-xs font-semibold uppercase tracking-[0.08em]">
            Workspace capabilities
          </p>
          <h2 className="mt-1.5 text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">
            Built for how you actually work with files
          </h2>
        </div>
        <p className="cb-muted max-w-sm text-[14px]">
          One workspace to upload, extract, search, and chat with every document
          in your library.
        </p>
      </motion.div>

      <div className="grid grid-cols-12 gap-4">
        {/* Card 1: Multi-Format Upload (.cb-sky) */}
        <motion.article
          onPointerMove={handleCardGlow}
          initial={{ opacity: 0, y: 24, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: EXPO }}
          whileHover={{ y: -4, transition: { duration: 0.35, ease: BACK } }}
          className="cb-tile cb-sky group relative col-span-12 flex flex-col justify-between gap-5 overflow-hidden p-6 lg:col-span-5"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(240px circle at var(--mx) var(--my), rgba(255,255,255,0.34), transparent 70%)",
            }}
          />

          <div className="relative flex items-start justify-between gap-3">
            <motion.span
              whileHover={{ rotate: -8, scale: 1.08 }}
              className="cb-well grid h-11 w-11 place-items-center rounded-2xl"
            >
              <UploadCloud size={20} aria-hidden="true" />
            </motion.span>
            <span className="cb-well rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
              Drag &amp; Drop
            </span>
          </div>

          <div className="cb-well relative flex flex-wrap gap-2 rounded-[16px] p-3.5">
            {["PDF", "DOCX", "XLSX", "PPTX", "PNG", "JPG"].map((ext, i) => (
              <motion.span
                key={ext}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, ease: BACK, delay: 0.1 + i * 0.05 }}
                whileHover={{ y: -2, scale: 1.06 }}
                className="rounded-full bg-[var(--cb-surface)] px-2.5 py-1 text-[11px] font-bold tracking-wide"
              >
                {ext}
              </motion.span>
            ))}
          </div>

          <div className="relative">
            <h3 className="text-[19px] font-semibold tracking-[-0.015em]">
              Multi-format document vault
            </h3>
            <p className="cb-muted mt-1.5 text-[13.5px] leading-relaxed">
              Drop reports, slide decks, spreadsheets, or phone scans into one
              searchable library with instant previews and downloads.
            </p>
          </div>
        </motion.article>

        {/* Card 2: Grounded AI Chat (.cb-ocean) */}
        <motion.article
          onPointerMove={handleCardGlow}
          initial={{ opacity: 0, y: 24, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: EXPO, delay: 0.08 }}
          whileHover={{ y: -4, transition: { duration: 0.35, ease: BACK } }}
          className="cb-ocean group relative col-span-12 flex flex-col justify-between gap-5 overflow-hidden p-6 lg:col-span-7"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(280px circle at var(--mx) var(--my), rgba(255,255,255,0.14), transparent 70%)",
            }}
          />

          <div className="relative flex items-start justify-between gap-3">
            <span className="cb-well grid h-11 w-11 place-items-center rounded-2xl">
              <MessageSquare size={20} aria-hidden="true" />
            </span>
            <span className="cb-well rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
              Saved Chat History
            </span>
          </div>

          <div className="relative grid gap-2.5 rounded-[18px] bg-white/10 p-4 text-[13px]">
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: BACK, delay: 0.15 }}
              className="ml-auto rounded-2xl rounded-br-sm bg-white px-3.5 py-2 font-semibold text-[#14202a]"
            >
              Summarize the key findings in 3 bullets
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, ease: BACK, delay: 0.3 }}
              className="w-fit max-w-[92%] rounded-2xl rounded-bl-sm bg-white/15 px-3.5 py-2.5 leading-relaxed"
            >
              • Revenue grew 24% YoY across all regions.
              <br />
              • Supply costs are the primary risk to next year&apos;s margin.
              <br />• New warehouse opens in spring to expand capacity.
            </motion.div>
          </div>

          <div className="relative">
            <h3 className="text-[19px] font-semibold tracking-[-0.015em]">
              Grounded Q&amp;A with persistent history
            </h3>
            <p className="cb-muted mt-1.5 text-[13.5px] leading-relaxed">
              Ask follow-up questions, use one-click summary prompts, and pick
              up past conversations whenever you reopen a file.
            </p>
          </div>
        </motion.article>

        {/* Card 3: Built-in OCR with Live Scanner Sweep (.cb-mint) */}
        <motion.article
          onPointerMove={handleCardGlow}
          initial={{ opacity: 0, y: 24, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: EXPO, delay: 0.12 }}
          whileHover={{ y: -4, transition: { duration: 0.35, ease: BACK } }}
          className="cb-tile cb-mint group relative col-span-12 flex flex-col justify-between gap-4 overflow-hidden p-6 md:col-span-4"
        >
          <div className="relative flex items-center justify-between gap-3">
            <span className="cb-well grid h-10 w-10 place-items-center rounded-2xl">
              <ScanText size={19} aria-hidden="true" />
            </span>

            {/* Animated OCR Scanner Mini-Visual */}
            <div
              className="cb-well relative h-12 w-24 overflow-hidden rounded-[12px] p-2"
              aria-hidden="true"
            >
              <div className="space-y-1.5">
                <span className="block h-1.5 w-full rounded-full bg-[var(--cb-c2)]" />
                <span className="block h-1.5 w-4/5 rounded-full bg-[var(--cb-c2)]" />
                <span className="block h-1.5 w-3/5 rounded-full bg-[var(--cb-c2)]" />
              </div>
              {!reduce && (
                <motion.span
                  animate={{ y: [-6, 46, -6] }}
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute inset-x-1 top-0 h-0.5 rounded-full bg-[var(--cb-primary)] shadow-[0_0_8px_var(--cb-primary)]"
                />
              )}
            </div>
          </div>

          <div>
            <h3 className="text-[18px] font-semibold tracking-[-0.015em]">
              Instant OCR extraction
            </h3>
            <p className="cb-muted mt-1.5 text-[13.5px] leading-relaxed">
              Extract clean, copyable text from JPG and PNG images or scanned
              documents automatically on upload.
            </p>
          </div>
        </motion.article>

        {/* Card 4: Global Vault Search with Live Cycling Queries (.cb-pane) */}
        <motion.article
          onPointerMove={handleCardGlow}
          initial={{ opacity: 0, y: 24, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: EXPO, delay: 0.16 }}
          whileHover={{ y: -4, transition: { duration: 0.35, ease: BACK } }}
          className="cb-pane group relative col-span-12 flex flex-col justify-between gap-4 overflow-hidden p-6 md:col-span-4"
        >
          <div className="flex items-center gap-2 rounded-full bg-[var(--cb-surface-2)] px-3.5 py-2 text-xs shadow-[inset_0_0_0_1px_var(--cb-line)]">
            <Search size={14} className="cb-faint shrink-0" aria-hidden="true" />
            <div className="min-w-0 flex-1 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={activeSearch.query}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: BACK }}
                  className="cb-muted block truncate font-medium"
                >
                  {activeSearch.query}
                </motion.span>
              </AnimatePresence>
            </div>
            <AnimatePresence mode="wait">
              <motion.span
                key={activeSearch.hits}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.25 }}
                className="shrink-0 rounded-full bg-[var(--cb-primary-soft)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--cb-primary-ink)]"
              >
                {activeSearch.hits}
              </motion.span>
            </AnimatePresence>
          </div>

          <div>
            <h3 className="text-[18px] font-semibold tracking-[-0.015em]">
              Global vault search
            </h3>
            <p className="cb-muted mt-1.5 text-[13.5px] leading-relaxed">
              Find the right document in milliseconds across titles, formats,
              and indexed file content.
            </p>
          </div>
        </motion.article>

        {/* Card 5: Workspace Analytics with Rising Animated Bars (.cb-lemon) */}
        <motion.article
          onPointerMove={handleCardGlow}
          initial={{ opacity: 0, y: 24, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: EXPO, delay: 0.2 }}
          whileHover={{ y: -4, transition: { duration: 0.35, ease: BACK } }}
          className="cb-tile cb-lemon group relative col-span-12 flex flex-col justify-between gap-4 overflow-hidden p-6 md:col-span-4"
        >
          <div className="flex items-end justify-between">
            <span className="cb-well grid h-10 w-10 place-items-center rounded-2xl">
              <BarChart3 size={19} aria-hidden="true" />
            </span>
            <span className="flex h-11 items-end gap-1.5" aria-hidden="true">
              {[38, 62, 48, 86, 100].map((h, i) => (
                <span
                  key={i}
                  className="cb-well relative h-full w-2.5 overflow-hidden rounded-full"
                >
                  <motion.span
                    className="absolute inset-x-0 bottom-0 rounded-full"
                    style={{
                      background:
                        i === 4 ? "var(--cb-primary)" : "var(--cb-c2)",
                    }}
                    initial={{ height: "0%" }}
                    whileInView={{ height: `${h}%` }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.85,
                      ease: EXPO,
                      delay: 0.25 + i * 0.08,
                    }}
                  />
                </span>
              ))}
            </span>
          </div>

          <div>
            <h3 className="text-[18px] font-semibold tracking-[-0.015em]">
              Document analytics
            </h3>
            <p className="cb-muted mt-1.5 text-[13.5px] leading-relaxed">
              Track monthly upload trends, file-type distribution, and export
              your library summary to CSV.
            </p>
          </div>
        </motion.article>
      </div>
    </section>
  );
}

function WorkflowSection() {
  return (
    <section
      id="workflow"
      aria-label="How SmartDocs works"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="cb-pane relative overflow-hidden p-6 sm:p-9">
        <div className="mb-8 max-w-xl">
          <p className="cb-faint text-xs font-semibold uppercase tracking-[0.08em]">
            How it works
          </p>
          <h2 className="mt-1.5 text-3xl font-semibold tracking-[-0.025em]">
            From raw file to clear answer in three steps
          </h2>
        </div>

        {/* Animated Step Progress Line (Desktop) */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative mb-5 hidden h-[2px] w-full overflow-hidden rounded-full bg-[var(--cb-line)] md:block"
        >
          <motion.span
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1.15, ease: EXPO, delay: 0.15 }}
            className="block h-full origin-left bg-gradient-to-r from-[var(--cb-primary-2)] via-[var(--cb-primary)] to-[var(--cb-c3)]"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {WORKFLOW_STEPS.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 22, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, ease: EXPO, delay: i * 0.12 }}
                whileHover={{ y: -4, transition: { duration: 0.3, ease: BACK } }}
                className="flex flex-col justify-between gap-4 rounded-[20px] bg-[var(--cb-surface-2)] p-5 shadow-[inset_0_0_0_1px_var(--cb-line)]"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--cb-pill)] text-[var(--cb-on-pill)]">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span className="cb-faint font-mono text-xs font-bold">
                    STEP {item.step}
                  </span>
                </div>

                <div>
                  <h3 className="text-[17px] font-semibold">{item.title}</h3>
                  <p className="cb-muted mt-1.5 text-[13.5px] leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <p className="cb-faint border-t border-dashed border-[var(--cb-line-2)] pt-3 text-xs font-medium">
                  {item.detail}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function UseCasesSection() {
  const [selected, setSelected] = useState<UseCaseId>("students");
  const active = USE_CASES.find((u) => u.id === selected) ?? USE_CASES[0];
  const Icon = active.icon;

  return (
    <section
      id="use-cases"
      aria-label="Use cases"
      className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="cb-faint text-xs font-semibold uppercase tracking-[0.08em]">
            Built for every desk
          </p>
          <h2 className="mt-1.5 text-3xl font-semibold tracking-[-0.025em]">
            Answers tailored to your documents
          </h2>
        </div>

        <div className="max-w-full overflow-x-auto">
          <Segmented<UseCaseId>
            label="Use case"
            items={USE_CASES.map((u) => ({ id: u.id, label: u.label }))}
            value={selected}
            onChange={setSelected}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35, ease: BACK }}
          className="grid grid-cols-12 gap-4"
        >
          {/* Main Use Case Details */}
          <div className="cb-pane col-span-12 flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-8">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--cb-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--cb-primary-ink)]">
                <Icon size={14} aria-hidden="true" />
                {active.label}
              </div>
              <h3 className="mt-4 text-2xl font-semibold tracking-[-0.02em]">
                {active.headline}
              </h3>
              <p className="cb-muted mt-2 text-[14.5px] leading-relaxed">
                {active.summary}
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="cb-faint text-xs font-semibold uppercase tracking-[0.06em]">
                Popular questions asked
              </p>
              <div className="grid gap-2">
                {active.prompts.map((prompt, i) => (
                  <motion.div
                    key={prompt}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.35, ease: BACK, delay: i * 0.06 }}
                    className="flex items-center gap-2.5 rounded-[14px] bg-[var(--cb-surface-2)] px-4 py-2.5 text-[13.5px] font-medium shadow-[inset_0_0_0_1px_var(--cb-line)]"
                  >
                    <Zap
                      size={14}
                      className="flex-none text-[var(--cb-primary)]"
                      aria-hidden="true"
                    />
                    <span>{prompt}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* Side Highlight Tile */}
          <div
            className={`cb-tile cb-${active.tone} col-span-12 flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-4`}
          >
            <div>
              <p className="cb-muted text-xs font-semibold uppercase tracking-[0.06em]">
                Typical files
              </p>
              <ul className="mt-3 space-y-2">
                {active.files.map((file, i) => (
                  <motion.li
                    key={file}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.35, ease: BACK, delay: i * 0.06 }}
                    className="cb-well flex items-center gap-2.5 rounded-[12px] px-3 py-2 text-[13px] font-semibold"
                  >
                    <FileText size={14} aria-hidden="true" />
                    <span className="truncate">{file}</span>
                  </motion.li>
                ))}
              </ul>
            </div>

            <div className="border-t border-dashed border-[var(--cb-line-2)] pt-4">
              <motion.p
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: BACK }}
                className="text-[36px] font-semibold leading-none tracking-[-0.03em]"
              >
                {active.metricValue}
              </motion.p>
              <p className="cb-muted mt-1.5 text-[13px] leading-snug">
                {active.metricLabel}
              </p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

/* =========================================================================
   Main CorbelHome Component
   ========================================================================= */
export default function CorbelHome() {
  const { theme, palette, toggleTheme } = useCorbelTheme();
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <MotionConfig reducedMotion="user">
      <main
        data-theme={theme}
        data-palette={palette}
        className={`${font.className} cb relative isolate min-h-screen w-full overflow-x-clip`}
      >
        {/* Multi-layer Animated Background */}
        <AmbientBackdrop />

        {/* Sticky Navbar — Night Mode Toggle Only + Scroll Progress Hairline */}
        <header className="sticky top-0 z-30 border-b border-[var(--cb-line)] bg-[color-mix(in_srgb,var(--cb-bg)_76%,transparent)] backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
            <Link
              href="/"
              className="group inline-flex items-center gap-2.5 rounded-[14px]"
            >
              <motion.span
                whileHover={{ rotate: -8, scale: 1.06 }}
                transition={{ duration: 0.3, ease: BACK }}
                className="grid h-9 w-9 place-items-center rounded-[12px] bg-[var(--cb-ocean)] text-[#f3f7f8] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]"
              >
                <Layers size={17} aria-hidden="true" />
              </motion.span>
              <span className="text-[17px] font-bold tracking-[-0.02em]">
                SmartDocs AI
              </span>
            </Link>

            <nav
              aria-label="Page sections"
              className="hidden items-center gap-6 text-[13.5px] font-semibold cb-muted md:flex"
            >
              <a
                href="#demo"
                className="transition-colors hover:text-[var(--cb-text)]"
              >
                Live Demo
              </a>
              <a
                href="#features"
                className="transition-colors hover:text-[var(--cb-text)]"
              >
                Capabilities
              </a>
              <a
                href="#workflow"
                className="transition-colors hover:text-[var(--cb-text)]"
              >
                How it works
              </a>
              <a
                href="#use-cases"
                className="transition-colors hover:text-[var(--cb-text)]"
              >
                Use cases
              </a>
            </nav>

            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                onClick={(e) => toggleTheme(e.currentTarget)}
                aria-label={
                  theme === "dark"
                    ? "Switch to light mode"
                    : "Switch to night mode"
                }
                title={theme === "dark" ? "Light mode" : "Night mode"}
                className="cb-btn h-9 w-9 !p-0"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={theme}
                    initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 45, opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.25, ease: BACK }}
                    className="inline-flex"
                  >
                    {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                  </motion.span>
                </AnimatePresence>
              </motion.button>

              <Link href="/login" className="cb-btn h-9 px-4 text-[13px]">
                Sign in
              </Link>

              <Link
                href="/register"
                className="cb-btn cb-btn-ink hidden h-9 px-4 text-[13px] sm:inline-flex"
              >
                Get Started
              </Link>
            </div>
          </div>

          {/* Scroll Progress Hairline */}
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress }}
            className="h-[2px] w-full origin-left bg-[var(--cb-primary)] opacity-75"
          />
        </header>

        {/* Hero + Live Multi-Format Demo */}
        <section
          id="demo"
          className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-14 pt-12 text-center sm:px-6 md:pt-18"
        >
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: EXPO }}
            className="mb-6 inline-flex h-8 items-center gap-2 rounded-full bg-[var(--cb-mint)] pl-3 pr-3.5 text-[12.5px] font-semibold text-[#14202a] [.cb[data-palette=mono][data-theme=dark]_&]:bg-[var(--cb-glass-2)] [.cb[data-palette=mono][data-theme=dark]_&]:text-[var(--cb-text)] [.cb[data-palette=mono]:not([data-theme=dark])_&]:shadow-[inset_0_0_0_1px_var(--cb-line)]"
          >
            <span
              className="cb-ping relative h-[7px] w-[7px] rounded-full bg-current"
              aria-hidden="true"
            />
            <span>Smart Document Intelligence Workspace</span>
          </motion.div>

          <HeroHeading lines={["Stop reading.", "Start asking."]} />

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EXPO, delay: 0.16 }}
            className="cb-muted mx-auto mb-8 mt-5 max-w-2xl text-base leading-7 sm:text-lg sm:leading-8"
          >
            Upload PDFs, Word docs, spreadsheets, presentations, or scanned
            images. Extract text automatically, search your entire vault, and
            chat directly with your files.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EXPO, delay: 0.24 }}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/register"
                className="cb-btn cb-btn-ink group relative h-12 overflow-hidden px-7 text-[14.5px]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-white/20 transition-all duration-700 group-hover:left-[125%] motion-reduce:hidden"
                />
                <span className="relative">Try SmartDocs Free</span>
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="relative transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link href="/login" className="cb-btn h-12 px-6 text-[14.5px]">
                Sign in to Workspace
              </Link>
            </motion.div>
          </motion.div>

          {/* Compact Trust & Capability Row */}
          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.34 }}
            className="cb-faint mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold"
          >
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-[var(--cb-up)]" />
              Private account vault
            </li>
            <li className="inline-flex items-center gap-1.5">
              <ScanText size={14} className="text-[var(--cb-primary)]" />
              Built-in image OCR
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Lock size={14} className="text-[var(--cb-primary)]" />
              Saved Q&amp;A history per file
            </li>
          </motion.ul>

          <div className="mt-12 sm:mt-14">
            <InteractiveDemo />
          </div>
        </section>

        {/* Infinite Animated Supported Formats Ticker */}
        <FormatsTicker />

        {/* Bento Capabilities Grid */}
        <BentoCapabilities />

        {/* 3-Step Workflow */}
        <WorkflowSection />

        {/* Interactive Use Cases */}
        <UseCasesSection />

        {/* Bottom Corbel Ocean CTA with Drifting Ambient Orbs */}
        <section className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.75, ease: EXPO }}
            className="cb-ocean relative overflow-hidden rounded-[28px] px-6 py-14 text-center sm:px-12 sm:py-16"
          >
            <motion.span
              aria-hidden="true"
              animate={
                reduce
                  ? undefined
                  : { x: [0, 36, -18, 0], y: [0, -24, 18, 0], scale: [1, 1.15, 0.95, 1] }
              }
              transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full opacity-25 blur-3xl"
              style={{ background: "var(--cb-oc-1)" }}
            />
            <motion.span
              aria-hidden="true"
              animate={
                reduce
                  ? undefined
                  : { x: [0, -30, 22, 0], y: [0, 22, -16, 0], scale: [1, 0.92, 1.12, 1] }
              }
              transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full opacity-20 blur-3xl"
              style={{ background: "var(--cb-oc-2)" }}
            />

            <span className="cb-well relative mb-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
              <Sparkles size={13} aria-hidden="true" />
              Ready in seconds
            </span>
            <h2 className="relative mx-auto max-w-xl text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
              Ask your first document question
            </h2>
            <p className="cb-muted relative mx-auto mt-3 max-w-md text-[14.5px] leading-relaxed">
              Create your SmartDocs workspace, upload your files, and turn pages
              of reading into instant answers.
            </p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-3">
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/register"
                  className="group relative inline-flex h-12 items-center gap-2 overflow-hidden rounded-full bg-[#f3f7f8] px-7 text-[14.5px] font-semibold text-[#14202a] shadow-lg transition-colors hover:bg-white"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-black/10 transition-all duration-700 group-hover:left-[125%] motion-reduce:hidden"
                  />
                  <span className="relative">Create Free Account</span>
                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className="relative transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/login"
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 text-[14.5px] font-semibold text-[#f3f7f8] transition-colors hover:bg-white/20"
                >
                  Sign in
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[var(--cb-line)] px-4 py-6 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-xs cb-faint">
            <div className="flex items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-[7px] bg-[var(--cb-ocean)] text-[#f3f7f8]">
                <Layers size={12} aria-hidden="true" />
              </span>
              <span className="font-semibold text-[var(--cb-text)]">
                SmartDocs AI
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-5 font-medium">
              <a href="#demo" className="hover:text-[var(--cb-text)]">
                Demo
              </a>
              <a href="#features" className="hover:text-[var(--cb-text)]">
                Capabilities
              </a>
              <Link href="/login" className="hover:text-[var(--cb-text)]">
                Sign in
              </Link>
              <Link href="/register" className="hover:text-[var(--cb-text)]">
                Register
              </Link>
            </div>
          </div>
        </footer>
      </main>
    </MotionConfig>
  );
}