"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { logoutUser } from "@/services/auth.service";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  AlertCircle, Bug, CheckCircle2, Eye, Inbox, Lightbulb, Loader2,
  MessageCircle, MessageSquare, Search, Star, X, type LucideIcon,
} from "lucide-react";
import { getAllFeedback, updateFeedbackStatus } from "@/services/feedback.service";

type Status = "open" | "reviewed" | "resolved";

interface FeedbackItem {
  _id: string;
  category: string;
  message: string;
  rating: number;
  status: Status;
  createdAt?: string;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const container: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

const STATUSES: { value: Status; label: string; icon: LucideIcon; pill: string; text: string; bg: string }[] = [
  { value: "open", label: "Open", icon: Inbox, pill: "bg-amber-50 text-amber-700 border-amber-200", text: "text-amber-600", bg: "bg-amber-500" },
  { value: "reviewed", label: "Reviewed", icon: Eye, pill: "bg-blue-50 text-blue-700 border-blue-200", text: "text-blue-600", bg: "bg-blue-500" },
  { value: "resolved", label: "Resolved", icon: CheckCircle2, pill: "bg-emerald-50 text-emerald-700 border-emerald-200", text: "text-emerald-600", bg: "bg-emerald-500" },
];

const CATEGORIES: Record<string, { label: string; icon: LucideIcon; tint: string }> = {
  bug: { label: "Bug report", icon: Bug, tint: "bg-rose-50 text-rose-600 border-rose-100" },
  feature: { label: "Feature request", icon: Lightbulb, tint: "bg-violet-50 text-violet-600 border-violet-100" },
  general: { label: "General", icon: MessageCircle, tint: "bg-blue-50 text-blue-600 border-blue-100" },
};
const fallbackCategory = { label: "Other", icon: MessageCircle, tint: "bg-slate-50 text-slate-600 border-slate-200" };

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`h-4 w-4 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-200"}`}
        />
      ))}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="min-h-screen animate-pulse space-y-6 bg-[#F4F7FB] p-6 lg:p-8">
      <div className="h-36 rounded-3xl border border-slate-200/70 bg-white/80" />
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl border border-slate-200/70 bg-white/80" />
        ))}
      </div>
      <div className="h-64 rounded-2xl border border-slate-200/70 bg-white/80" />
    </div>
  );
}

export default function FeedbackAdminPage() {
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | Status>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getAllFeedback();
        setFeedback(data.feedback || []);
      } catch (err) {
        console.error(err);
        setError("Feedback could not be loaded. Refresh the page to try again.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleStatusChange = async (id: string, status: Status) => {
    const previous = feedback;
    setUpdatingId(id);
    setFeedback((prev) => prev.map((f) => (f._id === id ? { ...f, status } : f)));
    try {
      await updateFeedbackStatus(id, status);
    } catch (err) {
      console.error(err);
      setFeedback(previous);
      setError("The status could not be updated. Please try again.");
      setTimeout(() => setError(""), 3500);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = async () => {
  if (loggingOut) return;

  try {
    setLoggingOut(true);

    await logoutUser();

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    router.replace("/login");
    router.refresh();
  } catch (error) {
    console.error("Logout failed:", error);
    alert("Unable to log out. Please try again.");
  } finally {
    setLoggingOut(false);
  }
};

  const stats = useMemo(() => {
    const total = feedback.length;
    const average = total ? feedback.reduce((sum, f) => sum + f.rating, 0) / total : 0;
    const count = (s: Status) => feedback.filter((f) => f.status === s).length;
    const ratings = [5, 4, 3, 2, 1].map((n) => ({
      n,
      count: feedback.filter((f) => Math.round(f.rating) === n).length,
    }));
    return { total, average, open: count("open"), reviewed: count("reviewed"), resolved: count("resolved"), ratings };
  }, [feedback]);

  const categories = useMemo(
    () => ["all", ...Array.from(new Set(feedback.map((f) => f.category).filter(Boolean)))],
    [feedback]
  );

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return feedback.filter((f) => {
      const statusMatch = statusFilter === "all" || f.status === statusFilter;
      const categoryMatch = categoryFilter === "all" || f.category === categoryFilter;
      const searchMatch =
        !q || f.message?.toLowerCase().includes(q) || f.category?.toLowerCase().includes(q);
      return statusMatch && categoryMatch && searchMatch;
    });
  }, [feedback, statusFilter, categoryFilter, searchTerm]);

  if (loading) return <Skeleton />;

  const cards = [
    { label: "Total feedback", value: stats.total, icon: MessageSquare, icon_bg: "from-blue-500 to-indigo-600" },
    { label: "Open", value: stats.open, icon: Inbox, icon_bg: "from-amber-500 to-orange-500" },
    { label: "Reviewed", value: stats.reviewed, icon: Eye, icon_bg: "from-sky-500 to-blue-600" },
    { label: "Resolved", value: stats.resolved, icon: CheckCircle2, icon_bg: "from-emerald-500 to-teal-600" },
  ];

  return (
    <div className="min-h-screen w-full bg-linear-to-br from-[#F4F7FB] via-[#F8FAFF] to-[#EEF3FA] text-slate-900">
      <AnimatePresence>
        {error && !loading && feedback.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            role="alert"
            className="fixed right-5 top-5 z-50 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-[0_12px_32px_rgba(15,23,42,0.12)]"
          >
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-500" />
            <p className="text-sm font-medium">{error}</p>
            <button onClick={() => setError("")} aria-label="Close" className="p-1 text-slate-400 hover:text-slate-600">
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="w-full space-y-6 px-5 py-6 sm:px-7 lg:px-9 lg:py-8"
      >
       {/* Header */}
<motion.section
  variants={item}
  className="relative overflow-hidden rounded-3xl border border-white bg-white/85 px-6 py-7 shadow-[0_8px_30px_rgb(15,23,42,0.04)] backdrop-blur-xl sm:px-8"
>
  {/* Animated Background */}
  <motion.div
    aria-hidden="true"
    animate={{ x: [0, 22, 0], y: [0, -14, 0] }}
    transition={{
      duration: 11,
      repeat: Infinity,
      ease: "easeInOut",
    }}
    className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full bg-linear-to-br from-blue-200/55 via-indigo-200/35 to-transparent blur-3xl"
  />

  <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

    {/* Dashboard Title */}
    <div>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Feedback{" "}
        <span className="bg-linear-to-r from-blue-700 via-indigo-600 to-sky-600 bg-clip-text text-transparent">
          Dashboard
        </span>
      </h1>

      <p className="mt-1.5 text-sm text-slate-500 sm:text-[15px]">
        See what users are saying and track what you have handled.
      </p>
    </div>

    {/* Right Side: Rating + Logout */}
    <div className="flex flex-wrap items-center gap-3">

      {/* Average Rating Card */}
      <div className="flex items-center gap-4 rounded-2xl border border-slate-200/70 bg-slate-50/90 px-5 py-3">
        <div>
          <p className="text-xs font-semibold text-slate-400">
            Average rating
          </p>

          <p className="text-3xl font-bold tabular-nums">
            {stats.average.toFixed(1)}
          </p>
        </div>

        <div className="space-y-1">
          <Stars rating={Math.round(stats.average)} />

          <p className="text-xs text-slate-500">
            from {stats.total} reviews
          </p>
        </div>
      </div>

      {/* Logout Button */}
      <motion.button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        className="
          inline-flex items-center justify-center gap-2
          rounded-2xl border border-red-200
          bg-red-50 px-5 py-3
          text-sm font-semibold text-red-600
          shadow-sm transition-colors
          hover:border-red-300 hover:bg-red-100
          disabled:cursor-not-allowed disabled:opacity-50
        "
      >
        <LogOut size={18} />

        {loggingOut ? "Logging out..." : "Log out"}
      </motion.button>

    </div>
  </div>
</motion.section>

        {/* Stats and rating breakdown */}
        <section className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
          <div className="grid grid-cols-2 gap-5">
            {cards.map(({ label, value, icon: Icon, icon_bg }) => (
              <motion.div
                key={label}
                variants={item}
                whileHover={{ y: -4 }}
                className="flex items-start justify-between rounded-2xl border border-slate-200/70 bg-white/90 p-5 shadow-[0_4px_20px_rgb(15,23,42,0.03)] transition-shadow hover:shadow-[0_14px_30px_rgb(37,99,235,0.08)]"
              >
                <div>
                  <p className="text-sm font-medium text-slate-500">{label}</p>
                  <p className="mt-3 text-4xl font-bold tabular-nums leading-none">{value}</p>
                </div>
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br text-white shadow-md ${icon_bg}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            variants={item}
            className="rounded-2xl border border-slate-200/70 bg-white/90 p-5 shadow-[0_4px_20px_rgb(15,23,42,0.03)]"
          >
            <h2 className="mb-4 text-base font-semibold">Rating breakdown</h2>
            <div className="space-y-3">
              {stats.ratings.map(({ n, count }) => (
                <div key={n} className="flex items-center gap-3 text-sm">
                  <span className="flex w-8 items-center gap-1 font-medium tabular-nums">
                    {n}
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: stats.total ? `${(count / stats.total) * 100}%` : 0 }}
                      transition={{ duration: 0.9, ease: EASE }}
                      className="h-full rounded-full bg-linear-to-r from-amber-400 to-orange-400"
                    />
                  </div>
                  <span className="w-6 text-right tabular-nums text-slate-500">{count}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* Filters */}
        <motion.section
          variants={item}
          className="space-y-4 rounded-2xl border border-slate-200/70 bg-white/90 p-5 shadow-[0_4px_20px_rgb(15,23,42,0.03)]"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search feedback..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-10 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {(["all", ...STATUSES.map((s) => s.value)] as const).map((value) => {
              const active = statusFilter === value;
              const count = value === "all" ? stats.total : stats[value];
              return (
                <button
                  key={value}
                  onClick={() => setStatusFilter(value)}
                  aria-pressed={active}
                  className={`rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
                    active
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                  }`}
                >
                  {value === "all" ? "All" : value}{" "}
                  <span className={active ? "text-blue-100" : "text-slate-400"}>{count}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            {categories.map((value) => {
              const active = categoryFilter === value;
              return (
                <button
                  key={value}
                  onClick={() => setCategoryFilter(value)}
                  aria-pressed={active}
                  className={`rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
                    active
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300"
                  }`}
                >
                  {value === "all" ? "All categories" : (CATEGORIES[value] || fallbackCategory).label}
                </button>
              );
            })}
          </div>
        </motion.section>

        <p className="text-sm tabular-nums text-slate-500">
          Showing {filtered.length} of {feedback.length} feedback items
        </p>

        {/* List */}
        {error && feedback.length === 0 ? (
          <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-rose-700">
            {error}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div
            variants={item}
            className="flex flex-col items-center rounded-3xl border border-slate-200/70 bg-white/90 px-6 py-16 text-center"
          >
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-500">
              <MessageSquare className="h-7 w-7" />
            </div>
            <h3 className="text-base font-semibold">No feedback found</h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Try a different search or filter to see more results.
            </p>
          </motion.div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {filtered.map((f) => {
                const category = CATEGORIES[f.category] || fallbackCategory;
                const CategoryIcon = category.icon;
                const current = STATUSES.find((s) => s.value === f.status) || STATUSES[0];

                return (
                  <motion.article
                    key={f._id}
                    layout
                    initial={{ opacity: 0, y: 16, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    whileHover={{ y: -3 }}
                    className="group flex flex-col justify-between gap-5 rounded-2xl border border-slate-200/75 bg-white/90 p-5 shadow-[0_4px_18px_rgb(15,23,42,0.03)] transition-[box-shadow,border-color] duration-300 hover:border-blue-200 hover:shadow-[0_14px_30px_rgb(37,99,235,0.08)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${category.tint}`}>
                          <CategoryIcon className="h-3.5 w-3.5" />
                          {category.label}
                        </span>
                        <Stars rating={f.rating} />
                      </div>
                      <p className="mt-4 leading-relaxed text-slate-700">{f.message}</p>
                      {f.createdAt && (
                        <p className="mt-3 text-xs text-slate-400">
                          {new Date(f.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${current.pill}`}>
                        {updatingId === f._id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <span className={`h-1.5 w-1.5 rounded-full ${current.bg}`} />
                        )}
                        {current.label}
                      </span>

                      <div className="inline-flex rounded-xl border border-slate-200/80 bg-slate-50 p-1">
                        {STATUSES.map(({ value, label, icon: Icon }) => {
                          const active = f.status === value;
                          return (
                            <button
                              key={value}
                              onClick={() => !active && handleStatusChange(f._id, value)}
                              aria-pressed={active}
                              aria-label={`Mark as ${label}`}
                              title={`Mark as ${label}`}
                              className={`relative rounded-lg px-2.5 py-1.5 transition-colors ${
                                active ? "text-blue-700" : "text-slate-400 hover:text-slate-700"
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId={`status-${f._id}`}
                                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                                  className="absolute inset-0 rounded-lg border border-blue-100 bg-white shadow-2xs"
                                />
                              )}
                              <Icon className="relative z-10 h-4 w-4" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </div>
  );
}