"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertCircle, Bug, CheckCircle2, Lightbulb, Loader2, MessageCircle,
  Send, Star, type LucideIcon,
} from "lucide-react";
import { submitFeedback } from "@/services/feedback.service";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const MAX_LENGTH = 500;

const RATING_LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

const CATEGORIES: { value: string; label: string; text: string; icon: LucideIcon }[] = [
  { value: "general", label: "General", text: "Share your thoughts", icon: MessageCircle },
  { value: "bug", label: "Bug report", text: "Something is not working", icon: Bug },
  { value: "feature", label: "Feature request", text: "Suggest an idea", icon: Lightbulb },
];

export default function FeedbackPage() {
  const [rating, setRating] = useState(5);
  const [hovered, setHovered] = useState(0);
  const [category, setCategory] = useState("general");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const shownRating = hovered || rating;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!message.trim()) {
      setError("Please write a short message before sending.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await submitFeedback({ rating, category, message });

      setSubmitted(true);
      setMessage("");
      setRating(5);
      setCategory("general");
    } catch (err) {
      console.error(err);
      setError("Failed to submit feedback. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full overflow-hidden bg-linear-to-br from-[#F4F7FB] via-[#F8FAFF] to-[#EEF3FA] px-5 py-12 text-slate-900 sm:py-16">
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -right-20 -top-24 h-96 w-96 rounded-full bg-linear-to-br from-blue-200/60 via-indigo-200/40 to-transparent blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ x: [0, -40, 0], y: [0, -30, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -left-24 bottom-0 h-96 w-96 rounded-full bg-linear-to-tr from-sky-200/50 via-violet-200/30 to-transparent blur-3xl"
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="relative mx-auto max-w-2xl"
        >
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Share your{" "}
              <span className="bg-linear-to-r from-blue-700 via-indigo-600 to-sky-600 bg-clip-text text-transparent">
                feedback
              </span>
            </h1>
            <p className="mx-auto mt-2 max-w-md text-slate-500">
              Tell us what is working, what is not and what you would like to see next.
            </p>
          </div>

          <div className="rounded-3xl border border-white bg-white/85 p-6 shadow-[0_8px_30px_rgb(15,23,42,0.06)] backdrop-blur-xl sm:p-8">
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="thanks"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  role="status"
                  className="flex flex-col items-center py-10 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.1 }}
                    className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600"
                  >
                    <CheckCircle2 className="h-8 w-8" />
                  </motion.div>
                  <h2 className="text-2xl font-bold">Thank you!</h2>
                  <p className="mt-2 max-w-sm text-slate-500">
                    Your feedback was sent. It helps us make SmartDocs better.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-6 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    Send more feedback
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  noValidate
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-8"
                >
                  {/* Rating */}
                  <fieldset>
                    <legend className="text-sm font-semibold">How would you rate your experience?</legend>
                    <div className="mt-3 flex items-center gap-4" onMouseLeave={() => setHovered(0)}>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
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
                              {n} {n === 1 ? "star" : "stars"}, {RATING_LABELS[n]}
                            </span>
                            <motion.span
                              whileHover={{ scale: 1.2, rotate: -8 }}
                              whileTap={{ scale: 0.9 }}
                              className="block rounded-lg p-1 peer-focus-visible:outline-2 peer-focus-visible:outline-blue-600"
                            >
                              <Star
                                aria-hidden="true"
                                className={`h-9 w-9 transition-colors duration-200 ${
                                  n <= shownRating ? "fill-amber-400 text-amber-400" : "text-slate-300"
                                }`}
                              />
                            </motion.span>
                          </label>
                        ))}
                      </div>
                      <span className="w-24 text-sm font-semibold text-slate-600" aria-live="polite">
                        {RATING_LABELS[shownRating]}
                      </span>
                    </div>
                  </fieldset>

                  {/* Category */}
                  <fieldset>
                    <legend className="text-sm font-semibold">What is it about?</legend>
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      {CATEGORIES.map(({ value, label, text, icon: Icon }) => {
                        const active = category === value;
                        return (
                          <label key={value} className="relative cursor-pointer">
                            <input
                              type="radio"
                              name="category"
                              value={value}
                              checked={active}
                              onChange={() => setCategory(value)}
                              className="peer sr-only"
                            />
                            <motion.div
                              whileHover={{ y: -3 }}
                              className={`h-full rounded-2xl border p-4 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue-600 ${
                                active
                                  ? "border-blue-600 bg-blue-50"
                                  : "border-slate-200 bg-white hover:border-blue-300"
                              }`}
                            >
                              <Icon className={`h-5 w-5 ${active ? "text-blue-600" : "text-slate-400"}`} />
                              <p className="mt-3 text-sm font-semibold">{label}</p>
                              <p className="mt-0.5 text-xs text-slate-500">{text}</p>
                            </motion.div>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Message */}
                  <div>
                    <div className="flex items-baseline justify-between">
                      <label htmlFor="message" className="text-sm font-semibold">
                        Your message
                      </label>
                      <span className="text-xs tabular-nums text-slate-400">
                        {message.length}/{MAX_LENGTH}
                      </span>
                    </div>
                    <textarea
                      id="message"
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (error) setError("");
                      }}
                      maxLength={MAX_LENGTH}
                      rows={6}
                      aria-invalid={!!error}
                      placeholder="Tell us what you think..."
                      className={`mt-2 w-full resize-none rounded-2xl border bg-white p-4 text-sm outline-none transition focus:ring-4 ${
                        error
                          ? "border-rose-400 focus:ring-rose-100"
                          : "border-slate-200 hover:border-slate-300 focus:border-blue-400 focus:ring-blue-500/10"
                      }`}
                    />
                  </div>

                  <AnimatePresence>
                    {error && (
                      <motion.p
                        initial={{ opacity: 0, x: 0 }}
                        animate={{ opacity: 1, x: [0, -8, 8, -4, 4, 0] }}
                        exit={{ opacity: 0 }}
                        role="alert"
                        className="flex items-center gap-2 rounded-xl bg-rose-50 p-3.5 text-sm text-rose-700"
                      >
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 py-3.5 font-semibold text-white shadow-lg shadow-blue-600/25 transition-shadow hover:shadow-xl hover:shadow-blue-600/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-70"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-white/25 transition-all duration-700 group-hover:left-[120%] motion-reduce:hidden"
                    />
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    )}
                    {loading ? "Submitting..." : "Submit feedback"}
                  </motion.button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </MotionConfig>
  );
}