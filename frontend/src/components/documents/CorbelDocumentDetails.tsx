"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  Download,
  FileWarning,
  Loader2,
  MessageSquare,
  Moon,
  Send,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import ChatText from "@/components/ChatText";
import {
  BACK,
  EXPO,
  Land,
  RiseTitle,
  formatDate,
  hueFromString,
  initialsOf,
  relTimeFromDate,
  type CorbelPalette,
  type CorbelTheme,
} from "@/components/dashboard/CorbelPrimitives";
import { useCorbelTheme } from "@/components/dashboard/useCorbelTheme";

export interface DocumentDetail {
  _id: string;
  title: string;
  fileType?: string;
  status?: string;
  extractedText?: string;
  summary?: string;
  keyPoints?: string;
  createdAt?: string;
}

export interface DetailToast {
  id: number;
  type: "success" | "error";
  message: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface CorbelDocumentDetailsProps {
  doc: DocumentDetail | null;
  loading: boolean;
  downloading: boolean;
  copied: boolean;
  messages: ChatMessage[];
  asking: boolean;
  toast: DetailToast | null;
  defaultPalette?: CorbelPalette;
  defaultTheme?: CorbelTheme;
  onDismissToast: () => void;
  onCopyText: () => void;
  onDownload: () => void;
  onAskQuestion: (question: string) => Promise<boolean>;
}

const PALETTES: { id: CorbelPalette; label: string; dot: string }[] = [
  { id: "pastel", label: "Pastel", dot: "#8ec3ea" },
  { id: "ocean", label: "Ocean", dot: "#173f5f" },
  { id: "sage", label: "Sage", dot: "#2f6b4f" },
  { id: "mono", label: "Mono", dot: "#121212" },
];

const QUICK_PROMPTS = [
  "Summarize this document",
  "Give me key points",
  "Explain this document",
];

function getFileTypeLabel(fileType?: string, title = "") {
  const type = (fileType || "").toLowerCase();
  const ext = title.split(".").pop()?.toLowerCase() || "";
  if (type.includes("pdf") || ext === "pdf") return "PDF";
  if (type.includes("wordprocessingml") || ext === "docx") return "DOCX";
  if (type.includes("spreadsheet") || ext === "xlsx") return "XLSX";
  if (type.includes("presentation") || ext === "pptx") return "PPTX";
  if (type.includes("image") || ["jpg", "jpeg", "png"].includes(ext))
    return "IMAGE";
  return "DOCUMENT";
}

function getStatusTokens(status?: string) {
  const s = (status || "").toLowerCase();
  if (["complete", "ready", "processed", "active"].some((k) => s.includes(k))) {
    return { bg: "var(--cb-up-soft)", fg: "var(--cb-up)", dot: "var(--cb-up)" };
  }
  if (s.includes("pending") || s.includes("process")) {
    return {
      bg: "var(--cb-warn-soft)",
      fg: "var(--cb-warn)",
      dot: "var(--cb-warn)",
    };
  }
  if (s.includes("fail") || s.includes("error")) {
    return {
      bg: "var(--cb-down-soft)",
      fg: "var(--cb-down)",
      dot: "var(--cb-down)",
    };
  }
  return {
    bg: "var(--cb-primary-soft)",
    fg: "var(--cb-primary-ink)",
    dot: "var(--cb-primary)",
  };
}

function DetailsSkeleton({
  theme,
  palette,
}: {
  theme: CorbelTheme;
  palette: CorbelPalette;
}) {
  return (
    <div
      data-theme={theme}
      data-palette={palette}
      className="cb relative isolate min-h-screen w-full overflow-x-clip px-4 py-6 sm:px-6 lg:px-8"
    >
      <div
        className="cb-mesh pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <i />
        <i />
        <i />
      </div>
      <div className="mx-auto max-w-[100rem] animate-pulse space-y-4">
        <div className="h-9 w-40 rounded-full bg-[var(--cb-glass-2)]" />
        <div className="cb-pane h-32" />
        <div className="cb-pane h-[560px]" />
      </div>
    </div>
  );
}

export default function CorbelDocumentDetails({
  doc,
  loading,
  downloading,
  copied,
  messages,
  asking,
  toast,
  onDismissToast,
  onCopyText,
  onDownload,
  onAskQuestion,
}: CorbelDocumentDetailsProps) {
  const reduce = useReducedMotion();
  const { theme, palette, setPalette, toggleTheme } = useCorbelTheme();
  const inputRef = useRef<HTMLInputElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const [question, setQuestion] = useState("");

  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: reduce ? "auto" : "smooth",
      });
    }
  }, [messages.length, asking, reduce]);

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || asking) return;
    const ok = await onAskQuestion(trimmed);
    if (ok) setQuestion("");
  };

  if (loading) return <DetailsSkeleton theme={theme} palette={palette} />;

  if (!doc) {
    return (
      <div
        data-theme={theme}
        data-palette={palette}
        className="cb relative isolate flex min-h-screen w-full items-center justify-center p-6"
      >
        <div
          className="cb-mesh pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: EXPO }}
          className="cb-pane grid w-full max-w-md justify-items-center gap-3 p-8 text-center"
        >
          <span
            className="grid h-12 w-12 place-items-center rounded-2xl"
            style={{ background: "var(--cb-down-soft)", color: "var(--cb-down)" }}
          >
            <FileWarning size={22} />
          </span>
          <h1 className="text-[20px] font-bold tracking-[-0.02em]">
            Document Not Found
          </h1>
          <p className="cb-muted text-[13.5px]">
            This document may have been deleted or the link is no longer valid.
          </p>
          <Link href="/documents" className="cb-btn cb-btn-ink mt-2">
            <ArrowLeft size={15} />
            Back to Documents
          </Link>
        </motion.div>
      </div>
    );
  }

  const fileLabel = getFileTypeLabel(doc.fileType, doc.title);
  const statusTokens = getStatusTokens(doc.status);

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

        <div className="mx-auto flex w-full max-w-[100rem] flex-col gap-4">
          {/* Top Bar: Back + Palette/Theme Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link href="/documents" className="cb-btn h-9 px-4 text-[13px]">
              <ArrowLeft size={15} />
              Back to Documents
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
                        ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                        : "cb-muted hover:text-[var(--cb-text)]"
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

          {/* Document Header Card */}
          <Land i={0} className="cb-pane p-5 sm:p-6" label="Document header">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 items-start gap-4">
                <span
                  className="cb-thumb h-14 w-14 rounded-[16px] text-base"
                  style={
                    {
                      ["--h" as string]: String(hueFromString(doc.title)),
                    } as CSSProperties
                  }
                  aria-hidden="true"
                >
                  {initialsOf(doc.title)}
                </span>
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="cb-well rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                      {fileLabel}
                    </span>
                    {doc.status && (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize"
                        style={{
                          background: statusTokens.bg,
                          color: statusTokens.fg,
                        }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ background: statusTokens.dot }}
                          aria-hidden="true"
                        />
                        {doc.status}
                      </span>
                    )}
                    {doc.createdAt && (
                      <span className="cb-faint inline-flex items-center gap-1.5 text-xs">
                        <Calendar size={12} aria-hidden="true" />
                        {formatDate(doc.createdAt)} ·{" "}
                        {relTimeFromDate(doc.createdAt)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 break-words">
                    <RiseTitle text={doc.title} />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onCopyText}
                  className="cb-btn max-sm:flex-1"
                >
                  {copied ? (
                    <Check size={16} className="text-[var(--cb-up)]" />
                  ) : (
                    <Copy size={16} />
                  )}
                  {copied ? "Copied" : "Copy Text"}
                </button>

                <button
                  type="button"
                  onClick={onDownload}
                  disabled={downloading}
                  className="cb-btn cb-btn-ink disabled:opacity-60 max-sm:flex-1"
                >
                  {downloading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Download size={16} />
                  )}
                  {downloading ? "Downloading..." : "Download"}
                </button>
              </div>
            </div>
          </Land>

          {/* Full-Width Corbel Q&A Panel */}
          <Land
            i={1}
            className="cb-pane flex h-[620px] w-full flex-col overflow-hidden"
            label="Ask About This Document"
          >
            <div className="flex flex-wrap items-center gap-2.5 border-b border-[var(--cb-line)] px-5 py-3.5">
              <span className="cb-well grid h-8 w-8 place-items-center rounded-full text-[var(--cb-primary)]">
                <MessageSquare size={15} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-[15px] font-semibold">
                  Ask About This Document
                </h2>
                <p className="cb-faint text-xs">
                  Answers grounded in this file&apos;s extracted content
                </p>
              </div>
              <span className="rounded-full bg-[var(--cb-primary-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--cb-primary-ink)]">
                {Math.ceil(messages.length / 2)}{" "}
                {Math.ceil(messages.length / 2) === 1 ? "turn" : "turns"}
              </span>
            </div>

            {/* Chat Thread */}
            <div
              ref={chatScrollRef}
              className="flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5"
            >
              {messages.length === 0 ? (
                <div className="grid h-full place-items-center text-center">
                  <div className="grid max-w-sm justify-items-center gap-2">
                    <span className="cb-well grid h-12 w-12 place-items-center rounded-2xl text-[var(--cb-primary)]">
                      <Sparkles size={20} />
                    </span>
                    <b className="text-[15px] font-semibold">
                      Ask your first question
                    </b>
                    <p className="cb-muted text-[13px]">
                      Pick a quick prompt below or type anything about{" "}
                      <span className="font-semibold text-[var(--cb-text)]">
                        {doc.title}
                      </span>
                      .
                    </p>
                  </div>
                </div>
              ) : (
                messages.map((message, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: BACK }}
                    className={`flex ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`min-w-0 break-words rounded-[20px] px-4 py-2.5 text-[13.5px] leading-relaxed ${
                        message.role === "user"
                          ? "max-w-[85%] rounded-br-[6px] bg-[var(--cb-pill)] text-[var(--cb-on-pill)] sm:max-w-[70%]"
                          : "w-full rounded-bl-[6px] bg-[var(--cb-surface-2)] shadow-[inset_0_0_0_1px_var(--cb-line)] sm:w-auto sm:max-w-[82%]"
                      }`}
                    >
                      {message.role === "user" ? (
                        <p>{message.content}</p>
                      ) : (
                        <ChatText text={message.content} />
                      )}
                    </div>
                  </motion.div>
                ))
              )}

              {asking && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="cb-well inline-flex items-center gap-2 rounded-[18px] rounded-bl-[6px] px-3.5 py-2 text-xs font-semibold cb-muted">
                    <Loader2 size={13} className="animate-spin" />
                    Thinking…
                  </div>
                </motion.div>
              )}
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap gap-1.5 border-t border-[var(--cb-line)] px-4 pt-3 sm:px-5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    setQuestion(prompt);
                    inputRef.current?.focus();
                  }}
                  className="cb-btn h-8 px-3 text-xs"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Pill Message Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 p-3.5 sm:px-5 sm:pb-4"
            >
              <label htmlFor="cb-doc-question" className="sr-only">
                Ask a question about this document
              </label>
              <input
                ref={inputRef}
                id="cb-doc-question"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask a question about this document…"
                className="cb-input rounded-full px-4 text-[13.5px]"
              />
              <button
                type="submit"
                disabled={asking || !question.trim()}
                aria-label="Send question"
                className="cb-btn cb-btn-ink h-10 w-10 flex-none !p-0 disabled:opacity-45"
              >
                {asking ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Send size={15} />
                )}
              </button>
            </form>
          </Land>
        </div>

        {/* Corbel Floating Pill Toast */}
        <div
          className="pointer-events-none fixed inset-x-3 bottom-5 z-[90] grid justify-items-center"
          role="status"
          aria-live="polite"
        >
          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.4, ease: BACK }}
                className="pointer-events-auto flex max-w-[min(420px,calc(100vw-32px))] items-center gap-2.5 rounded-full bg-[var(--cb-pill)] py-2 pl-2 pr-3 text-[13px] font-semibold text-[var(--cb-on-pill)] shadow-[var(--cb-shadow-pop)]"
              >
                <span
                  className="grid h-6 w-6 flex-none place-items-center rounded-full text-[#14202a]"
                  style={{
                    background:
                      toast.type === "success"
                        ? "var(--cb-mint)"
                        : "var(--cb-coral)",
                  }}
                >
                  {toast.type === "success" ? (
                    <Check size={13} strokeWidth={2.6} />
                  ) : (
                    <AlertCircle size={13} strokeWidth={2.4} />
                  )}
                </span>
                <span className="truncate">{toast.message}</span>
                <button
                  type="button"
                  onClick={onDismissToast}
                  aria-label="Close"
                  className="ml-1 grid h-6 w-6 place-items-center rounded-full opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <X size={13} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}