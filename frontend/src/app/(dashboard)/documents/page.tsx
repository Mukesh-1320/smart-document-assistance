"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  FileText,
  UploadCloud,
  Search,
  Eye,
  Download,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
  FolderOpen,
  LayoutGrid,
  List,
  Sparkles,
  FileUp,
} from "lucide-react";
import {
  getDocuments,
  uploadDocument,
  deleteDocument,
  downloadDocument,
} from "@/services/document.service";

interface DocumentItem {
  _id: string;
  title: string;
  fileType?: string;
  status?: string;
  createdAt: string;
}

interface ToastState {
  id: number;
  type: "success" | "error";
  message: string;
}

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: EASE_SMOOTH },
  },
};

function getStatusStyles(status?: string) {
  const normalized = (status || "").toLowerCase();
  if (
    normalized.includes("complete") ||
    normalized.includes("ready") ||
    normalized.includes("processed") ||
    normalized.includes("active")
  ) {
    return {
      pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
      dot: "bg-emerald-500",
    };
  }
  if (normalized.includes("pending") || normalized.includes("process")) {
    return {
      pill: "bg-amber-50 text-amber-700 border-amber-200/70",
      dot: "bg-amber-500",
    };
  }
  if (normalized.includes("fail") || normalized.includes("error")) {
    return {
      pill: "bg-rose-50 text-rose-700 border-rose-200/70",
      dot: "bg-rose-500",
    };
  }
  return {
    pill: "bg-blue-50 text-blue-700 border-blue-200/70",
    dot: "bg-blue-500",
  };
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileTypeLabel(fileType?: string) {
  if (!fileType) return "DOCUMENT";

  if (fileType.includes("pdf")) {
    return "PDF";
  }

  if (fileType.includes("wordprocessingml")) {
    return "DOCX";
  }

  return "FILE";
}

function DocumentsSkeleton() {
  return (
    <div className="w-full min-h-screen bg-[#F4F7FB] px-5 sm:px-7 lg:px-9 py-6 lg:py-8 animate-pulse space-y-6">
      <div className="h-36 rounded-3xl bg-white/80 border border-slate-200/70" />
      <div className="h-40 rounded-2xl bg-white/80 border border-slate-200/70" />
      <div className="h-14 rounded-2xl bg-white/80 border border-slate-200/70" />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-48 rounded-2xl bg-white/80 border border-slate-200/70"
          />
        ))}
      </div>
    </div>
  );
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    const id = Date.now();
    setToast({ id, type, message });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3500);
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const data = await getDocuments();
      setDocuments(data.documents || []);
    } catch (error) {
      console.error(error);
      showToast("error", "Failed to load documents");
    } finally {
      setLoading(false);
    }
  };

  const selectFile = (selected: File | null) => {
    if (!selected) return;

    const isValidDocument =
      selected.type === "application/pdf" ||
      selected.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      selected.name.toLowerCase().endsWith(".pdf") ||
      selected.name.toLowerCase().endsWith(".docx");

    if (!isValidDocument) {
      showToast("error", "Please select a PDF or DOCX file");
      return;
    }

    setFile(selected);
  };

  const clearSelectedFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0] || null;
    selectFile(dropped);
  };

  const handleUpload = async () => {
    if (!file) {
      showToast("error", "Please select a document file first");
      return;
    }

    try {
      setUploading(true);
      await uploadDocument(file);
      showToast("success", "Document uploaded successfully");
      await fetchDocuments();
      clearSelectedFile();
    } catch (error) {
      console.error(error);
      showToast("error", "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeletingId(deleteTarget._id);
      await deleteDocument(deleteTarget._id);
      setDocuments((prev) =>
        prev.filter((doc) => doc._id !== deleteTarget._id),
      );
      showToast("success", "Document deleted successfully");
      setDeleteTarget(null);
    } catch (error) {
      console.error(error);
      showToast("error", "Delete failed. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleDownload = async (id: string, title: string) => {
    try {
      setDownloadingId(id);
      const blob = await downloadDocument(id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = title;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast("success", `Downloading "${title}"`);
    } catch (error) {
      console.error(error);
      showToast("error", "Download failed");
    } finally {
      setDownloadingId(null);
    }
  };

  const filteredDocuments = documents.filter((doc) =>
    (doc.title || "").toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading) {
    return <DocumentsSkeleton />;
  }

  return (
    <div className="w-full min-h-screen bg-linear-to-br from-[#F4F7FB] via-[#F8FAFF] to-[#EEF3FA] text-slate-900">
      {/* Floating Glass Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="fixed top-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/80 shadow-[0_12px_32px_rgba(15,23,42,0.12)]"
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
            )}
            <p className="text-sm font-medium text-slate-800">
              {toast.message}
            </p>
            <button
              onClick={() => setToast(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !deletingId && setDeleteTarget(null)}
              className="absolute inset-0 bg-slate-900/30 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="relative z-10 w-full max-w-md rounded-3xl bg-white p-6 border border-slate-200/80 shadow-2xl"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-4">
                <Trash2 className="w-5 h-5" />
              </div>

              <h3 className="text-lg font-bold text-slate-900">
                Delete Document?
              </h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                Are you sure you want to permanently remove{" "}
                <span className="font-semibold text-slate-800">
                  {deleteTarget.title}
                </span>
                ? This action cannot be undone.
              </p>

              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  onClick={() => setDeleteTarget(null)}
                  disabled={Boolean(deletingId)}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={Boolean(deletingId)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-sm font-semibold shadow-sm shadow-rose-600/20 transition-all cursor-pointer"
                >
                  {deletingId ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <span>Delete Document</span>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full px-5 sm:px-7 lg:px-9 py-6 lg:py-8 space-y-6"
      >
        {/* Hero Header */}
        <motion.section
          variants={itemVariants}
          className="relative overflow-hidden rounded-3xl bg-white/85 backdrop-blur-xl border border-white shadow-[0_8px_30px_rgb(15,23,42,0.04)] px-6 sm:px-8 py-7"
        >
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, 20, 0], y: [0, -12, 0] }}
            transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-20 -right-12 w-72 h-72 rounded-full bg-linear-to-br from-blue-200/50 via-indigo-200/35 to-transparent blur-3xl"
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50/90 border border-blue-100 text-xs font-medium text-blue-700 mb-3">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Document Vault</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                My{" "}
                <span className="bg-linear-to-r from-blue-700 via-indigo-600 to-sky-600 bg-clip-text text-transparent">
                  Documents
                </span>
              </h1>
              <p className="text-slate-500 mt-1.5 text-sm sm:text-[15px]">
                Upload Documents, search your library instantly, and manage
                files in one workspace.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-center">
              <div className="px-4 py-2.5 rounded-2xl bg-slate-50/90 border border-slate-200/70 text-right">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Total Files
                </p>
                <p className="text-xl font-bold text-slate-900 tabular-nums">
                  {documents.length}
                </p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Interactive Drag & Drop Upload Zone */}
        <motion.section
          variants={itemVariants}
          className="rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/70 shadow-[0_4px_20px_rgb(15,23,42,0.03)] p-5 sm:p-6"
        >
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !file && fileInputRef.current?.click()}
            className={`relative rounded-2xl border-2 border-dashed transition-all duration-300 px-6 py-7 ${
              isDragging
                ? "border-blue-500 bg-blue-50/70 scale-[1.005]"
                : file
                  ? "border-blue-200 bg-linear-to-r from-blue-50/50 via-indigo-50/30 to-white"
                  : "border-slate-200 hover:border-blue-300 hover:bg-slate-50/70 cursor-pointer"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx"
              onChange={(e) => selectFile(e.target.files?.[0] || null)}
              className="hidden"
            />

            <AnimatePresence mode="wait">
              {!file ? (
                <motion.div
                  key="drop-prompt"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="flex flex-col sm:flex-row items-center justify-between gap-5"
                >
                  <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                    <motion.div
                      animate={isDragging ? { y: -4, scale: 1.08 } : { y: 0 }}
                      className="w-13 h-13 rounded-2xl bg-linear-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/25 shrink-0"
                    >
                      <UploadCloud className="w-6 h-6" />
                    </motion.div>
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        {isDragging
                          ? "Drop your document right here"
                          : "Upload a new document"}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Drag & drop your file here, or{" "}
                        <span className="text-blue-600 font-medium underline underline-offset-2">
                          browse from your computer
                        </span>
                      </p>
                    </div>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-xs font-medium shrink-0">
                    All type of document format supported
                  </span>
                </motion.div>
              ) : (
                <motion.div
                  key="file-selected"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/25 shrink-0">
                      <FileUp className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {formatFileSize(file.size)} • Ready to upload
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        clearSelectedFile();
                      }}
                      disabled={uploading}
                      className="px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      Change
                    </button>

                    <motion.button
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpload();
                      }}
                      disabled={uploading}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-70 text-white text-sm font-semibold shadow-md shadow-blue-600/25 transition-all cursor-pointer"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <UploadCloud className="w-4 h-4" />
                          <span>Upload Document</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.section>

        {/* Search & View Switcher Toolbar */}
        <motion.section
          variants={itemVariants}
          className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
        >
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search documents by title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-10 py-3 rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/80 shadow-[0_2px_10px_rgb(15,23,42,0.02)] text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              Showing {filteredDocuments.length} of {documents.length}
            </span>

            {/* Animated View Mode Pill */}
            <div className="inline-flex items-center p-1 rounded-xl bg-white/90 border border-slate-200/80 shadow-2xs">
              {(["grid", "list"] as const).map((mode) => {
                const isActive = viewMode === mode;
                return (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? "text-blue-700"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="view-mode-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-lg bg-blue-50 border border-blue-100"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      {mode === "grid" ? (
                        <LayoutGrid className="w-3.5 h-3.5" />
                      ) : (
                        <List className="w-3.5 h-3.5" />
                      )}
                      <span className="capitalize">{mode}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* Documents Grid / List */}
        {filteredDocuments.length === 0 ? (
          <motion.div
            variants={itemVariants}
            className="rounded-3xl bg-white/90 backdrop-blur-md border border-slate-200/70 py-16 px-6 flex flex-col items-center justify-center text-center shadow-[0_4px_20px_rgb(15,23,42,0.03)]"
          >
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-500 mb-4">
              <FolderOpen className="w-7 h-7" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              {searchTerm
                ? "No matching documents found"
                : "Your document vault is empty"}
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm">
              {searchTerm
                ? `We couldn't find any files matching "${searchTerm}". Try another keyword.`
                : "Upload your first document above to start organizing and analyzing your documents."}
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="mt-4 px-4 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold transition-colors cursor-pointer"
              >
                Clear search filter
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div
            layout
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
                : "flex flex-col gap-3.5"
            }
          >
            <AnimatePresence mode="popLayout">
              {filteredDocuments.map((doc) => {
                const statusStyle = getStatusStyles(doc.status);
                const isDownloading = downloadingId === doc._id;

                return (
                  <motion.article
                    key={doc._id}
                    layout
                    initial={{ opacity: 0, y: 16, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94, y: -8 }}
                    transition={{ duration: 0.35, ease: EASE_SMOOTH }}
                    whileHover={{
                      y: viewMode === "grid" ? -4 : -2,
                      transition: {
                        type: "spring",
                        stiffness: 350,
                        damping: 24,
                      },
                    }}
                    className={`group relative rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/75 shadow-[0_4px_18px_rgb(15,23,42,0.03)] hover:shadow-[0_14px_30px_rgb(37,99,235,0.08)] hover:border-blue-200/90 transition-all duration-300 ${
                      viewMode === "grid"
                        ? "p-5 flex flex-col justify-between gap-5"
                        : "px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    }`}
                  >
                    {/* Document Info */}
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-linear-to-br from-blue-50 to-indigo-50 border border-blue-100/90 flex items-center justify-center text-blue-600 group-hover:from-blue-600 group-hover:to-indigo-600 group-hover:text-white group-hover:border-transparent group-hover:shadow-md group-hover:shadow-blue-600/20 transition-all duration-300 shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/documents/${doc._id}`}
                          className="block group/link"
                        >
                          <h2 className="text-[15px] font-semibold text-slate-900 group-hover/link:text-blue-600 truncate transition-colors">
                            {doc.title}
                          </h2>
                        </Link>

                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          {doc.fileType && (
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-600 border border-slate-200/60">
                              {getFileTypeLabel(doc.fileType)}
                            </span>
                          )}

                          {doc.status && (
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border capitalize ${statusStyle.pill}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`}
                              />
                              {doc.status}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-2.5">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>
                            Uploaded{" "}
                            {new Date(doc.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div
                      className={`flex items-center gap-2 shrink-0 ${
                        viewMode === "grid"
                          ? "pt-4 border-t border-slate-100"
                          : ""
                      }`}
                    >
                      <Link
                        href={`/documents/${doc._id}`}
                        className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-100 hover:border-blue-600 text-xs font-semibold transition-all duration-200"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </Link>

                      <button
                        onClick={() => handleDownload(doc._id, doc.title)}
                        disabled={isDownloading}
                        className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-900 text-slate-700 hover:text-white border border-slate-200/80 hover:border-slate-900 text-xs font-semibold transition-all duration-200 disabled:opacity-60 cursor-pointer"
                      >
                        {isDownloading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        <span>{isDownloading ? "Saving" : "Download"}</span>
                      </button>

                      <button
                        onClick={() => setDeleteTarget(doc)}
                        aria-label={`Delete ${doc.title}`}
                        className="inline-flex items-center justify-center p-2 rounded-xl bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200/80 hover:border-rose-200 transition-all duration-200 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
