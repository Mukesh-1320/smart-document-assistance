"use client";

import Link from "next/link";
import { useCallback, useMemo, useState, type CSSProperties } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Check,
  Clock,
  Download,
  FileText,
  FolderOpen,
  Layers,
  Moon,
  PieChart,
  Search,
  Sun,
} from "lucide-react";
import DocumentsChart from "@/components/dashboard/DocumentsChart";
import FileTypeChart from "@/components/dashboard/FileTypeChart";
import { useCorbelTheme } from "@/components/dashboard/useCorbelTheme";
import {
  ActivityGauge,
  BACK,
  Count,
  DashboardSkeleton,
  DocumentSheet,
  Equaliser,
  InfoDot,
  KpiTile,
  Land,
  MiniBars,
  MiniRing,
  RiseTitle,
  Segmented,
  Spark,
  formatDate,
  hueFromString,
  normalizeFileType,
  num,
  relTimeFromDate,
  type CorbelPalette,
  type CorbelTheme,
  type DocumentItem,
  type TimeScope,
  type User,
} from "./CorbelPrimitives";

interface CorbelDashboardProps {
  user: User | null;
  documents: DocumentItem[];
  loading: boolean;
  defaultPalette?: CorbelPalette;
  defaultTheme?: CorbelTheme;
}

const SCOPES: { id: TimeScope; label: string }[] = [
  { id: "all", label: "All time" },
  { id: "month", label: "30 days" },
  { id: "week", label: "7 days" },
];

const PALETTES: { id: CorbelPalette; label: string; dot: string }[] = [
  { id: "pastel", label: "Pastel", dot: "#8ec3ea" },
  { id: "ocean", label: "Ocean", dot: "#173f5f" },
  { id: "sage", label: "Sage", dot: "#2f6b4f" },
  { id: "mono", label: "Mono", dot: "#121212" },
];

function getCleanFormat(fileType?: string, title = "") {
  const type = (fileType || "").toLowerCase();
  const ext = title.split(".").pop()?.toLowerCase() || "";
  if (type.includes("pdf") || ext === "pdf") return "PDF";
  if (type.includes("wordprocessingml") || ext === "docx") return "DOCX";
  if (type.includes("spreadsheet") || ext === "xlsx") return "XLSX";
  if (type.includes("presentation") || ext === "pptx") return "PPTX";
  if (type.startsWith("image/") || ["jpg", "jpeg", "png"].includes(ext))
    return "IMAGE";
  return normalizeFileType(fileType);
}

export default function CorbelDashboard({
  user,
  documents,
  loading,
}: CorbelDashboardProps) {
  const { theme, palette, setPalette, toggleTheme } = useCorbelTheme();
  const [scope, setScope] = useState<TimeScope>("all");
  const [query, setQuery] = useState("");
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);
  const [exported, setExported] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, text }]);
    window.setTimeout(
      () => setToasts((t) => t.filter((x) => x.id !== id)),
      2600
    );
  }, []);

  const sortedDocs = useMemo(
    () =>
      [...documents].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [documents]
  );

  const scopedDocs = useMemo(() => {
    if (scope === "all") return sortedDocs;
    const cutoff = Date.now() - (scope === "week" ? 7 : 30) * 86400000;
    return sortedDocs.filter((d) => new Date(d.createdAt).getTime() >= cutoff);
  }, [sortedDocs, scope]);

  const filteredRecent = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedDocs
      .filter(
        (d) =>
          !q ||
          d.title.toLowerCase().includes(q) ||
          getCleanFormat(d.fileType, d.title).toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [scopedDocs, query]);

  const metrics = useMemo(() => {
    const now = Date.now();
    const monthAgo = now - 30 * 86400000;
    const twoMonthsAgo = now - 60 * 86400000;

    const recentMonthCount = sortedDocs.filter(
      (d) => new Date(d.createdAt).getTime() >= monthAgo
    ).length;
    const prevMonthCount = sortedDocs.filter((d) => {
      const t = new Date(d.createdAt).getTime();
      return t >= twoMonthsAgo && t < monthAgo;
    }).length;
    const olderCount = Math.max(
      0,
      sortedDocs.length - recentMonthCount - prevMonthCount
    );

    const sparkBuckets = Array.from({ length: 8 }, (_, idx) => {
      const start = now - (8 - idx) * 7 * 86400000;
      const end = now - (7 - idx) * 7 * 86400000;
      return sortedDocs.filter((d) => {
        const t = new Date(d.createdAt).getTime();
        return t >= start && t < end;
      }).length;
    });

    const eqBuckets = Array.from({ length: 10 }, (_, idx) => {
      const start = now - (10 - idx) * 86400000;
      const end = now - (9 - idx) * 86400000;
      return sortedDocs.filter((d) => {
        const t = new Date(d.createdAt).getTime();
        return t >= start && t < end;
      }).length;
    });

    const typeCounts = new Map<string, number>();
    scopedDocs.forEach((d) => {
      const key = getCleanFormat(d.fileType, d.title);
      typeCounts.set(key, (typeCounts.get(key) ?? 0) + 1);
    });
    const topTypeEntry = [...typeCounts.entries()].sort(
      (a, b) => b[1] - a[1]
    )[0];

    const latestTs = scopedDocs[0]
      ? new Date(scopedDocs[0].createdAt).getTime()
      : 0;
    const volumeScore = Math.min(45, scopedDocs.length * 4.5);
    const freshnessScore =
      latestTs && now - latestTs < 7 * 86400000
        ? 35
        : latestTs && now - latestTs < 30 * 86400000
          ? 22
          : scopedDocs.length > 0
            ? 10
            : 0;
    const varietyScore = Math.min(20, typeCounts.size * 7);

    return {
      recentMonthCount,
      barBuckets: [olderCount, prevMonthCount, recentMonthCount],
      sparkBuckets,
      eqBuckets,
      formatCount: typeCounts.size,
      topTypeLabel: topTypeEntry?.[0] ?? "NONE",
      topTypeShare:
        scopedDocs.length > 0 && topTypeEntry
          ? topTypeEntry[1] / scopedDocs.length
          : 0,
      score: Math.round(volumeScore + freshnessScore + varietyScore),
      scoreDelta: recentMonthCount > 0 ? Math.min(12, recentMonthCount) : 0,
    };
  }, [sortedDocs, scopedDocs]);

  const handleExportCsv = () => {
    const rows: (string | number)[][] = [
      ["Title", "Format", "Uploaded Date", "ID"],
      ...scopedDocs.map((d) => [
        d.title,
        getCleanFormat(d.fileType, d.title),
        formatDate(d.createdAt),
        d._id,
      ]),
    ];
    const csv = rows
      .map((r) =>
        r
          .map((c) =>
            /[",\n]/.test(String(c))
              ? `"${String(c).replace(/"/g, '""')}"`
              : String(c)
          )
          .join(",")
      )
      .join("\n");
    try {
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `smartdocs-${scope}.csv`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      // Fallback if downloads are blocked
    }
    setExported(true);
    window.setTimeout(() => setExported(false), 1600);
    toast(`Exported ${scopedDocs.length} documents to smartdocs-${scope}.csv`);
  };

  if (loading) return <DashboardSkeleton />;

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const latestDoc = scopedDocs[0] ?? sortedDocs[0] ?? null;
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  const gaugeNote: [string, string] =
    scopedDocs.length === 0
      ? [
          "Ready for your first upload",
          "Add PDFs or docs to populate upload trends, format splits, and search.",
        ]
      : metrics.score >= 75
        ? [
            "Workspace is active",
            `Latest upload was ${relTimeFromDate(latestDoc?.createdAt)}. Your library is synced and searchable.`,
          ]
        : [
            "Library is building up",
            "Upload recent files to sharpen your monthly analytics and format insights.",
          ];

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-theme={theme}
        data-palette={palette}
        className="cb relative isolate min-h-screen w-full min-w-0 overflow-x-clip px-4 py-5 sm:px-6 lg:px-8 lg:py-7"
      >
        <div
          className="cb-mesh pointer-events-none absolute inset-0 -z-10 overflow-hidden"
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
        </div>

        <div className="mx-auto flex w-full max-w-[100rem] flex-col gap-5">
          {/* Header */}
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <RiseTitle text={`Welcome back, ${firstName}`} />
              <p className="cb-muted text-[13.5px]">
                Track uploads, explore file breakdowns, and jump into your
                recent documents.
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
                <span>{num(documents.length)}</span>
                <span className="font-medium max-sm:hidden">synced</span>
              </div>
            </div>
          </header>

          {/* Controls */}
          <motion.div
            className="flex flex-wrap items-center justify-between gap-3"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
          >
            <div className="max-sm:w-full max-sm:[&>div]:w-full">
              <Segmented
                label="Time range"
                items={SCOPES}
                value={scope}
                onChange={setScope}
              />
            </div>

            <p className="cb-faint flex items-center gap-1.5 text-[12.5px] max-md:hidden">
              <Clock size={15} aria-hidden="true" />
              {todayFormatted}
            </p>

            <div className="flex items-center gap-2 max-sm:w-full">
              <button
                type="button"
                onClick={handleExportCsv}
                className="cb-btn max-sm:flex-1"
              >
                <motion.span
                  key={String(exported)}
                  initial={{ scale: 0.72 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.5, ease: BACK }}
                  className="inline-flex"
                >
                  {exported ? <Check size={16} /> : <Download size={16} />}
                </motion.span>
                Export CSV
              </button>
              <Link
                href="/documents"
                className="cb-btn cb-btn-ink max-sm:flex-1"
              >
                <Layers size={16} />
                Explore Documents
              </Link>
            </div>
          </motion.div>

          {/* KPI Tiles */}
          <section
            aria-label="Key figures"
            className="grid grid-cols-2 gap-4 max-sm:gap-2.5 xl:grid-cols-4"
          >
            <KpiTile
              i={0}
              tone="sky"
              label="Total Documents"
              tip="Total documents available in the selected time window."
              valueNode={<Count value={scopedDocs.length} delay={0.25} />}
              badgeText={scope === "all" ? "Full library" : `In ${scope}`}
              footerLabel="Browse library"
              footerHref="/documents"
            >
              <MiniBars values={metrics.barBuckets} delay={0.35} />
            </KpiTile>

            <KpiTile
              i={1}
              tone="mint"
              label="Recent Uploads"
              tip="Documents added to your workspace in the last 30 days."
              valueNode={<Count value={metrics.recentMonthCount} delay={0.3} />}
              badgeText="Last 30 days"
              footerLabel="Upload document"
              footerHref="/documents"
            >
              <Spark values={metrics.sparkBuckets} delay={0.35} />
            </KpiTile>

            <KpiTile
              i={2}
              tone="lemon"
              label="File Formats"
              tip="Distinct file formats detected across your documents."
              valueNode={<Count value={metrics.formatCount} delay={0.35} />}
              badgeText={`Top: ${metrics.topTypeLabel}`}
              footerLabel="View breakdown"
              onFooterClick={() =>
                document
                  .getElementById("cb-formats-card")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              <MiniRing share={metrics.topTypeShare} delay={0.35} />
            </KpiTile>

            <KpiTile
              i={3}
              tone="coral"
              label="Last Activity"
              tip="Timestamp of your most recently uploaded document."
              valueNode={
                <span className="text-[21px] sm:text-[23px]">
                  {formatDate(latestDoc?.createdAt)}
                </span>
              }
              badgeText={relTimeFromDate(latestDoc?.createdAt)}
              deltaPositive={!!latestDoc}
              footerLabel={latestDoc ? "Inspect latest" : "Upload first file"}
              footerHref={latestDoc ? undefined : "/documents"}
              onFooterClick={
                latestDoc ? () => setSelectedDoc(latestDoc) : undefined
              }
            >
              <Equaliser values={metrics.eqBuckets} delay={0.35} />
            </KpiTile>
          </section>

          {/* Row 2: Activity Gauge + Document Analytics */}
          <div className="grid grid-cols-12 gap-4">
            <Land
              i={1}
              className="cb-ocean col-span-12 flex flex-col p-5 max-sm:p-4 xl:col-span-4"
              label="Workspace Activity"
            >
              <header className="mb-3 flex min-h-8 items-center">
                <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
                  Workspace activity{" "}
                  <InfoDot text="Score out of 100 based on library volume, freshness, and file variety." />
                </h2>
              </header>

              <ActivityGauge
                score={metrics.score}
                delta={metrics.scoreDelta}
              />

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={gaugeNote[0]}
                  className="mt-4 grid gap-1"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.45, ease: BACK }}
                >
                  <h3 className="text-sm font-semibold">{gaugeNote[0]}</h3>
                  <p className="cb-muted text-[12.5px]">{gaugeNote[1]}</p>
                </motion.div>
              </AnimatePresence>

              <Link
                href="/documents"
                className="mt-auto inline-flex items-center gap-1.5 self-start pt-4 text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:decoration-current"
              >
                Manage documents <ArrowRight size={14} />
              </Link>
            </Land>

            <Land
              i={2}
              className="cb-pane col-span-12 flex flex-col p-5 max-sm:p-4 xl:col-span-8"
              label="Document Analytics"
            >
              <header className="mb-4 flex min-h-8 flex-wrap items-center gap-x-2.5 gap-y-1">
                <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
                  <BarChart3 size={16} className="text-[var(--cb-primary)]" />
                  Document Analytics
                  <InfoDot text="Upload activity across your workspace for the selected period." />
                </h2>
                <span className="cb-faint text-[12.5px]">
                  {num(scopedDocs.length)} files in view
                </span>
                <span className="ml-auto rounded-full bg-[var(--cb-primary-soft)] px-2.5 py-0.5 text-[11.5px] font-semibold text-[var(--cb-primary-ink)]">
                  Overview
                </span>
              </header>

              <div className="flex-1 rounded-[16px] bg-[var(--cb-surface-2)] p-3 sm:p-4">
                <DocumentsChart documents={scopedDocs} />
              </div>
            </Land>
          </div>

          {/* Row 3: File Type Distribution + Recent Documents */}
          <div className="grid grid-cols-12 gap-4">
            <Land
              i={3}
              className="cb-pane col-span-12 flex flex-col p-5 max-sm:p-4 xl:col-span-5"
              label="File Type Distribution"
            >
              <div id="cb-formats-card" className="flex h-full flex-col">
                <header className="mb-4 flex min-h-8 items-center gap-2">
                  <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">
                    <PieChart size={16} className="text-[var(--cb-primary)]" />
                    File Type Distribution
                    <InfoDot text="Format breakdown by file extension across your workspace." />
                  </h2>
                  <span className="ml-auto rounded-full bg-[var(--cb-well)] px-2.5 py-0.5 text-[11.5px] font-semibold cb-muted">
                    {metrics.formatCount}{" "}
                    {metrics.formatCount === 1 ? "format" : "formats"}
                  </span>
                </header>

                <div className="flex flex-1 items-center justify-center rounded-[16px] bg-[var(--cb-surface-2)] p-4">
                  <FileTypeChart documents={scopedDocs} />
                </div>
              </div>
            </Land>

            <Land
              i={4}
              className="cb-pane col-span-12 flex flex-col overflow-hidden xl:col-span-7"
              label="Recent Documents"
            >
              <header className="flex flex-wrap items-center gap-3 border-b border-[var(--cb-line)] px-5 py-4 max-sm:px-4">
                <div className="flex items-center gap-2">
                  <h2 className="text-[15px] font-semibold">
                    Recent Documents
                  </h2>
                  <span className="rounded-full bg-[var(--cb-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--cb-primary-ink)]">
                    {filteredRecent.length} / {scopedDocs.length}
                  </span>
                </div>

                <label className="relative ml-auto min-w-0 flex-[1_1_180px] sm:max-w-[230px]">
                  <span className="sr-only">Search recent documents</span>
                  <Search
                    size={15}
                    className="cb-faint pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                  />
                  <input
                    className="cb-input h-9 rounded-full pl-9 text-[13px]"
                    placeholder="Filter title or format"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>

                <Link
                  href="/documents"
                  className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--cb-primary-ink)] hover:underline"
                >
                  View all <ArrowRight size={13} />
                </Link>
              </header>

              {filteredRecent.length === 0 ? (
                <div className="cb-muted grid flex-1 place-items-center gap-1.5 px-4 py-14 text-center">
                  <span className="cb-well mb-1 grid h-12 w-12 place-items-center rounded-2xl">
                    <FolderOpen size={20} />
                  </span>
                  <b className="font-semibold text-[var(--cb-text)]">
                    {documents.length === 0
                      ? "No documents uploaded yet"
                      : "No documents match this filter"}
                  </b>
                  <span className="max-w-xs text-[13px]">
                    {documents.length === 0
                      ? "Upload your first file to unlock analytics and quick previews."
                      : "Try clearing the search or switching back to All time."}
                  </span>
                </div>
              ) : (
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
                        <th className="border-b border-[var(--cb-line)] py-2.5 pl-3 pr-5 text-right font-semibold max-sm:pr-4">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredRecent.map((doc, idx) => (
                        <motion.tr
                          key={doc._id}
                          tabIndex={0}
                          onClick={() => setSelectedDoc(doc)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedDoc(doc);
                            }
                          }}
                          className="cb-row cursor-pointer border-b border-[var(--cb-line)] last:border-b-0 focus-visible:outline-offset-[-2px]"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.45,
                            ease: BACK,
                            delay: 0.1 + idx * 0.04,
                          }}
                        >
                          <td className="py-2.5 pl-5 pr-3 max-sm:pl-4">
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className="cb-thumb h-9 w-9 rounded-[11px] text-xs"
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
                              <div className="min-w-0">
                                <b className="block max-w-[240px] truncate font-semibold sm:max-w-[280px]">
                                  {doc.title}
                                </b>
                                <small className="cb-faint flex items-center gap-1 text-xs md:hidden">
                                  <Calendar size={11} />
                                  {formatDate(doc.createdAt)}
                                </small>
                              </div>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5 max-sm:hidden">
                            <span className="cb-well rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                              {getCleanFormat(doc.fileType, doc.title)}
                            </span>
                          </td>
                          <td className="cb-muted whitespace-nowrap px-3 py-2.5 max-md:hidden">
                            {relTimeFromDate(doc.createdAt)}
                          </td>
                          <td className="whitespace-nowrap py-2.5 pl-3 pr-5 text-right max-sm:pr-4">
                            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium">
                              <span className="h-2 w-2 rounded-full bg-[var(--cb-up)]" />
                              Indexed
                            </span>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Land>
          </div>
        </div>

        <DocumentSheet
          doc={selectedDoc}
          onClose={() => setSelectedDoc(null)}
        />

        {/* Toast Stack */}
        <div
          className="pointer-events-none fixed inset-x-3 bottom-5 z-[90] grid justify-items-center gap-2"
          role="status"
          aria-live="polite"
        >
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                layout
                className="pointer-events-auto flex max-w-[min(400px,calc(100vw-36px))] items-center gap-2.5 rounded-full bg-[var(--cb-pill)] py-2.5 pl-2.5 pr-4 text-[13px] font-semibold text-[var(--cb-on-pill)] shadow-[var(--cb-shadow-pop)]"
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  y: 8,
                  scale: 0.98,
                  transition: { duration: 0.2 },
                }}
                transition={{ duration: 0.45, ease: BACK }}
              >
                <span className="grid h-[24px] w-[24px] flex-none place-items-center rounded-full bg-[var(--cb-mint)] text-[#14202a]">
                  <Check size={13} strokeWidth={2.5} />
                </span>
                {t.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}