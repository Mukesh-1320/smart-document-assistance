"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Bug,
  CheckCircle2,
  Lightbulb,
  Loader2,
  MessageCircle,
  Moon,
  Send,
  Sparkles,
  Star,
  Sun,
  type LucideIcon,
} from "lucide-react";
import "@/components/dashboard/corbel.css";
import {
  BACK,
  EXPO,
  Land,
  RiseTitle,
  type CorbelPalette,
} from "@/components/dashboard/CorbelPrimitives";
import { useCorbelTheme } from "@/components/dashboard/useCorbelTheme";

const MAX_LENGTH = 500;

export interface FeedbackPayload {
  rating: number;
  category: string;
  message: string;
}

interface CorbelFeedbackProps {
  loading: boolean;
  submitted: boolean;
  error: string;
  onClearError: () => void;
  onResetSubmitted: () => void;
  onSubmitFeedback: (payload: FeedbackPayload) => Promise<boolean>;
}

const PALETTES: { id: CorbelPalette; label: string; dot: string }[] = [
  { id: "pastel", label: "Pastel", dot: "#8ec3ea" },
  { id: "ocean", label: "Ocean", dot: "#173f5f" },
  { id: "sage", label: "Sage", dot: "#2f6b4f" },
  { id: "mono", label: "Mono", dot: "#121212" },
];

const RATING_LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

const CATEGORIES: {
  value: string;
  label: string;
  text: string;
  icon: LucideIcon;
  prompts: string[];
}[] = [
  {
    value: "general",
    label: "General",
    text: "Share your thoughts",
    icon: MessageCircle,
    prompts: [
      "The document Q&A experience feels fast and clear.",
      "Here is one thing that would improve my daily workflow:",
    ],
  },
  {
    value: "bug",
    label: "Bug report",
    text: "Something is not working",
    icon: Bug,
    prompts: [
      "I ran into an issue while uploading or downloading a file:",
      "Something looked off on mobile when I opened:",
    ],
  },
  {
    value: "feature",
    label: "Feature request",
    text: "Suggest an idea",
    icon: Lightbulb,
    prompts: [
      "It would help to compare or chat across multiple files at once.",
      "I would love an export option for AI summaries and key points.",
    ],
  },
];

const FOCUS_AREAS = [
  {
    title: "Extraction & OCR accuracy",
    desc: "Cleaner text parsing for PDFs, spreadsheets, slides, and scanned photos.",
  },
  {
    title: "Document Q&A quality",
    desc: "Sharper summaries, citations, and follow-up context across long files.",
  },
  {
    title: "Workspace speed & mobile UI",
    desc: "Snappy uploads, search, and downloads across desktop and phones.",
  },
];

export default function CorbelFeedback({
  loading,
  submitted,
  error,
  onClearError,
  onResetSubmitted,
  onSubmitFeedback,
}: CorbelFeedbackProps) {
  const { theme, palette, setPalette, toggleTheme } = useCorbelTheme();
  const [rating, setRating] = useState(5);
  const [hovered, setHovered] = useState(0);
  const [category, setCategory] = useState("general");
  const [message, setMessage] = useState("");

  const shownRating = hovered || rating;
  const activeCategory =
    CATEGORIES.find((c) => c.value === category) ?? CATEGORIES[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await onSubmitFeedback({ rating, category, message });
    if (ok) {
      setMessage("");
      setRating(5);
      setCategory("general");
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-theme={theme}
        data-palette={palette}
        className="cb relative isolate min-h-screen w-full min-w-0 overflow-x-clip px-4 py-5 sm:px-6 lg:px-8 lg:py-7"
      >
        {/* Drifting Ambient Mesh */}
        <div
          className="cb-mesh pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
        </div>

        <div className="mx-auto flex w-full max-w-[78rem] flex-col gap-5">
          {/* Top Utility Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link href="/dashboard" className="cb-btn h-9 px-4 text-[13px]">
              <ArrowLeft size={15} aria-hidden="true" />
              Back to Dashboard
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Color palette"
                className="cb-pane inline-flex items-center gap-1 rounded-full p-1"
              >
                {PALETTES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPalette(p.id)}
                    aria-pressed={palette === p.id}
                    title={`${p.label} palette`}
                    className={`inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                      palette === p.id
                        ? "bg-(--cb-pill) text-(--cb-on-pill)"
                        : "cb-muted hover:text-(--cb-text)"
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/15"
                      style={{ background: p.dot }}
                      aria-hidden="true"
                    />
                    <span className="max-sm:hidden">{p.label}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={(e) => toggleTheme(e.currentTarget)}
                aria-label={
                  theme === "dark"
                    ? "Switch to light theme"
                    : "Switch to dark theme"
                }
                className="cb-btn h-9 w-9 !p-0"
              >
                {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </div>
          </div>

          {/* Page Header */}
          <header className="space-y-1">
            <RiseTitle text="Share your feedback" />
            <p className="cb-muted max-w-xl text-[14px]">
              Tell us what is working, what feels off, and what you would like
              to see next in SmartDocs.
            </p>
          </header>

          {/* Main Grid: Feedback Form (8 cols) + Context Side Panel (4 cols) */}
          <div className="grid grid-cols-12 items-start gap-5">
            <Land
              i={0}
              label="Feedback form"
              className="cb-pane col-span-12 rounded-[26px] p-5 sm:p-8 lg:col-span-8"
            >
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="thanks"
                    initial={{ opacity: 0, scale: 0.96, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.4, ease: BACK }}
                    role="status"
                    className="flex flex-col items-center py-12 text-center"
                  >
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 280,
                        damping: 16,
                        delay: 0.08,
                      }}
                      className="mb-5 grid h-16 w-16 place-items-center rounded-full"
                      style={{
                        background: "var(--cb-up-soft)",
                        color: "var(--cb-up)",
                      }}
                    >
                      <CheckCircle2 size={30} aria-hidden="true" />
                    </motion.span>
                    <h2 className="text-[24px] font-bold tracking-[-0.02em]">
                      Thank you!
                    </h2>
                    <p className="cb-muted mt-2 max-w-sm text-[14px] leading-relaxed">
                      Your feedback has been sent. Every note helps make
                      SmartDocs sharper and more reliable.
                    </p>
                    <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={onResetSubmitted}
                        className="cb-btn cb-btn-ink h-10 px-5 text-[13.5px]"
                      >
                        Send more feedback
                      </button>
                      <Link
                        href="/dashboard"
                        className="cb-btn h-10 px-5 text-[13.5px]"
                      >
                        Return to Dashboard
                      </Link>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    noValidate
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-7"
                  >
                    {/* 1. Star Rating */}
                    <fieldset>
                      <legend className="text-[14px] font-semibold">
                        How would you rate your experience?
                      </legend>
                      <div
                        className="mt-3 flex flex-wrap items-center gap-4 rounded-[18px] bg-(--cb-surface-2) px-4 py-3.5 shadow-[inset_0_0_0_1px_var(--cb-line)]"
                        onMouseLeave={() => setHovered(0)}
                      >
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((n) => {
                            const filled = n <= shownRating;
                            return (
                              <label
                                key={n}
                                onMouseEnter={() => setHovered(n)}
                                className="relative cursor-pointer"
                              >
                                <input
                                  type="radio"
                                  name="rating"
                                  value={n}
                                  checked={rating === n}
                                  onChange={() => setRating(n)}
                                  className="peer sr-only"
                                />
                                <span className="sr-only">
                                  {n} {n === 1 ? "star" : "stars"},{" "}
                                  {RATING_LABELS[n]}
                                </span>
                                <motion.span
                                  whileHover={{ scale: 1.18, rotate: -6 }}
                                  whileTap={{ scale: 0.9 }}
                                  className="block rounded-xl p-1 peer-focus-visible:outline-2 peer-focus-visible:outline-(--cb-primary)"
                                >
                                  <Star
                                    size={30}
                                    aria-hidden="true"
                                    className="transition-colors duration-200"
                                    style={{
                                      color: filled
                                        ? "var(--cb-c5)"
                                        : "var(--cb-line-2)",
                                      fill: filled
                                        ? "var(--cb-c5)"
                                        : "transparent",
                                    }}
                                  />
                                </motion.span>
                              </label>
                            );
                          })}
                        </div>

                        <span
                          aria-live="polite"
                          className="ml-auto rounded-full bg-(--cb-primary-soft) px-3 py-1 text-xs font-semibold text-(--cb-primary-ink)"
                        >
                          {shownRating}/5 · {RATING_LABELS[shownRating]}
                        </span>
                      </div>
                    </fieldset>

                    {/* 2. Category Selector */}
                    <fieldset>
                      <legend className="text-[14px] font-semibold">
                        What is it about?
                      </legend>
                      <div className="mt-3 grid gap-3 sm:grid-cols-3">
                        {CATEGORIES.map(({ value, label, text, icon: Icon }) => {
                          const active = category === value;
                          return (
                            <label
                              key={value}
                              className="relative cursor-pointer"
                            >
                              <input
                                type="radio"
                                name="category"
                                value={value}
                                checked={active}
                                onChange={() => setCategory(value)}
                                className="peer sr-only"
                              />
                              <motion.div
                                whileHover={{
                                  y: -2,
                                  transition: { duration: 0.25, ease: BACK },
                                }}
                                className={`flex h-full flex-col justify-between rounded-[18px] p-4 transition-all peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--cb-primary) ${
                                  active
                                    ? "bg-(--cb-pill) text-(--cb-on-pill) shadow-md"
                                    : "bg-(--cb-surface-2) shadow-[inset_0_0_0_1px_var(--cb-line)] hover:bg-(--cb-glass-3)"
                                }`}
                              >
                                <span
                                  className={`grid h-9 w-9 place-items-center rounded-xl ${
                                    active
                                      ? "bg-white/15"
                                      : "cb-well text-(--cb-primary)"
                                  }`}
                                >
                                  <Icon size={17} aria-hidden="true" />
                                </span>
                                <div className="mt-3.5">
                                  <p className="text-[14px] font-semibold">
                                    {label}
                                  </p>
                                  <p
                                    className={`mt-0.5 text-xs ${
                                      active ? "opacity-75" : "cb-faint"
                                    }`}
                                  >
                                    {text}
                                  </p>
                                </div>
                              </motion.div>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    {/* 3. Message & Quick Starter Chips */}
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <label
                          htmlFor="cb-feedback-message"
                          className="text-[14px] font-semibold"
                        >
                          Your message
                        </label>
                        <span className="cb-faint text-xs font-medium">
                          {message.length}/{MAX_LENGTH}
                        </span>
                      </div>

                      <textarea
                        id="cb-feedback-message"
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (error) onClearError();
                        }}
                        maxLength={MAX_LENGTH}
                        rows={5}
                        aria-invalid={!!error}
                        placeholder="Tell us what you think..."
                        className={`cb-input mt-2.5 !h-auto resize-none rounded-[18px] p-4 text-[14px] leading-relaxed ${
                          error
                            ? "shadow-[inset_0_0_0_1.5px_var(--cb-down)]"
                            : ""
                        }`}
                      />

                      {/* Quick starter prompts */}
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {activeCategory.prompts.map((starter) => (
                          <button
                            key={starter}
                            type="button"
                            onClick={() => {
                              setMessage(starter);
                              if (error) onClearError();
                            }}
                            className="cb-btn h-7 px-3 text-[11.5px]"
                          >
                            + {starter}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Error Alert */}
                    <AnimatePresence>
                      {error && (
                        <motion.p
                          initial={{ opacity: 0, x: 0 }}
                          animate={{ opacity: 1, x: [0, -8, 8, -4, 4, 0] }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.35 }}
                          role="alert"
                          className="flex items-center gap-2.5 rounded-[14px] px-4 py-3 text-[13px] font-semibold"
                          style={{
                            background: "var(--cb-down-soft)",
                            color: "var(--cb-down)",
                          }}
                        >
                          <AlertCircle
                            size={16}
                            className="shrink-0"
                            aria-hidden="true"
                          />
                          <span>{error}</span>
                        </motion.p>
                      )}
                    </AnimatePresence>

                    {/* Submit */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--cb-line) pt-5">
                      <p className="cb-faint text-xs">
                        Feedback is reviewed directly by the SmartDocs team.
                      </p>
                      <motion.button
                        type="submit"
                        disabled={loading}
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        className="cb-btn cb-btn-ink h-11 w-full px-6 text-[14px] disabled:opacity-65 sm:w-auto"
                      >
                        {loading ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Send size={15} aria-hidden="true" />
                        )}
                        {loading ? "Submitting..." : "Submit feedback"}
                      </motion.button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </Land>

            {/* Right Context Rail */}
            <aside className="col-span-12 flex flex-col gap-4 lg:col-span-4">
              <Land
                i={1}
                label="How feedback helps"
                className="cb-ocean relative overflow-hidden p-6"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full opacity-25"
                  style={{
                    background:
                      "radial-gradient(circle, var(--cb-oc-1) 0%, transparent 70%)",
                  }}
                />
                <span className="cb-well relative inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
                  <Sparkles size={12} aria-hidden="true" />
                  Product Roadmap
                </span>
                <h2 className="relative mt-4 text-[19px] font-semibold leading-snug tracking-[-0.02em]">
                  Your notes directly shape SmartDocs
                </h2>
                <p className="cb-muted relative mt-1.5 text-[13px] leading-relaxed">
                  We read every submission to prioritize fixes and workflow
                  improvements.
                </p>

                <ul className="relative mt-5 space-y-3 border-t border-white/15 pt-4">
                  {FOCUS_AREAS.map((area) => (
                    <li key={area.title} className="space-y-0.5">
                      <p className="text-[13px] font-semibold">{area.title}</p>
                      <p className="cb-muted text-xs leading-relaxed">
                        {area.desc}
                      </p>
                    </li>
                  ))}
                </ul>
              </Land>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EXPO, delay: 0.18 }}
                className="cb-tile cb-mint p-5"
              >
                <p className="text-[13.5px] font-semibold">
                  Reporting a file issue?
                </p>
                <p className="cb-muted mt-1 text-[12.5px] leading-relaxed">
                  Mention the file format (PDF, DOCX, XLSX, PPTX, or image) and
                  which page you were on so we can reproduce and fix it faster.
                </p>
              </motion.div>
            </aside>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}