"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  ArrowLeft, FileText, Download, Copy, Check, X, Calendar, Sparkles,
  FileWarning, Loader2, CheckCircle2, AlertCircle,
} from "lucide-react";
import {
  getDocumentById,
  downloadDocument,
  generateSummary,
  askQuestion,
  getChatHistory,
  generateKeyPoints,
} from "@/services/document.service";

interface DocumentDetail {
  _id: string;
  title: string;
  fileType?: string;
  status?: string;
  extractedText?: string;
  summary?: string;
  keyPoints?: string;
  createdAt?: string;
}

interface ToastState {
  id: number;
  type: "success" | "error";
  message: string;
}

type ChatMessage = { role: "user" | "assistant"; content: string };

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.985 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: EASE_SMOOTH } },
};

function getStatusStyles(status?: string) {
  const normalized = (status || "").toLowerCase();
  if (["complete", "ready", "processed", "active"].some((s) => normalized.includes(s))) {
    return { pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70", dot: "bg-emerald-500" };
  }
  if (normalized.includes("pending") || normalized.includes("process")) {
    return { pill: "bg-amber-50 text-amber-700 border-amber-200/70", dot: "bg-amber-500" };
  }
  if (normalized.includes("fail") || normalized.includes("error")) {
    return { pill: "bg-rose-50 text-rose-700 border-rose-200/70", dot: "bg-rose-500" };
  }
  return { pill: "bg-blue-50 text-blue-700 border-blue-200/70", dot: "bg-blue-500" };
}

function getFileTypeLabel(fileType?: string) {
  if (!fileType) return "DOCUMENT";
  if (fileType.includes("pdf")) return "PDF";
  if (fileType.includes("wordprocessingml")) return "DOCX";
  if (fileType.includes("spreadsheet")) return "XLSX";
  if (fileType.includes("presentation")) return "PPTX";
  if (fileType.includes("image")) return "IMAGE";
  return "FILE";
}

// Turns **text** into bold text
function formatMessage(text: string) {
  return text
    .split(/\*\*(.+?)\*\*/g)
    .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

// Shows the AI's list as real bullet points
function KeyPoints({ text }: { text: string }) {
  const marker = /^\s*([*•-]|\d+\.)\s+/;

  return (
    <div className="space-y-2 text-sm leading-relaxed text-slate-700">
      {text
        .split("\n")
        .filter((line) => line.trim())
        .map((line, i) =>
          marker.test(line) ? (
            <div key={i} className="flex gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600" />
              <p>{formatMessage(line.replace(marker, ""))}</p>
            </div>
          ) : (
            <p key={i}>{formatMessage(line)}</p>
          )
        )}
    </div>
  );
}

function DocumentDetailsSkeleton() {
  return (
    <div className="w-full min-h-screen bg-[#F4F7FB] px-5 sm:px-7 lg:px-9 py-6 lg:py-8 animate-pulse space-y-6">
      <div className="h-5 w-36 bg-slate-200/80 rounded-lg" />
      <div className="h-44 rounded-3xl bg-white/80 border border-slate-200/70" />
      <div className="h-96 rounded-3xl bg-white/80 border border-slate-200/70" />
    </div>
  );
}

export default function DocumentDetailsPage() {
  const params = useParams();

  const [doc, setDoc] = useState<DocumentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [summary, setSummary] = useState("");
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [keyPoints, setKeyPoints] = useState("");
  const [generatingKeyPoints, setGeneratingKeyPoints] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [asking, setAsking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const showToast = (type: "success" | "error", message: string) => {
    const id = Date.now();
    setToast({ id, type, message });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3200);
  };

  useEffect(() => {
    const fetchDocument = async () => {
      try {
        const data = await getDocumentById(params.id as string);
        setDoc(data.document || null);
        setSummary(data.document?.summary || "");
        setKeyPoints(data.document?.keyPoints || "");

        const chatData = await getChatHistory(params.id as string);
        setMessages(
          chatData.messages.flatMap((msg: any) => [
            { role: "user", content: msg.question },
            { role: "assistant", content: msg.answer },
          ])
        );
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) fetchDocument();
  }, [params.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages]);

  const handleCopyText = async () => {
    if (!doc?.extractedText) {
      showToast("error", "No extracted text available to copy");
      return;
    }

    try {
      await navigator.clipboard.writeText(doc.extractedText);
      setCopied(true);
      showToast("success", "Extracted text copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("error", "Unable to copy text");
    }
  };

  const handleDownload = async () => {
    if (!doc) return;

    try {
      setDownloading(true);
      const blob = await downloadDocument(doc._id);
      const url = window.URL.createObjectURL(blob);
      const link = window.document.createElement("a");
      link.href = url;
      link.download = doc.title;
      window.document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast("success", `Downloading "${doc.title}"`);
    } catch (error) {
      console.error(error);
      showToast("error", "Download failed");
    } finally {
      setDownloading(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!doc) return;

    try {
      setGeneratingSummary(true);
      const data = await generateSummary(doc._id);
      setSummary(data.summary);
      showToast("success", "Summary generated successfully");
    } catch (error) {
      console.warn("Summary failed:", error);
      showToast("error", "Summary generation failed");
    } finally {
      setGeneratingSummary(false);
    }
  };

  const handleGenerateKeyPoints = async () => {
    if (!doc) return;

    try {
      setGeneratingKeyPoints(true);
      const data = await generateKeyPoints(doc._id);
      setKeyPoints(data.keyPoints);
      showToast("success", "Key points generated");
    } catch (error) {
      console.error(error);
      showToast("error", "Failed to generate key points");
    } finally {
      setGeneratingKeyPoints(false);
    }
  };

  const handleAskQuestion = async () => {
    if (!question.trim() || !doc || asking) return;

    try {
      setAsking(true);
      const data = await askQuestion(doc._id, question);
      setMessages((prev) => [
        ...prev,
        { role: "user", content: question },
        { role: "assistant", content: data.answer },
      ]);
      setQuestion("");
    } catch (error) {
      console.error(error);
      showToast("error", "Failed to get answer");
    } finally {
      setAsking(false);
    }
  };

  if (loading) return <DocumentDetailsSkeleton />;

  if (!doc) {
    return (
      <div className="w-full min-h-screen bg-[#F4F7FB] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl bg-white border border-slate-200/80 p-8 text-center">
          <FileWarning className="w-10 h-10 text-rose-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-slate-900">Document Not Found</h1>
          <p className="text-sm text-slate-500 mt-2">
            This document may have been deleted or the link is no longer valid.
          </p>
          <Link
            href="/documents"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-blue-700 text-white text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Documents
          </Link>
        </div>
      </div>
    );
  }

  const statusStyle = getStatusStyles(doc.status);

  return (
    <div className="w-full min-h-screen bg-linear-to-br from-[#F4F7FB] via-[#F8FAFF] to-[#EEF3FA] text-slate-900">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            className="fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-white border border-slate-200/80 shadow-[0_12px_32px_rgba(15,23,42,0.12)]"
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
            )}
            <p className="text-sm font-medium text-slate-800">{toast.message}</p>
            <button onClick={() => setToast(null)} aria-label="Close" className="p-1 text-slate-400 hover:text-slate-600">
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full px-5 sm:px-7 lg:px-9 py-6 lg:py-8 space-y-6"
      >
        <motion.div variants={itemVariants}>
          <Link
            href="/documents"
            className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200/80 text-sm font-medium text-slate-600 hover:text-blue-700"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            Back to Documents
          </Link>
        </motion.div>

        {/* Document header */}
        <motion.section
          variants={itemVariants}
          className="relative overflow-hidden rounded-3xl bg-white/85 backdrop-blur-xl border border-white shadow-[0_8px_30px_rgb(15,23,42,0.04)] px-6 sm:px-8 py-7"
        >
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, 22, 0], y: [0, -14, 0] }}
            transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-20 -right-12 w-72 h-72 rounded-full bg-linear-to-br from-blue-200/55 via-indigo-200/35 to-transparent blur-3xl"
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {doc.fileType && (
                    <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-100">
                      {getFileTypeLabel(doc.fileType)}
                    </span>
                  )}
                  {doc.status && (
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border capitalize ${statusStyle.pill}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                      {doc.status}
                    </span>
                  )}
                  {doc.createdAt && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {new Date(doc.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight wrap-break-word">{doc.title}</h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCopyText}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/90 text-sm font-semibold cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
                {copied ? "Copied" : "Copy Text"}
              </motion.button>

              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleDownload}
                disabled={downloading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-slate-900 to-blue-950 hover:from-blue-600 hover:to-indigo-600 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                {downloading ? "Downloading..." : "Download Document"}
              </motion.button>
            </div>
          </div>
        </motion.section>

        {/* AI Summary */}
        <motion.section variants={itemVariants} className="rounded-3xl bg-white p-6 border border-slate-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                AI Summary
              </h2>
              <p className="text-sm text-slate-500 mt-1">Generate a concise overview of this document</p>
            </div>
            <button
              onClick={handleGenerateSummary}
              disabled={generatingSummary}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {generatingSummary ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {generatingSummary ? "Generating..." : "Generate Summary"}
            </button>
          </div>

          {summary && (
            <div className="mt-6 rounded-2xl bg-blue-50 border border-blue-100 p-5">
              <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{formatMessage(summary)}</p>
            </div>
          )}
        </motion.section>

        {/* Key Points */}
        <motion.section variants={itemVariants} className="rounded-3xl bg-white p-6 border border-slate-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">Key Points</h2>
              <p className="text-sm text-slate-500 mt-1">Extract the most important information.</p>
            </div>
            <button
              onClick={handleGenerateKeyPoints}
              disabled={generatingKeyPoints}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl disabled:opacity-60"
            >
              {generatingKeyPoints ? "Generating..." : "Generate Key Points"}
            </button>
          </div>

          {keyPoints && (
            <div className="mt-5 p-5 rounded-2xl bg-indigo-50 border border-indigo-100">
              <KeyPoints text={keyPoints} />
            </div>
          )}
        </motion.section>

        {/* Ask Question */}
        <motion.section variants={itemVariants} className="rounded-3xl bg-white p-6 border border-slate-200">
          <h2 className="text-xl font-bold mb-4">Ask About This Document</h2>

          <div className="flex gap-3">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAskQuestion()}
              placeholder="Ask a question..."
              className="flex-1 min-w-0 border rounded-xl px-4 py-3"
            />
            <button
              onClick={handleAskQuestion}
              disabled={asking}
              className="bg-blue-600 text-white px-5 rounded-xl disabled:opacity-60"
            >
              {asking ? "Thinking..." : "Ask"}
            </button>
          </div>

          <div className="mt-6 space-y-4">
            {messages.map((message, index) => (
              <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    message.role === "user" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-800"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{formatMessage(message.content)}</p>
                </div>
              </div>
            ))}
          </div>

          {messages.length === 0 && (
            <div className="text-center py-10 text-slate-500">
              Ask your first question about this document 🤖
            </div>
          )}

          <div ref={messagesEndRef} />
        </motion.section>
      </motion.div>
    </div>
  );
}