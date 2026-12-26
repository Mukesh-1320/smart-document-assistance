"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowDownWideNarrow,
  Bug,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  Inbox,
  Layers,
  Lightbulb,
  Loader2,
  LogOut,
  Menu,
  MessageCircle,
  MessageSquare,
  Moon,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Star,
  Sun,
  X,
  type LucideIcon,
} from "lucide-react";
import "@/components/dashboard/corbel.css";
import {
  BACK,
  EXPO,
  Land,
  RiseTitle,
  formatDate,
  type CorbelPalette,
  type CorbelTheme,
} from "@/components/dashboard/CorbelPrimitives";
import { useCorbelTheme } from "@/components/dashboard/useCorbelTheme";

export type FeedbackStatus = "open" | "reviewed" | "resolved";
type SortOption = "newest" | "lowest" | "highest";

export interface FeedbackItem {
  _id: string;
  category: string;
  message: string;
  rating: number;
  status: FeedbackStatus;
  createdAt?: string;
}

export interface AdminToast {
  id: number;
  type: "success" | "error";
  message: string;
}

interface CorbelAdminFeedbackProps {
  feedback: FeedbackItem[];
  loading: boolean;
  refreshing: boolean;
  loadError: string;
  updatingId: string | null;
  loggingOut: boolean;
  toast: AdminToast | null;
  onDismissToast: () => void;
  onRefresh: () => void;
  onStatusChange: (id: string, status: FeedbackStatus) => void;
  onLogout: () => void;
}

const PALETTES: { id: CorbelPalette; label: string; dot: string }[] = [
  { id: "pastel", label: "Pastel", dot: "#8ec3ea" },
  { id: "ocean", label: "Ocean", dot: "#173f5f" },
  { id: "sage", label: "Sage", dot: "#2f6b4f" },
  { id: "mono", label: "Mono", dot: "#121212" },
];

const STATUSES: {
  value: FeedbackStatus;
  label: string;
  hint: string;
  icon: LucideIcon;
  dotColor: string;
  pillBg: string;
  pillText: string;
}[] = [
  {
    value: "open",
    label: "Open",
    hint: "Needs review",
    icon: Inbox,
    dotColor: "var(--cb-c5)",
    pillBg: "color-mix(in srgb, var(--cb-c5) 18%, transparent)",
    pillText: "var(--cb-text)",
  },
  {
    value: "reviewed",
    label: "Reviewed",
    hint: "Logged / in progress",
    icon: Eye,
    dotColor: "var(--cb-primary)",
    pillBg: "var(--cb-primary-soft)",
    pillText: "var(--cb-primary-ink)",
  },
  {
    value: "resolved",
    label: "Resolved",
    hint: "Handled & closed",
    icon: CheckCircle2,
    dotColor: "var(--cb-up)",
    pillBg: "var(--cb-up-soft)",
    pillText: "var(--cb-up)",
  },
];

const CATEGORIES: Record<
  string,
  { label: string; icon: LucideIcon; bg: string; color: string; bar: string }
> = {
  bug: {
    label: "Bug report",
    icon: Bug,
    bg: "var(--cb-down-soft)",
    color: "var(--cb-down)",
    bar: "var(--cb-down)",
  },
  feature: {
    label: "Feature request",
    icon: Lightbulb,
    bg: "var(--cb-primary-soft)",
    color: "var(--cb-primary-ink)",
    bar: "var(--cb-primary)",
  },
  general: {
    label: "General",
    icon: MessageCircle,
    bg: "var(--cb-well)",
    color: "var(--cb-text)",
    bar: "var(--cb-up)",
  },
};

const FALLBACK_CATEGORY = {
  label: "Other",
  icon: MessageCircle,
  bg: "var(--cb-well)",
  color: "var(--cb-text)",
  bar: "var(--cb-primary)",
};

function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= rating;
        return (
          <Star
            key={n}
            size={size}
            aria-hidden="true"
            style={{
              color: filled ? "var(--cb-c5)" : "var(--cb-line-2)",
              fill: filled ? "var(--cb-c5)" : "transparent",
            }}
          />
        );
      })}
    </div>
  );
}

function AdminSkeleton({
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
      className="cb flex min-h-screen w-full"
    >
      <div className="hidden w-64 shrink-0 border-r border-(--cb-line) p-5 lg:block">
        <div className="animate-pulse space-y-4">
          <div className="cb-pane h-11 rounded-2xl" />
          <div className="cb-pane h-9 rounded-full" />
          <div className="cb-pane h-9 rounded-full" />
          <div className="cb-pane h-9 rounded-full" />
        </div>
      </div>
      <div className="flex-1 animate-pulse space-y-5 p-5 lg:p-7">
        <div className="cb-pane h-12 rounded-2xl" />
        <div className="grid grid-cols-12 gap-4">
          <div className="cb-pane col-span-12 h-44 rounded-[22px] xl:col-span-4" />
          <div className="cb-pane col-span-12 h-44 rounded-[22px] xl:col-span-4" />
          <div className="cb-pane col-span-12 h-44 rounded-[22px] xl:col-span-4" />
        </div>
        <div className="grid grid-cols-12 gap-4">
          <div className="cb-pane col-span-12 h-96 rounded-[22px] lg:col-span-7" />
          <div className="cb-pane col-span-12 h-96 rounded-[22px] lg:col-span-5" />
        </div>
      </div>
    </div>
  );
}

export default function CorbelAdminFeedback({
  feedback,
  loading,
  refreshing,
  loadError,
  updatingId,
  loggingOut,
  toast,
  onDismissToast,
  onRefresh,
  onStatusChange,
  onLogout,
}: CorbelAdminFeedbackProps) {
  const { theme, palette, setPalette, toggleTheme } = useCorbelTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | FeedbackStatus>(
    "all"
  );
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loggingOut) setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, loggingOut]);

  const stats = useMemo(() => {
    const total = feedback.length;
    const average = total
      ? feedback.reduce((sum, f) => sum + f.rating, 0) / total
      : 0;
    const countStatus = (s: FeedbackStatus) =>
      feedback.filter((f) => f.status === s).length;
    const open = countStatus("open");
    const reviewed = countStatus("reviewed");
    const resolved = countStatus("resolved");
    const resolutionRate = total ? Math.round((resolved / total) * 100) : 0;

    const ratings = [5, 4, 3, 2, 1].map((n) => ({
      n,
      count: feedback.filter((f) => Math.round(f.rating) === n).length,
    }));

    const categoryCounts = (["bug", "feature", "general"] as const).map(
      (key) => ({
        key,
        ...CATEGORIES[key],
        count: feedback.filter((f) => f.category === key).length,
      })
    );

    return {
      total,
      average,
      open,
      reviewed,
      resolved,
      resolutionRate,
      ratings,
      categoryCounts,
    };
  }, [feedback]);

  const categories = useMemo(
    () => [
      "all",
      ...Array.from(new Set(feedback.map((f) => f.category).filter(Boolean))),
    ],
    [feedback]
  );

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = feedback.filter((f) => {
      const statusMatch = statusFilter === "all" || f.status === statusFilter;
      const categoryMatch =
        categoryFilter === "all" || f.category === categoryFilter;
      const searchMatch =
        !q ||
        f.message?.toLowerCase().includes(q) ||
        f.category?.toLowerCase().includes(q);
      return statusMatch && categoryMatch && searchMatch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "lowest") return a.rating - b.rating;
      if (sortBy === "highest") return b.rating - a.rating;
      const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return tB - tA;
    });
  }, [feedback, statusFilter, categoryFilter, searchTerm, sortBy]);

  // Keep inspector synchronized with filtered results
  useEffect(() => {
    if (filtered.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !filtered.some((item) => item._id === selectedId)) {
      setSelectedId(filtered[0]._id);
    }
  }, [filtered, selectedId]);

  const selectedIndex = filtered.findIndex((item) => item._id === selectedId);
  const selectedItem =
    selectedIndex >= 0 ? filtered[selectedIndex] : filtered[0] ?? null;

  const hasActiveFilters =
    statusFilter !== "all" ||
    categoryFilter !== "all" ||
    searchTerm.trim() !== "";

  const resetFilters = () => {
    setStatusFilter("all");
    setCategoryFilter("all");
    setSearchTerm("");
  };

  const handleExportCsv = () => {
    const header = ["ID", "Date", "Category", "Rating", "Status", "Message"];
    const rows = filtered.map((f) => [
      f._id,
      f.createdAt ? new Date(f.createdAt).toISOString() : "",
      f.category,
      String(f.rating),
      f.status,
      `"${(f.message || "").replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `smartdocs-feedback-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopyMessage = async (item: FeedbackItem) => {
    try {
      await navigator.clipboard.writeText(item.message);
      setCopiedId(item._id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  if (loading) return <AdminSkeleton theme={theme} palette={palette} />;

  const inboxViews: {
    id: "all" | FeedbackStatus;
    label: string;
    count: number;
    icon: LucideIcon;
  }[] = [
    { id: "all", label: "All Feedback", count: stats.total, icon: MessageSquare },
    { id: "open", label: "Open Queue", count: stats.open, icon: Inbox },
    { id: "reviewed", label: "Reviewed", count: stats.reviewed, icon: Eye },
    {
      id: "resolved",
      label: "Resolved",
      count: stats.resolved,
      icon: CheckCircle2,
    },
  ];

  const renderSidebarContent = (isMobile = false) => (
    <aside
      data-theme={theme}
      data-palette={palette}
      className="cb relative flex h-full w-full flex-col justify-between border-r border-(--cb-line) px-4 py-6"
      style={{
        background: "color-mix(in srgb, var(--cb-surface) 86%, var(--cb-bg))",
      }}
    >
      <div className="space-y-6 overflow-y-auto pr-0.5">
        {/* Brand Header */}
        <Link
          href="/admin/feedback"
          onClick={() => isMobile && !loggingOut && setMobileOpen(false)}
          className="flex items-center gap-3 rounded-[14px] px-2 py-1"
        >
          <span className="grid h-10 w-10 flex-none place-items-center rounded-[13px] bg-(--cb-ocean) text-[#f3f7f8] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]">
            <Layers size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0 leading-[1.2]">
            <p className="truncate text-[17px] font-bold tracking-[-0.02em]">
              SmartDocs
            </p>
            <p className="cb-faint text-[11px] font-semibold uppercase tracking-[0.06em]">
              Admin Console
            </p>
          </div>
        </Link>

        {/* Inbox Views */}
        <div>
          <p className="cb-faint mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.06em]">
            Triage Views
          </p>
          <nav
            aria-label="Feedback triage views"
            className={`space-y-1 ${loggingOut ? "pointer-events-none opacity-60" : ""}`}
          >
            {inboxViews.map((view) => {
              const Icon = view.icon;
              const active = statusFilter === view.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => {
                    setStatusFilter(view.id);
                    if (isMobile) setMobileOpen(false);
                  }}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex w-full items-center justify-between rounded-full px-3.5 py-2.5 text-[13.5px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "text-[#f3f7f8]"
                      : "cb-muted hover:bg-(--cb-well) hover:text-(--cb-text)"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={
                        isMobile
                          ? "cb-admin-pill-mobile"
                          : "cb-admin-pill-desktop"
                      }
                      transition={{ duration: 0.4, ease: EXPO }}
                      className="absolute inset-0 rounded-full bg-(--cb-ocean) shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]"
                    />
                  )}

                  <span className="relative z-10 flex items-center gap-3">
                    <Icon
                      size={16}
                      aria-hidden="true"
                      className={
                        active
                          ? "text-[#f3f7f8]"
                          : "cb-faint group-hover:text-(--cb-text)"
                      }
                    />
                    <span>{view.label}</span>
                  </span>

                  <span
                    className={`relative z-10 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      active
                        ? "bg-white/15 text-[#f3f7f8]"
                        : "bg-(--cb-well) cb-faint"
                    }`}
                  >
                    {view.count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Category Filter Group */}
        <div>
          <p className="cb-faint mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.06em]">
            Categories
          </p>
          <div className="space-y-1">
            {categories.map((cat) => {
              const active = categoryFilter === cat;
              const meta = CATEGORIES[cat] || FALLBACK_CATEGORY;
              const Icon = cat === "all" ? Layers : meta.icon;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(cat);
                    if (isMobile) setMobileOpen(false);
                  }}
                  aria-pressed={active}
                  className={`flex w-full items-center gap-2.5 rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-(--cb-primary-soft) text-(--cb-primary-ink)"
                      : "cb-muted hover:bg-(--cb-well) hover:text-(--cb-text)"
                  }`}
                >
                  <Icon size={14} aria-hidden="true" />
                  <span className="truncate">
                    {cat === "all" ? "All categories" : meta.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Export */}
        <div className="px-1">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="cb-btn h-9 w-full justify-center text-xs disabled:opacity-45"
          >
            <Download size={14} aria-hidden="true" />
            Export CSV ({filtered.length})
          </button>
        </div>
      </div>

      {/* Bottom: Admin Badge + Logout with Loader */}
      <div className="space-y-2 border-t border-(--cb-line) pt-4">
        <div className="flex items-center gap-3 rounded-[16px] bg-(--cb-well) px-3 py-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-(--cb-primary-soft) text-(--cb-primary-ink)">
            <ShieldCheck size={17} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] font-semibold">
              Admin Workspace
            </p>
            <p className="cb-faint truncate text-xs">Feedback Triage</p>
          </div>
        </div>

        <motion.button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          aria-busy={loggingOut}
          whileHover={loggingOut ? undefined : { x: 2 }}
          whileTap={loggingOut ? undefined : { scale: 0.98 }}
          className={`flex w-full items-center gap-3 rounded-full px-3.5 py-2.5 text-[13.5px] font-semibold transition-colors ${
            loggingOut
              ? "cursor-wait bg-(--cb-down-soft) text-(--cb-down)"
              : "cb-muted cursor-pointer hover:bg-(--cb-down-soft) hover:text-(--cb-down)"
          }`}
        >
          {loggingOut ? (
            <Loader2
              size={16}
              className="shrink-0 animate-spin"
              aria-hidden="true"
            />
          ) : (
            <LogOut size={16} className="shrink-0" aria-hidden="true" />
          )}
          <span>{loggingOut ? "Logging out..." : "Log out"}</span>
        </motion.button>
      </div>
    </aside>
  );

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-theme={theme}
        data-palette={palette}
        className="cb relative isolate flex min-h-screen w-full flex-col overflow-x-clip lg:flex-row"
      >
        {/* Ambient Mesh Backdrop */}
        <div
          className="cb-mesh pointer-events-none fixed inset-0 -z-10 overflow-hidden"
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
        </div>

        {/* Mobile Sticky Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-(--cb-line) bg-(--cb-glass-2) px-4 py-3 backdrop-blur-xl lg:hidden">
          <div className="inline-flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-[11px] bg-(--cb-ocean) text-[#f3f7f8]">
              <Layers size={16} aria-hidden="true" />
            </span>
            <div>
              <p className="text-[15.5px] font-bold leading-tight tracking-[-0.02em]">
                SmartDocs
              </p>
              <p className="cb-faint text-[10.5px] font-semibold uppercase tracking-[0.06em]">
                Admin Console
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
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
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              aria-expanded={mobileOpen}
              className="cb-btn h-9 w-9 !p-0"
            >
              <Menu size={17} />
            </button>
          </div>
        </header>

        {/* Mobile Floating Corbel Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                onClick={() => !loggingOut && setMobileOpen(false)}
                className="fixed inset-0 z-40 bg-[rgba(14,24,32,.32)] backdrop-blur-[6px] [.cb[data-theme=dark]_&]:bg-black/60 lg:hidden"
              />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Admin navigation menu"
                initial={{ x: "-105%" }}
                animate={{ x: 0 }}
                exit={{ x: "-105%" }}
                transition={{ duration: 0.42, ease: EXPO }}
                className="cb-float fixed bottom-2.5 left-2.5 top-2.5 z-50 w-[min(292px,calc(100vw-20px))] overflow-hidden rounded-[26px] lg:hidden"
              >
                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={() => !loggingOut && setMobileOpen(false)}
                  aria-label="Close menu"
                  className="cb-muted absolute right-3.5 top-5 z-20 grid h-8 w-8 place-items-center rounded-full hover:bg-(--cb-well) hover:text-(--cb-text) disabled:opacity-40 cursor-pointer"
                >
                  <X size={17} />
                </button>
                {renderSidebarContent(true)}
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Desktop Sticky Sidebar Rail */}
        <div className="sticky top-0 z-20 hidden h-screen w-64 shrink-0 lg:block">
          {renderSidebarContent(false)}
        </div>

        {/* Main Workspace Canvas */}
        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <div className="mx-auto flex w-full max-w-[78rem] flex-col gap-5">
            {/* Top Workspace Header + Controls */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1">
                <RiseTitle text="Feedback Command Center" />
                <p className="cb-muted text-[14px]">
                  Monitor user sentiment, prioritize bugs, and resolve incoming
                  requests from one workspace.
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
                  onClick={onRefresh}
                  disabled={refreshing}
                  aria-label="Refresh feedback"
                  title="Refresh feedback"
                  className="cb-btn h-9 px-3.5 text-xs"
                >
                  <RefreshCw
                    size={14}
                    className={refreshing ? "animate-spin" : ""}
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">Refresh</span>
                </button>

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
                  {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                </button>
              </div>
            </div>

            {/* Executive 3-Card Bento Analytics Row */}
            <section
              aria-label="Feedback analytics"
              className="grid grid-cols-12 gap-4"
            >
              {/* 1. Hero Sentiment & Resolution Tile (.cb-ocean) */}
              <Land
                i={0}
                label="Satisfaction overview"
                className="cb-ocean relative col-span-12 flex flex-col justify-between gap-4 overflow-hidden p-5 sm:p-6 xl:col-span-4"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-25"
                  style={{
                    background:
                      "radial-gradient(circle, var(--cb-oc-1) 0%, transparent 70%)",
                  }}
                />
                <div className="relative flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.07em] opacity-75">
                      Satisfaction Score
                    </p>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-[42px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
                        {stats.average.toFixed(1)}
                      </span>
                      <span className="text-sm font-medium opacity-70">
                        / 5.0
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <Stars rating={Math.round(stats.average)} size={15} />
                    <p className="mt-1 text-xs opacity-75 tabular-nums">
                      {stats.total} total reviews
                    </p>
                  </div>
                </div>

                {/* Resolution Rate Bar */}
                <div className="relative space-y-1.5 border-t border-white/15 pt-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="opacity-80">Resolution progress</span>
                    <span className="tabular-nums">
                      {stats.resolutionRate}% ({stats.resolved}/{stats.total})
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: stats.resolutionRate / 100 }}
                      transition={{ duration: 0.75, ease: EXPO }}
                      className="h-full origin-left rounded-full bg-white"
                    />
                  </div>
                </div>
              </Land>

              {/* 2. Star Rating Histogram */}
              <Land
                i={1}
                label="Rating distribution"
                className="cb-pane col-span-12 flex flex-col justify-between gap-3 p-5 md:col-span-6 xl:col-span-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-[14px] font-semibold">
                    Rating breakdown
                  </h2>
                  <span className="cb-faint text-xs font-semibold">
                    5-star scale
                  </span>
                </div>

                <div className="space-y-2">
                  {stats.ratings.map(({ n, count }) => {
                    const pct = stats.total ? (count / stats.total) * 100 : 0;
                    return (
                      <div
                        key={n}
                        className="flex items-center gap-2.5 text-xs"
                      >
                        <span className="flex w-8 shrink-0 items-center gap-1 font-semibold tabular-nums">
                          {n}
                          <Star
                            size={12}
                            aria-hidden="true"
                            style={{
                              color: "var(--cb-c5)",
                              fill: "var(--cb-c5)",
                            }}
                          />
                        </span>
                        <div className="cb-well h-2 flex-1 overflow-hidden rounded-full">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: pct / 100 }}
                            transition={{ duration: 0.7, ease: EXPO }}
                            className="h-full origin-left rounded-full"
                            style={{ background: "var(--cb-c5)" }}
                          />
                        </div>
                        <span className="cb-faint w-6 shrink-0 text-right font-semibold tabular-nums">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </Land>

              {/* 3. Queue Health + Category Mix */}
              <Land
                i={2}
                label="Queue health and categories"
                className="cb-pane col-span-12 flex flex-col justify-between gap-4 p-5 md:col-span-6 xl:col-span-4"
              >
                <div className="grid grid-cols-3 gap-2">
                  <div className="cb-tile cb-lemon rounded-[14px] p-2.5 text-center">
                    <p className="text-[22px] font-semibold leading-none tabular-nums">
                      {stats.open}
                    </p>
                    <p className="cb-muted mt-1 text-[11px] font-semibold">
                      Open
                    </p>
                  </div>
                  <div className="cb-tile cb-sky rounded-[14px] p-2.5 text-center">
                    <p className="text-[22px] font-semibold leading-none tabular-nums">
                      {stats.reviewed}
                    </p>
                    <p className="cb-muted mt-1 text-[11px] font-semibold">
                      Reviewed
                    </p>
                  </div>
                  <div className="cb-tile cb-mint rounded-[14px] p-2.5 text-center">
                    <p className="text-[22px] font-semibold leading-none tabular-nums">
                      {stats.resolved}
                    </p>
                    <p className="cb-muted mt-1 text-[11px] font-semibold">
                      Resolved
                    </p>
                  </div>
                </div>

                {/* Category Distribution */}
                <div className="space-y-2 border-t border-(--cb-line) pt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">Category mix</span>
                    <span className="cb-faint font-medium">
                      Bug · Feature · General
                    </span>
                  </div>
                  <div className="cb-well flex h-2.5 overflow-hidden rounded-full">
                    {stats.categoryCounts.map((c) => {
                      const pct = stats.total ? (c.count / stats.total) * 100 : 0;
                      if (pct === 0) return null;
                      return (
                        <div
                          key={c.key}
                          title={`${c.label}: ${c.count}`}
                          style={{ width: `${pct}%`, background: c.bar }}
                          className="h-full"
                        />
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] font-semibold">
                    {stats.categoryCounts.map((c) => (
                      <span
                        key={c.key}
                        className="cb-muted inline-flex items-center gap-1.5 tabular-nums"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ background: c.bar }}
                        />
                        {c.label.split(" ")[0]}: {c.count}
                      </span>
                    ))}
                  </div>
                </div>
              </Land>
            </section>

            {/* Search, Sort & Quick Filter Bar */}
            <div className="cb-pane flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:px-4">
              <div className="relative flex-1">
                <Search
                  size={15}
                  aria-hidden="true"
                  className="cb-faint pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search messages or categories..."
                  className="cb-input rounded-full pl-10 pr-9 text-[13.5px]"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    aria-label="Clear search"
                    className="cb-faint absolute right-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full hover:bg-(--cb-well) hover:text-(--cb-text) cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-(--cb-well) p-1">
                  <ArrowDownWideNarrow
                    size={13}
                    className="cb-faint ml-2"
                    aria-hidden="true"
                  />
                  {(
                    [
                      { id: "newest", label: "Newest" },
                      { id: "lowest", label: "Lowest ★" },
                      { id: "highest", label: "Highest ★" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSortBy(opt.id)}
                      aria-pressed={sortBy === opt.id}
                      className={`h-7 rounded-full px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                        sortBy === opt.id
                          ? "bg-(--cb-surface) text-(--cb-text) shadow-xs"
                          : "cb-faint hover:text-(--cb-text)"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="cb-btn h-8 px-3 text-xs"
                  >
                    <RotateCcw size={12} aria-hidden="true" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Split Master-Detail Triage Workspace */}
            {loadError && feedback.length === 0 ? (
              <div
                role="alert"
                className="cb-pane flex flex-col items-center gap-3 p-10 text-center"
              >
                <span
                  className="grid h-12 w-12 place-items-center rounded-2xl"
                  style={{
                    background: "var(--cb-down-soft)",
                    color: "var(--cb-down)",
                  }}
                >
                  <AlertCircle size={22} />
                </span>
                <h2 className="text-[17px] font-semibold">
                  Unable to load feedback
                </h2>
                <p className="cb-muted max-w-md text-[13.5px]">{loadError}</p>
                <button
                  type="button"
                  onClick={onRefresh}
                  className="cb-btn cb-btn-ink mt-1 h-9 px-4 text-xs"
                >
                  <RotateCcw size={13} />
                  Try again
                </button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="cb-pane flex flex-col items-center px-6 py-16 text-center">
                <span className="cb-well mb-3 grid h-12 w-12 place-items-center rounded-2xl text-(--cb-primary)">
                  <MessageSquare size={20} />
                </span>
                <h2 className="text-[16px] font-semibold">
                  No feedback matches this view
                </h2>
                <p className="cb-muted mt-1 max-w-sm text-[13.5px]">
                  {hasActiveFilters
                    ? "Try clearing your search or switching to All Feedback in the sidebar."
                    : "Incoming user feedback will appear here automatically."}
                </p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="cb-btn mt-4 h-9 px-4 text-xs"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            ) : (
              <section
                aria-label="Feedback inbox and detail inspector"
                className="grid grid-cols-12 items-start gap-4"
              >
                {/* Left Column: Scannable Inbox Feed (7 cols) */}
                <div className="col-span-12 space-y-2.5 lg:col-span-7">
                  <div className="flex items-center justify-between px-1">
                    <p className="cb-faint text-xs font-semibold uppercase tracking-[0.06em]">
                      Inbox Queue
                    </p>
                    <span className="cb-faint text-xs font-semibold tabular-nums">
                      Showing {filtered.length} of {feedback.length}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <AnimatePresence mode="popLayout">
                      {filtered.map((f) => {
                        const category =
                          CATEGORIES[f.category] || FALLBACK_CATEGORY;
                        const CategoryIcon = category.icon;
                        const statusMeta =
                          STATUSES.find((s) => s.value === f.status) ||
                          STATUSES[0];
                        const isSelected = selectedItem?._id === f._id;
                        const isUpdating = updatingId === f._id;

                        return (
                          <motion.article
                            key={f._id}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.97 }}
                            transition={{ duration: 0.28, ease: BACK }}
                            onClick={() => setSelectedId(f._id)}
                            className={`cb-pane cursor-pointer rounded-[20px] p-4 transition-all ${
                              isSelected
                                ? "ring-2 ring-(--cb-primary) shadow-md"
                                : "hover:bg-(--cb-surface)"
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold"
                                  style={{
                                    background: category.bg,
                                    color: category.color,
                                  }}
                                >
                                  <CategoryIcon size={12} aria-hidden="true" />
                                  {category.label}
                                </span>

                                <span
                                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold"
                                  style={{
                                    background: statusMeta.pillBg,
                                    color: statusMeta.pillText,
                                  }}
                                >
                                  {isUpdating ? (
                                    <Loader2
                                      size={11}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <span
                                      className="h-1.5 w-1.5 rounded-full"
                                      style={{
                                        background: statusMeta.dotColor,
                                      }}
                                    />
                                  )}
                                  {statusMeta.label}
                                </span>
                              </div>

                              <Stars rating={f.rating} size={13} />
                            </div>

                            <p className="mt-2.5 line-clamp-3 text-[13.5px] leading-relaxed lg:line-clamp-2">
                              {f.message}
                            </p>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                              <span className="cb-faint text-[11.5px] font-medium">
                                {f.createdAt ? formatDate(f.createdAt) : "Recent"}
                              </span>

                              {/* Mobile inline triage controls (Desktop uses right inspector) */}
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 rounded-full bg-(--cb-well) p-1 lg:hidden"
                              >
                                {STATUSES.map(({ value, label, icon: Icon }) => {
                                  const active = f.status === value;
                                  return (
                                    <button
                                      key={value}
                                      type="button"
                                      disabled={isUpdating}
                                      onClick={() =>
                                        !active && onStatusChange(f._id, value)
                                      }
                                      aria-pressed={active}
                                      aria-label={`Mark as ${label}`}
                                      className={`inline-flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                                        active
                                          ? "bg-(--cb-surface) text-(--cb-text) shadow-xs"
                                          : "cb-faint"
                                      }`}
                                    >
                                      <Icon size={12} aria-hidden="true" />
                                      <span>{label}</span>
                                    </button>
                                  );
                                })}
                              </div>

                              <span className="cb-faint hidden items-center gap-1 text-[11.5px] font-semibold lg:inline-flex">
                                {isSelected ? "Inspecting" : "Inspect"}
                                <ChevronRight size={13} />
                              </span>
                            </div>
                          </motion.article>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Right Column: Sticky Desktop Triage Inspector (5 cols) */}
                {selectedItem && (
                  <aside
                    aria-label="Selected feedback details"
                    className="sticky top-6 hidden lg:col-span-5 lg:block"
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={selectedItem._id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.24, ease: BACK }}
                        className="cb-pane overflow-hidden rounded-[24px]"
                      >
                        {/* Inspector Top Bar with Prev/Next Triage Stepping */}
                        <div className="flex items-center justify-between border-b border-(--cb-line) bg-(--cb-surface-2) px-5 py-3.5">
                          <span className="cb-faint text-xs font-semibold uppercase tracking-[0.06em]">
                            Item {selectedIndex + 1} of {filtered.length}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={selectedIndex <= 0}
                              onClick={() =>
                                setSelectedId(filtered[selectedIndex - 1]._id)
                              }
                              aria-label="Previous feedback"
                              className="cb-btn h-7 w-7 !p-0 disabled:opacity-35"
                            >
                              <ChevronLeft size={14} />
                            </button>
                            <button
                              type="button"
                              disabled={selectedIndex >= filtered.length - 1}
                              onClick={() =>
                                setSelectedId(filtered[selectedIndex + 1]._id)
                              }
                              aria-label="Next feedback"
                              className="cb-btn h-7 w-7 !p-0 disabled:opacity-35"
                            >
                              <ChevronRight size={14} />
                            </button>
                          </div>
                        </div>

                        {/* Inspector Body */}
                        <div className="space-y-5 p-5">
                          {(() => {
                            const cat =
                              CATEGORIES[selectedItem.category] ||
                              FALLBACK_CATEGORY;
                            const CatIcon = cat.icon;
                            const isUpdating = updatingId === selectedItem._id;

                            return (
                              <>
                                <div className="flex items-start justify-between gap-3">
                                  <span
                                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                                    style={{
                                      background: cat.bg,
                                      color: cat.color,
                                    }}
                                  >
                                    <CatIcon size={13} aria-hidden="true" />
                                    {cat.label}
                                  </span>

                                  <div className="text-right">
                                    <Stars
                                      rating={selectedItem.rating}
                                      size={16}
                                    />
                                    <p className="cb-faint mt-1 text-xs font-semibold tabular-nums">
                                      {selectedItem.rating} / 5 rating
                                    </p>
                                  </div>
                                </div>

                                <div className="rounded-[18px] bg-(--cb-surface-2) p-4 shadow-[inset_0_0_0_1px_var(--cb-line)]">
                                  <p className="whitespace-pre-wrap text-[14.5px] leading-relaxed">
                                    {selectedItem.message}
                                  </p>
                                </div>

                                <div className="flex items-center justify-between text-xs cb-faint">
                                  <span>
                                    Submitted{" "}
                                    {selectedItem.createdAt
                                      ? formatDate(selectedItem.createdAt)
                                      : "recently"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyMessage(selectedItem)
                                    }
                                    className="cb-btn h-7 px-2.5 text-[11.5px]"
                                  >
                                    {copiedId === selectedItem._id ? (
                                      <>
                                        <Check
                                          size={12}
                                          className="text-(--cb-up)"
                                        />
                                        Copied
                                      </>
                                    ) : (
                                      <>
                                        <Copy size={12} />
                                        Copy text
                                      </>
                                    )}
                                  </button>
                                </div>

                                {/* 3-Step Triage Action Cards */}
                                <div className="space-y-2 border-t border-(--cb-line) pt-4">
                                  <div className="flex items-center justify-between">
                                    <p className="text-xs font-semibold uppercase tracking-[0.06em] cb-faint">
                                      Triage Status
                                    </p>
                                    {isUpdating && (
                                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--cb-primary-ink)">
                                        <Loader2
                                          size={12}
                                          className="animate-spin"
                                        />
                                        Saving...
                                      </span>
                                    )}
                                  </div>

                                  <div className="grid grid-cols-3 gap-2">
                                    {STATUSES.map(
                                      ({ value, label, hint, icon: Icon }) => {
                                        const active =
                                          selectedItem.status === value;
                                        return (
                                          <button
                                            key={value}
                                            type="button"
                                            disabled={isUpdating}
                                            onClick={() =>
                                              !active &&
                                              onStatusChange(
                                                selectedItem._id,
                                                value
                                              )
                                            }
                                            aria-pressed={active}
                                            className={`flex flex-col items-start gap-1 rounded-[16px] p-3 text-left transition-all cursor-pointer disabled:cursor-wait ${
                                              active
                                                ? "bg-(--cb-pill) text-(--cb-on-pill) shadow-sm"
                                                : "bg-(--cb-surface-2) shadow-[inset_0_0_0_1px_var(--cb-line)] hover:bg-(--cb-well)"
                                            }`}
                                          >
                                            <Icon
                                              size={15}
                                              aria-hidden="true"
                                            />
                                            <span className="mt-1 text-xs font-semibold">
                                              {label}
                                            </span>
                                            <span
                                              className={`text-[10.5px] leading-tight ${
                                                active
                                                  ? "opacity-75"
                                                  : "cb-faint"
                                              }`}
                                            >
                                              {hint}
                                            </span>
                                          </button>
                                        );
                                      }
                                    )}
                                  </div>
                                </div>
                              </>
                            );
                          })()}
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </aside>
                )}
              </section>
            )}
          </div>
        </main>

        {/* Floating Pill Toast */}
        <div
          className="pointer-events-none fixed inset-x-3 bottom-6 z-50 grid justify-items-center"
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
                transition={{ duration: 0.35, ease: BACK }}
                style={{ boxShadow: "var(--cb-shadow-pop)" }}
                className="pointer-events-auto flex max-w-[min(420px,calc(100vw-24px))] items-center gap-2.5 rounded-full bg-(--cb-pill) py-2 pl-2 pr-3 text-[13px] font-semibold text-(--cb-on-pill)"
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