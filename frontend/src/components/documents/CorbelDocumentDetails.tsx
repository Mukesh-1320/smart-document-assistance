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
  Check,
  Copy,
  Download,
  FileWarning,
  Loader2,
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
  formatDate,
  hueFromString,
  initialsOf,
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
      className="cb relative isolate flex h-[calc(100dvh-61px)] w-full flex-col overflow-hidden p-3 sm:p-5 lg:h-dvh lg:p-6"
    >
      <div
        className="cb-mesh pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <i />
        <i />
        <i />
      </div>
      <div className="mx-auto flex h-full w-full max-w-[78rem] animate-pulse flex-col gap-3">
        <div className="cb-pane h-16 shrink-0" />
        <div className="cb-pane flex-1" />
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
  const { theme, palette, toggleTheme } = useCorbelTheme();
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
        className="cb relative isolate flex h-[calc(100dvh-61px)] w-full items-center justify-center p-6 lg:h-dvh"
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

  return (
    <MotionConfig reducedMotion="user">
      {/* Locked viewport height so outer page never scrolls — only chat messages scroll */}
      <div
        data-theme={theme}
        data-palette={palette}
        className="cb relative isolate flex h-[calc(100dvh-61px)] w-full min-w-0 flex-col overflow-hidden p-2.5 sm:p-4 lg:h-dvh lg:p-6"
      >
        {/* Ambient Mesh */}
        <div
          className="cb-mesh pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
        </div>

        <div className="mx-auto flex h-full min-h-0 w-full max-w-[78rem] flex-col gap-2.5 sm:gap-3.5">
          {/* Compact Fixed Document Bar (No palette picker, no bulky title banner) */}
          <header className="cb-pane flex shrink-0 items-center justify-between gap-2.5 rounded-[18px] px-3 py-2.5 sm:rounded-[22px] sm:px-4 sm:py-3">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <Link
                href="/documents"
                aria-label="Back to Documents"
                title="Back to Documents"
                className="cb-btn h-8 w-8 shrink-0 !p-0 sm:h-9 sm:w-9"
              >
                <ArrowLeft size={15} />
              </Link>

              <span
                className="cb-thumb hidden h-9 w-9 shrink-0 rounded-[11px] text-xs sm:inline-grid"
                style={
                  {
                    ["--h" as string]: String(hueFromString(doc.title)),
                  } as CSSProperties
                }
                aria-hidden="true"
              >
                {initialsOf(doc.title)}
              </span>

              <div className="min-w-0 flex-1">
                <h1 className="truncate text-[14px] font-semibold leading-tight sm:text-[15.5px]">
                  {doc.title}
                </h1>
                <div className="mt-0.5 flex items-center gap-2 text-[11px] cb-faint">
                  <span className="font-semibold text-(--cb-primary-ink)">
                    {fileLabel}
                  </span>
                  {doc.createdAt && (
                    <span className="truncate">
                      · {formatDate(doc.createdAt)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={onCopyText}
                aria-label={copied ? "Copied text" : "Copy extracted text"}
                title={copied ? "Copied" : "Copy Text"}
                className="cb-btn h-8 w-8 !p-0 sm:h-9 sm:w-auto sm:!px-3.5 sm:text-xs"
              >
                {copied ? (
                  <Check size={14} className="text-(--cb-up)" />
                ) : (
                  <Copy size={14} />
                )}
                <span className="hidden sm:inline">
                  {copied ? "Copied" : "Copy Text"}
                </span>
              </button>

              <button
                type="button"
                onClick={onDownload}
                disabled={downloading}
                aria-label="Download document"
                title="Download"
                className="cb-btn cb-btn-ink h-8 w-8 !p-0 disabled:opacity-60 sm:h-9 sm:w-auto sm:!px-3.5 sm:text-xs"
              >
                {downloading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Download size={14} />
                )}
                <span className="hidden sm:inline">
                  {downloading ? "Saving..." : "Download"}
                </span>
              </button>

              {/* Desktop-only theme toggle (mobile navbar already provides one) */}
              <button
                type="button"
                onClick={(e) => toggleTheme(e.currentTarget)}
                aria-label={
                  theme === "dark"
                    ? "Switch to light theme"
                    : "Switch to dark theme"
                }
                className="cb-btn hidden h-9 w-9 !p-0 lg:inline-flex"
              >
                {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
              </button>
            </div>
          </header>

          {/* Fixed Full-Height Chat Workspace */}
          <section
            aria-label="Document chat"
            className="cb-pane flex min-h-0 flex-1 flex-col overflow-hidden rounded-[22px]"
          >
            {/* Scrollable Messages Area — ONLY this region scrolls */}
            <div
              ref={chatScrollRef}
              className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3.5 py-4 sm:px-5"
            >
              {messages.length === 0 ? (
                <div className="grid h-full place-items-center text-center">
                  <div className="grid max-w-sm justify-items-center gap-2 px-2">
                    <span className="cb-well grid h-12 w-12 place-items-center rounded-2xl text-(--cb-primary)">
                      <Sparkles size={20} />
                    </span>
                    <b className="text-[15px] font-semibold">
                      Ask about this document
                    </b>
                    <p className="cb-muted text-[13px]">
                      Pick a quick prompt below or ask anything grounded in{" "}
                      <span className="font-semibold text-(--cb-text)">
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
                    transition={{ duration: 0.3, ease: BACK }}
                    className={`flex ${
                      message.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`min-w-0 break-words rounded-[20px] px-4 py-2.5 text-[13.5px] leading-relaxed ${
                        message.role === "user"
                          ? "max-w-[85%] rounded-br-[6px] bg-(--cb-pill) text-(--cb-on-pill) sm:max-w-[70%]"
                          : "w-full rounded-bl-[6px] bg-(--cb-surface-2) shadow-[inset_0_0_0_1px_var(--cb-line)] sm:w-auto sm:max-w-[82%]"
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
                  <div className="cb-well cb-muted inline-flex items-center gap-2 rounded-[18px] rounded-bl-[6px] px-3.5 py-2 text-xs font-semibold">
                    <Loader2 size={13} className="animate-spin" />
                    Thinking…
                  </div>
                </motion.div>
              )}
            </div>

            {/* Fixed Bottom Dock: Single-Row Scrollable Prompts + Input */}
            <div className="shrink-0 border-t border-(--cb-line) bg-(--cb-surface-2)">
              <div className="flex items-center gap-1.5 overflow-x-auto px-3 pt-2.5 pb-1 sm:px-5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      setQuestion(prompt);
                      inputRef.current?.focus();
                    }}
                    className="cb-btn h-7 shrink-0 px-3 text-[11.5px]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 sm:pb-4"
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
            </div>
          </section>
        </div>

        {/* Floating Pill Toast */}
        <div
          className="pointer-events-none fixed inset-x-3 bottom-20 z-[90] grid justify-items-center"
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
                className="pointer-events-auto flex max-w-[min(420px,calc(100vw-32px))] items-center gap-2.5 rounded-full bg-(--cb-pill) py-2 pl-2 pr-3 text-[13px] font-semibold text-(--cb-on-pill) shadow-[var(--cb-shadow-pop)]"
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