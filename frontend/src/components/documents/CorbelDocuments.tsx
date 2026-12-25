"use client";

import Link from "next/link";
import {
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertCircle,
  Calendar,
  Check,
  Download,
  Eye,
  FileText,
  FileUp,
  FolderOpen,
  Loader2,
  Moon,
  Search,
  Sun,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import {
  BACK,
  Count,
  EXPO,
  Land,
  RiseTitle,
  Segmented,
  formatDate,
  hueFromString,
  num,
  relTimeFromDate,
  type CorbelPalette,
  type CorbelTheme,
  type DocumentItem,
} from "@/components/dashboard/CorbelPrimitives";
import { useCorbelTheme } from "@/components/dashboard/useCorbelTheme";

export interface VaultDocument extends DocumentItem {
  status?: string;
}

export interface VaultToast {
  id: number;
  type: "success" | "error";
  message: string;
}

interface CorbelDocumentsProps {
  documents: VaultDocument[];
  loading: boolean;
  uploading: boolean;
  searchTerm: string;
  searchLoading: boolean;
  downloadingId: string | null;
  deletingId: string | null;
  toast: VaultToast | null;
  defaultPalette?: CorbelPalette;
  defaultTheme?: CorbelTheme;
  onDismissToast: () => void;
  onInvalidFile: (message: string) => void;
  onUpload: (file: File) => Promise<boolean>;
  onSearch: (value: string) => void;
  onDownload: (doc: VaultDocument) => void;
  onDelete: (doc: VaultDocument) => Promise<boolean>;
}

const ALLOWED_EXTENSIONS = [
  "pdf",
  "docx",
  "xlsx",
  "pptx",
  "png",
  "jpg",
  "jpeg",
];

const PALETTES: { id: CorbelPalette; label: string; dot: string }[] = [
  { id: "pastel", label: "Pastel", dot: "#8ec3ea" },
  { id: "ocean", label: "Ocean", dot: "#173f5f" },
  { id: "sage", label: "Sage", dot: "#2f6b4f" },
  { id: "mono", label: "Mono", dot: "#121212" },
];

const VIEW_MODES: { id: "grid" | "list"; label: string }[] = [
  { id: "grid", label: "Grid" },
  { id: "list", label: "List" },
];

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileTypeLabel(fileType = "", title = "") {
  const type = fileType.toLowerCase();
  const ext = title.split(".").pop()?.toLowerCase() || "";

  if (type.includes("pdf") || ext === "pdf") return "PDF";
  if (type.includes("wordprocessingml") || ext === "docx") return "DOCX";
  if (type.includes("spreadsheet") || ext === "xlsx") return "XLSX";
  if (type.includes("presentation") || ext === "pptx") return "PPTX";
  if (type.startsWith("image/") || ["jpg", "jpeg", "png"].includes(ext))
    return "IMAGE";

  return "FILE";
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

function StatusPill({ status }: { status?: string }) {
  const label = status || "Indexed";
  const t = getStatusTokens(status);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize whitespace-nowrap"
      style={{ background: t.bg, color: t.fg }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: t.dot }}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}

function DocumentsSkeleton({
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
        <div className="flex items-center justify-between py-2">
          <div className="h-10 w-56 rounded-full bg-[var(--cb-glass-2)]" />
          <div className="h-9 w-44 rounded-full bg-[var(--cb-glass-2)]" />
        </div>
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <div className="cb-tile cb-sky h-28 opacity-75" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="cb-pane h-28" />
          ))}
        </div>
        <div className="cb-pane h-36" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="cb-pane h-44" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function CorbelDocuments({
  documents,
  loading,
  uploading,
  searchTerm,
  searchLoading,
  downloadingId,
  deletingId,
  toast,
  onDismissToast,
  onInvalidFile,
  onUpload,
  onSearch,
  onDownload,
  onDelete,
}: CorbelDocumentsProps) {
  const { theme, palette, setPalette, toggleTheme } = useCorbelTheme();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [deleteTarget, setDeleteTarget] = useState<VaultDocument | null>(null);

  const selectFile = (selected: File | null) => {
    if (!selected) return;
    const ext = selected.name.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      onInvalidFile("Please select a PDF, DOCX, XLSX, PPTX, JPG or PNG file");
      return;
    }
    setFile(selected);
  };

  const clearSelectedFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    selectFile(e.dataTransfer.files?.[0] || null);
  };

  const submitUpload = async () => {
    if (!file) {
      onInvalidFile("Please select a document file first");
      return;
    }
    const ok = await onUpload(file);
    if (ok) clearSelectedFile();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const ok = await onDelete(deleteTarget);
    if (ok) setDeleteTarget(null);
  };

  const availableTypes = useMemo(() => {
    const set = new Set<string>();
    documents.forEach((d) => set.add(getFileTypeLabel(d.fileType, d.title)));
    return ["ALL", ...Array.from(set)];
  }, [documents]);

  const activeFilter = availableTypes.includes(typeFilter) ? typeFilter : "ALL";

  const visibleDocs = useMemo(() => {
    if (activeFilter === "ALL") return documents;
    return documents.filter(
      (d) => getFileTypeLabel(d.fileType, d.title) === activeFilter
    );
  }, [documents, activeFilter]);

  const stats = useMemo(() => {
    const weekAgo = Date.now() - 7 * 86400000;
    const recentWeek = documents.filter(
      (d) => new Date(d.createdAt).getTime() >= weekAgo
    ).length;
    const readyCount = documents.filter((d) => {
      const s = (d.status || "ready").toLowerCase();
      return (
        !s.includes("fail") && !s.includes("error") && !s.includes("pending")
      );
    }).length;
    const latest = [...documents].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];

    return {
      total: documents.length,
      readyCount,
      recentWeek,
      formatCount: Math.max(0, availableTypes.length - 1),
      latestLabel: latest ? relTimeFromDate(latest.createdAt) : "No uploads yet",
    };
  }, [documents, availableTypes]);

  if (loading) return <DocumentsSkeleton theme={theme} palette={palette} />;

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
          {/* Header */}
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <RiseTitle text="My Documents" />
              <p className="cb-muted text-[13.5px]">
                Upload files, search across your library, and inspect extracted
                documents.
              </p>
            </div>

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

              <div className="inline-flex h-9 items-center gap-2 rounded-full bg-[var(--cb-mint)] pl-3 pr-3.5 text-[13px] font-semibold text-[#14202a] [.cb[data-palette=mono][data-theme=dark]_&]:bg-[var(--cb-glass-2)] [.cb[data-palette=mono][data-theme=dark]_&]:text-[var(--cb-text)] [.cb[data-palette=mono]:not([data-theme=dark])_&]:shadow-[inset_0_0_0_1px_var(--cb-line)]">
                <span className="cb-ping relative h-[7px] w-[7px] rounded-full bg-current" />
                <span>{num(stats.total)}</span>
                <span className="font-medium max-sm:hidden">in vault</span>
              </div>
            </div>
          </header>

          {/* Corbel PageStats Row (1 sky tile + 3 frosted panes) */}
          <section
            aria-label="Document figures"
            className="grid grid-cols-2 gap-4 max-sm:gap-2.5 xl:grid-cols-4"
          >
            {[
              {
                label: "Total files",
                value: stats.total,
                meta: `Latest ${stats.latestLabel}`,
              },
              {
                label: "Ready & indexed",
                value: stats.readyCount,
                meta: "Available for search",
              },
              {
                label: "Uploaded, 7 days",
                value: stats.recentWeek,
                meta: "Recent additions",
              },
              {
                label: "File formats",
                value: stats.formatCount,
                meta:
                  stats.formatCount > 0
                    ? availableTypes.slice(1).join(", ")
                    : "No formats yet",
              },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                className={`${
                  i === 0 ? "cb-tile cb-sky" : "cb-pane"
                } grid min-w-0 content-start gap-1.5 rounded-[22px] px-5 py-[18px] max-sm:p-4`}
                initial={{ opacity: 0, y: 20, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.75,
                  ease: EXPO,
                  delay: 0.06 + i * 0.06,
                }}
              >
                <p className="cb-muted text-[12.5px] font-semibold">
                  {s.label}
                </p>
                <p className="text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[22px]">
                  <Count value={s.value} duration={0.95} delay={0.18} />
                </p>
                <p className="cb-faint truncate text-[12.5px]">{s.meta}</p>
              </motion.div>
            ))}
          </section>

          {/* Corbel Glass Upload Dropzone */}
          <Land i={1} className="cb-pane p-4 sm:p-5" label="Upload document">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragging(false);
              }}
              onDrop={handleDrop}
              onClick={() => !file && fileInputRef.current?.click()}
              className={`rounded-[18px] border-2 border-dashed px-5 py-6 transition-all duration-300 ${
                isDragging
                  ? "border-[var(--cb-primary)] bg-[var(--cb-primary-soft)] scale-[1.004]"
                  : file
                    ? "border-[var(--cb-primary)] bg-[var(--cb-surface-2)]"
                    : "border-[var(--cb-line-2)] hover:border-[var(--cb-primary)] hover:bg-[var(--cb-surface-2)] cursor-pointer"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={ALLOWED_EXTENSIONS.map((e) => `.${e}`).join(",")}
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
                    className="flex flex-col items-center justify-between gap-4 sm:flex-row"
                  >
                    <div className="flex flex-col items-center gap-3.5 text-center sm:flex-row sm:text-left">
                      <motion.div
                        animate={
                          isDragging
                            ? { y: -4, scale: 1.08 }
                            : { y: 0, scale: 1 }
                        }
                        className="grid h-12 w-12 flex-none place-items-center rounded-2xl bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                      >
                        <UploadCloud size={21} aria-hidden="true" />
                      </motion.div>
                      <div>
                        <h2 className="text-[15px] font-semibold">
                          {isDragging
                            ? "Drop your document right here"
                            : "Upload a new document"}
                        </h2>
                        <p className="cb-muted mt-0.5 text-[13px]">
                          Drag & drop a file here, or{" "}
                          <span className="font-semibold text-[var(--cb-primary-ink)] underline underline-offset-2">
                            browse your computer
                          </span>
                        </p>
                      </div>
                    </div>
                    <span className="cb-well cb-muted rounded-full px-3 py-1 text-[11.5px] font-semibold">
                      PDF · DOCX · XLSX · PPTX · JPG · PNG
                    </span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="file-selected"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span
                        className="cb-thumb h-12 w-12 rounded-2xl"
                        style={
                          {
                            ["--h" as string]: String(hueFromString(file.name)),
                          } as CSSProperties
                        }
                      >
                        <FileUp size={20} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[14.5px] font-semibold">
                          {file.name}
                        </p>
                        <p className="cb-faint mt-0.5 text-xs">
                          {formatFileSize(file.size)} · Ready to upload
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          clearSelectedFile();
                        }}
                        disabled={uploading}
                        className="cb-btn h-9 px-3.5 text-[12.5px]"
                      >
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          submitUpload();
                        }}
                        disabled={uploading}
                        className="cb-btn cb-btn-ink h-9 px-4 text-[12.5px] disabled:opacity-65"
                      >
                        {uploading ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <UploadCloud size={15} />
                        )}
                        {uploading ? "Uploading..." : "Upload Document"}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Land>

          {/* Filter Chips, Global Search & View Switcher */}
          <motion.div
            className="flex flex-wrap items-center gap-2.5"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
          >
            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Filter by format"
            >
              {availableTypes.map((t) => {
                const on = activeFilter === t;
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setTypeFilter(t)}
                    className={`h-8 rounded-full px-[13px] text-[12.5px] font-semibold transition-colors cursor-pointer ${
                      on
                        ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                        : "cb-muted bg-[var(--cb-glass-2)] shadow-[inset_0_0_0_1px_var(--cb-line)] hover:text-[var(--cb-text)]"
                    }`}
                  >
                    {t === "ALL" ? "All formats" : t}
                  </button>
                );
              })}
            </div>

            <label className="relative ml-auto min-w-0 flex-[1_1_220px] sm:max-w-[320px]">
              <span className="sr-only">Search documents</span>
              {searchLoading ? (
                <Loader2
                  size={15}
                  className="cb-faint pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 animate-spin"
                />
              ) : (
                <Search
                  size={15}
                  className="cb-faint pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
                />
              )}
              <input
                type="text"
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => onSearch(e.target.value)}
                className="cb-input rounded-full pl-9 pr-9 text-[13.5px]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => onSearch("")}
                  aria-label="Clear search"
                  className="cb-muted absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)] cursor-pointer"
                >
                  <X size={13} />
                </button>
              )}
            </label>

            <div className="flex items-center gap-2.5">
              <span className="cb-faint hidden text-xs font-medium md:inline">
                {visibleDocs.length} of {documents.length}
              </span>
              <Segmented
                label="View mode"
                items={VIEW_MODES}
                value={viewMode}
                onChange={setViewMode}
              />
            </div>
          </motion.div>

          {/* Documents Grid / List */}
          {visibleDocs.length === 0 ? (
            <Land
              i={2}
              className="cb-pane px-6 py-16 text-center"
              label="Empty vault"
            >
              <div className="mx-auto grid max-w-sm justify-items-center gap-2">
                <span className="cb-well mb-1 grid h-14 w-14 place-items-center rounded-2xl cb-muted">
                  <FolderOpen size={24} />
                </span>
                <h3 className="text-[16px] font-semibold">
                  {searchTerm || activeFilter !== "ALL"
                    ? "No matching documents found"
                    : "Your document vault is empty"}
                </h3>
                <p className="cb-muted text-[13px]">
                  {searchTerm
                    ? `We couldn't find any files matching "${searchTerm}". Try another keyword.`
                    : activeFilter !== "ALL"
                      ? `No ${activeFilter} files in this view.`
                      : "Upload your first document above to start organizing and analyzing your library."}
                </p>
                {(searchTerm || activeFilter !== "ALL") && (
                  <button
                    type="button"
                    onClick={() => {
                      setTypeFilter("ALL");
                      if (searchTerm) onSearch("");
                    }}
                    className="cb-btn cb-btn-ink mt-2 h-9 px-4 text-[12.5px]"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </Land>
          ) : viewMode === "grid" ? (
            <motion.div
              layout
              className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {visibleDocs.map((doc, idx) => {
                  const isDownloading = downloadingId === doc._id;
                  const fmt = getFileTypeLabel(doc.fileType, doc.title);

                  return (
                    <motion.article
                      key={doc._id}
                      layout
                      initial={{ opacity: 0, y: 16, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95, y: -8 }}
                      transition={{
                        duration: 0.45,
                        ease: BACK,
                        delay: Math.min(idx, 8) * 0.03,
                      }}
                      whileHover={{
                        y: -3,
                        transition: { duration: 0.35, ease: BACK },
                      }}
                      className="cb-pane flex flex-col justify-between gap-4 p-5"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span
                          className="cb-thumb h-12 w-12 rounded-[14px]"
                          style={
                            {
                              ["--h" as string]: String(
                                hueFromString(doc.title)
                              ),
                            } as CSSProperties
                          }
                          aria-hidden="true"
                        >
                          <FileText size={20} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <Link href={`/documents/${doc._id}`} className="block">
                            <h2 className="truncate text-[15px] font-semibold transition-colors hover:text-[var(--cb-primary-ink)]">
                              {doc.title}
                            </h2>
                          </Link>
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            <span className="cb-well rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                              {fmt}
                            </span>
                            <StatusPill status={doc.status} />
                          </div>
                          <p className="cb-faint mt-2.5 flex items-center gap-1.5 text-xs">
                            <Calendar size={12} aria-hidden="true" />
                            <span>
                              {formatDate(doc.createdAt)} ·{" "}
                              {relTimeFromDate(doc.createdAt)}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 border-t border-dashed border-[var(--cb-line-2)] pt-3.5">
                        <Link
                          href={`/documents/${doc._id}`}
                          className="cb-btn cb-btn-ink h-8 flex-1 px-3 text-xs"
                        >
                          <Eye size={14} />
                          View
                        </Link>
                        <button
                          type="button"
                          onClick={() => onDownload(doc)}
                          disabled={isDownloading}
                          className="cb-btn h-8 flex-1 px-3 text-xs disabled:opacity-60"
                        >
                          {isDownloading ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <Download size={14} />
                          )}
                          {isDownloading ? "Saving" : "Download"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(doc)}
                          aria-label={`Delete ${doc.title}`}
                          className="cb-btn h-8 w-8 flex-none !p-0 text-[var(--cb-muted)] hover:text-[var(--cb-down)]"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          ) : (
            /* Corbel Table List View */
            <Land
              i={2}
              className="cb-pane overflow-hidden"
              label="Documents table"
            >
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-[13.5px]">
                  <thead>
                    <tr className="cb-muted bg-[var(--cb-surface-2)] text-left text-xs">
                      <th className="border-b border-[var(--cb-line)] py-2.5 pl-5 pr-3 font-semibold max-sm:pl-4">
                        Document
                      </th>
                      <th className="border-b border-[var(--cb-line)] px-3 py-2.5 font-semibold max-sm:hidden">
                        Format
                      </th>
                      <th className="border-b border-[var(--cb-line)] px-3 py-2.5 font-semibold max-md:hidden">
                        Uploaded
                      </th>
                      <th className="border-b border-[var(--cb-line)] px-3 py-2.5 font-semibold max-sm:hidden">
                        Status
                      </th>
                      <th className="border-b border-[var(--cb-line)] py-2.5 pl-3 pr-5 text-right font-semibold max-sm:pr-4">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleDocs.map((doc, idx) => {
                      const isDownloading = downloadingId === doc._id;
                      return (
                        <motion.tr
                          key={doc._id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.4,
                            ease: BACK,
                            delay: Math.min(idx, 10) * 0.03,
                          }}
                          className="cb-row border-b border-[var(--cb-line)] last:border-b-0"
                        >
                          <td className="py-2.5 pl-5 pr-3 max-sm:pl-4">
                            <Link
                              href={`/documents/${doc._id}`}
                              className="flex min-w-0 items-center gap-3"
                            >
                              <span
                                className="cb-thumb h-9 w-9 rounded-[11px]"
                                style={
                                  {
                                    ["--h" as string]: String(
                                      hueFromString(doc.title)
                                    ),
                                  } as CSSProperties
                                }
                              >
                                <FileText size={15} />
                              </span>
                              <span className="min-w-0">
                                <b className="block max-w-[260px] truncate font-semibold hover:underline sm:max-w-[340px]">
                                  {doc.title}
                                </b>
                                <small className="cb-faint block text-xs md:hidden">
                                  {formatDate(doc.createdAt)}
                                </small>
                              </span>
                            </Link>
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 max-sm:hidden">
                            <span className="cb-well rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                              {getFileTypeLabel(doc.fileType, doc.title)}
                            </span>
                          </td>
                          <td className="cb-muted whitespace-nowrap px-3 py-2.5 max-md:hidden">
                            {formatDate(doc.createdAt)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 max-sm:hidden">
                            <StatusPill status={doc.status} />
                          </td>
                          <td className="whitespace-nowrap py-2.5 pl-3 pr-5 text-right max-sm:pr-4">
                            <div className="inline-flex items-center gap-1.5">
                              <Link
                                href={`/documents/${doc._id}`}
                                className="cb-btn cb-btn-ink h-8 px-3 text-xs"
                              >
                                <Eye size={13} />
                                <span className="max-sm:hidden">View</span>
                              </Link>
                              <button
                                type="button"
                                onClick={() => onDownload(doc)}
                                disabled={isDownloading}
                                aria-label={`Download ${doc.title}`}
                                className="cb-btn h-8 w-8 !p-0 disabled:opacity-60"
                              >
                                {isDownloading ? (
                                  <Loader2 size={13} className="animate-spin" />
                                ) : (
                                  <Download size={13} />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(doc)}
                                aria-label={`Delete ${doc.title}`}
                                className="cb-btn h-8 w-8 !p-0 text-[var(--cb-muted)] hover:text-[var(--cb-down)]"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Land>
          )}
        </div>

        {/* Corbel Delete Confirmation Dialog */}
        <AnimatePresence>
          {deleteTarget && (
            <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => !deletingId && setDeleteTarget(null)}
                className="absolute inset-0 bg-[rgba(14,24,32,.32)] backdrop-blur-[6px] [.cb[data-theme=dark]_&]:bg-black/60"
              />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Delete document"
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 10 }}
                transition={{ duration: 0.35, ease: BACK }}
                className="cb-float relative z-10 w-full max-w-md rounded-[26px] p-6"
              >
                <span
                  className="mb-4 grid h-11 w-11 place-items-center rounded-2xl"
                  style={{
                    background: "var(--cb-down-soft)",
                    color: "var(--cb-down)",
                  }}
                >
                  <Trash2 size={19} />
                </span>
                <h3 className="text-[19px] font-bold tracking-[-0.02em]">
                  Delete document?
                </h3>
                <p className="cb-muted mt-1.5 text-[13.5px] leading-relaxed">
                  Are you sure you want to permanently remove{" "}
                  <b className="font-semibold text-[var(--cb-text)]">
                    {deleteTarget.title}
                  </b>
                  ? This action cannot be undone.
                </p>
                <div className="mt-6 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(null)}
                    disabled={Boolean(deletingId)}
                    className="cb-btn h-9 px-4 text-[13px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={confirmDelete}
                    disabled={Boolean(deletingId)}
                    className="cb-btn h-9 border-0 px-4 text-[13px] text-white disabled:opacity-60"
                    style={{ background: "var(--cb-down)", boxShadow: "none" }}
                  >
                    {deletingId && (
                      <Loader2 size={14} className="animate-spin" />
                    )}
                    {deletingId ? "Deleting..." : "Delete Document"}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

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