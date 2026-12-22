"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  type Variants,
} from "framer-motion";
import {
  FileText,
  UploadCloud,
  Clock,
  ArrowUpRight,
  BarChart3,
  PieChart,
  FolderOpen,
  ChevronRight,
  Layers,
  Sparkles,
  Calendar,
} from "lucide-react";
import { getDocuments } from "@/services/document.service";
import DocumentsChart from "@/components/dashboard/DocumentsChart";
import FileTypeChart from "@/components/dashboard/FileTypeChart";
import api from "@/lib/axios";

interface DocumentItem {
  _id: string;
  title: string;
  createdAt: string;
  fileType?: string;
}

interface User {
  name?: string;
  email?: string;
  avatar?: string;
}

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.55,
      ease: EASE_SMOOTH,
    },
  },
};

function AnimatedCounter({ value }: { value: number }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => Math.round(v));

  useEffect(() => {
    const controls = animate(count, value, {
      duration: 1.15,
      ease: EASE_SMOOTH,
    });
    return () => controls.stop();
  }, [value, count]);

  return <motion.span className="tabular-nums">{rounded}</motion.span>;
}

function DashboardSkeleton() {
  return (
    <div className="w-full min-h-screen bg-[#F4F7FB] p-6 lg:p-8 animate-pulse space-y-6">
      <div className="h-44 w-full rounded-3xl bg-white/80 border border-slate-200/70" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-36 rounded-2xl bg-white/80 border border-slate-200/70"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 h-80 rounded-2xl bg-white/80 border border-slate-200/70" />
        <div className="xl:col-span-5 h-80 rounded-2xl bg-white/80 border border-slate-200/70" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [hoveredDocId, setHoveredDocId] = useState<string | null>(null);

 useEffect(() => {
  let active = true;

  const fetchData = async () => {
    try {
      // Load user and documents in parallel (cookie is sent automatically)
      const [userRes, docsData] = await Promise.all([
        api.get("/auth/me"),
        getDocuments(),
      ]);

      if (!active) return;

      setUser(userRes.data.user ?? null);
      setDocuments(docsData.documents || []);
    } catch (error) {
      if (!active) return;
      console.error(error);
    } finally {
      if (active) setLoading(false);
    }
  };

  fetchData();

  return () => {
    active = false;
  };
}, []);

if (loading) {
  return <DashboardSkeleton />;
}

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const latestUploadDate =
    documents.length > 0
      ? new Date(documents[0].createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "No uploads";

  const stats = [
    {
      label: "Total Documents",
      value: documents.length,
      isNumber: true,
      badge: "Workspace library",
      icon: FileText,
      iconClasses:
        "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-500/25",
      badgeClasses: "bg-blue-50 text-blue-700 border-blue-100",
      glowClasses: "from-blue-500/10 via-indigo-500/5 to-transparent",
    },
    {
      label: "Recent Uploads",
      value: Math.min(documents.length, 5),
      isNumber: true,
      badge: "Latest batch",
      icon: UploadCloud,
      iconClasses:
        "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25",
      badgeClasses: "bg-emerald-50 text-emerald-700 border-emerald-100",
      glowClasses: "from-emerald-500/10 via-teal-500/5 to-transparent",
    },
    {
      label: "Last Activity",
      value: latestUploadDate,
      isNumber: false,
      badge: "Synced",
      icon: Clock,
      iconClasses:
        "bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/25",
      badgeClasses: "bg-amber-50 text-amber-700 border-amber-100",
      glowClasses: "from-amber-500/10 via-orange-500/5 to-transparent",
    },
  ];

  return (
    <div className="w-full min-h-screen bg-linear-to-br from-[#F4F7FB] via-[#F8FAFF] to-[#EEF3FA] text-slate-900">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full px-5 sm:px-7 lg:px-9 py-6 lg:py-8 space-y-6"
      >
        {/* Aesthetic Glass Hero Banner */}
        <motion.section
          variants={itemVariants}
          className="relative overflow-hidden rounded-3xl bg-white/85 backdrop-blur-xl border border-white shadow-[0_8px_30px_rgb(15,23,42,0.04)] px-6 sm:px-8 py-7"
        >
          {/* Smoothly Drifting Soft Light Orbs */}
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, 24, 0], y: [0, -14, 0], scale: [1, 1.08, 1] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -top-20 -right-12 w-72 h-72 rounded-full bg-linear-to-br from-blue-200/55 via-indigo-200/40 to-sky-100/20 blur-3xl"
          />
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, -20, 0], y: [0, 14, 0], scale: [1, 1.05, 1] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-linear-to-tr from-amber-100/50 via-sky-100/40 to-transparent blur-3xl"
          />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50/90 border border-blue-100 text-xs font-medium text-blue-700 mb-3.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>{todayFormatted}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
                Welcome back,{" "}
                <span className="bg-linear-to-r from-blue-700 via-indigo-600 to-sky-600 bg-clip-text text-transparent">
                  {user?.name || "there"}
                </span>
              </h1>
              <p className="text-slate-500 mt-1.5 text-sm sm:text-[15px] max-w-xl">
                Track your document uploads, explore file breakdowns, and jump
                straight back into your recent workspace files.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
              >
                <Link
                  href="/documents"
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-linear-to-r from-slate-900 to-blue-950 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold shadow-lg shadow-blue-950/15 transition-all duration-300"
                >
                  <Layers className="w-4 h-4 text-blue-200 group-hover:text-white transition-colors" />
                  <span>Explore Documents</span>
                  <ArrowUpRight className="w-4 h-4 text-blue-200 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.section>

        {/* Full-Width KPI Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                variants={itemVariants}
                whileHover={{ y: -5, transition: { type: "spring", stiffness: 320, damping: 22 } }}
                className="group relative overflow-hidden rounded-2xl bg-white/90 backdrop-blur-md p-6 border border-slate-200/70 shadow-[0_4px_20px_rgb(15,23,42,0.03)] hover:shadow-[0_14px_30px_rgb(37,99,235,0.08)] hover:border-blue-200/80 transition-all duration-300"
              >
                {/* Soft Corner Glow on Hover */}
                <div
                  className={`pointer-events-none absolute inset-0 bg-linear-to-br ${stat.glowClasses} opacity-60 group-hover:opacity-100 transition-opacity duration-300`}
                />

                <div className="relative z-10 flex items-start justify-between">
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-slate-500">
                      {stat.label}
                    </p>
                    <h2 className="text-3xl sm:text-[34px] font-bold tracking-tight text-slate-900 leading-none">
                      {stat.isNumber ? (
                        <AnimatedCounter value={stat.value as number} />
                      ) : (
                        <span className="text-2xl sm:text-[26px]">
                          {stat.value}
                        </span>
                      )}
                    </h2>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${stat.badgeClasses}`}
                    >
                      {stat.badge}
                    </span>
                  </div>

                  <motion.div
                    whileHover={{ rotate: 6, scale: 1.08 }}
                    transition={{ type: "spring", stiffness: 350, damping: 18 }}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${stat.iconClasses}`}
                  >
                    <Icon className="w-5 h-5" />
                  </motion.div>
                </div>
              </motion.div>
            );
          })}
        </section>

        {/* Full-Width Charts Row */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <motion.div
            variants={itemVariants}
            className="xl:col-span-7 rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/70 shadow-[0_4px_20px_rgb(15,23,42,0.03)] hover:shadow-[0_10px_28px_rgb(15,23,42,0.06)] transition-shadow duration-300 overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Document Analytics
                  </h2>
                  <p className="text-xs text-slate-500">
                    Upload activity across your workspace
                  </p>
                </div>
              </div>
              <span className="text-xs font-medium text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
                Overview
              </span>
            </div>

            <div className="p-6 flex-1">
              <DocumentsChart documents={documents} />
            </div>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="xl:col-span-5 rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/70 shadow-[0_4px_20px_rgb(15,23,42,0.03)] hover:shadow-[0_10px_28px_rgb(15,23,42,0.06)] transition-shadow duration-300 overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <PieChart className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    File Type Distribution
                  </h2>
                  <p className="text-xs text-slate-500">
                    Format breakdown by extension
                  </p>
                </div>
              </div>
              <span className="text-xs font-medium text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                Formats
              </span>
            </div>

            <div className="p-6 flex-1 flex items-center justify-center">
              <FileTypeChart documents={documents} />
            </div>
          </motion.div>
        </section>

        {/* Full-Width Recent Documents with Fluid Sliding Hover Pill */}
        <motion.section
          variants={itemVariants}
          className="rounded-2xl bg-white/90 backdrop-blur-md border border-slate-200/70 shadow-[0_4px_20px_rgb(15,23,42,0.03)] overflow-hidden"
        >
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-semibold text-slate-900">
                Recent Documents
              </h2>
              <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full tabular-nums">
                {Math.min(documents.length, 5)} / {documents.length}
              </span>
            </div>

            <Link
              href="/documents"
              className="group inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
            >
              <span>View all</span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-500 mb-3">
                <FolderOpen className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-slate-800">
                No documents uploaded yet
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Upload your first document to unlock analytics and quick access
                from your dashboard.
              </p>
            </div>
          ) : (
            <div
              className="p-3 space-y-1"
              onMouseLeave={() => setHoveredDocId(null)}
            >
              {documents.slice(0, 5).map((doc, index) => (
                <motion.div
                  key={doc._id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: 0.2 + index * 0.05,
                    duration: 0.4,
                    ease: EASE_SMOOTH,
                  }}
                  onMouseEnter={() => setHoveredDocId(doc._id)}
                  className="relative"
                >
                  {/* Smooth gliding background highlight between rows */}
                  {hoveredDocId === doc._id && (
                    <motion.div
                      layoutId="recent-doc-hover-bg"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-xl bg-linear-to-r from-blue-50/90 via-indigo-50/60 to-transparent border border-blue-100/80"
                    />
                  )}

                  <Link
                    href="/documents"
                    className="relative z-10 flex items-center justify-between px-4 py-3.5 rounded-xl"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-blue-50/80 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">
                          {doc.title}
                        </p>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            {new Date(doc.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              }
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 ml-4">
                      {doc.fileType && (
                        <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-semibold uppercase tracking-wider bg-white text-blue-700 border border-blue-100 shadow-2xs">
                          {doc.fileType}
                        </span>
                      )}
                      <ChevronRight
                        className={`w-4 h-4 transition-all duration-200 ${
                          hoveredDocId === doc._id
                            ? "text-blue-600 translate-x-1"
                            : "text-slate-300"
                        }`}
                      />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </motion.section>
      </motion.div>
    </div>
  );
}