"use client";

import Link from "next/link";
import { Instrument_Sans } from "next/font/google";
import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Layers,
  Loader2,
  Lock,
  Mail,
  MessageSquare,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  type LucideIcon,
} from "lucide-react";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import {
  BACK,
  EXPO,
  RiseTitle,
} from "@/components/dashboard/CorbelPrimitives";
import { useCorbelTheme } from "@/components/dashboard/useCorbelTheme";

const font = Instrument_Sans({ subsets: ["latin"] });

export type LoginFormData = {
  email: string;
  password: string;
};

interface CorbelLoginProps {
  loading: boolean;
  success: boolean;
  serverError: string;
  redirectLabel?: string;
  onLogin: (data: LoginFormData) => Promise<void>;
}

const HIGHLIGHTS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: FileText,
    title: "Pick up where you left off",
    text: "Your PDFs, Office files, and summaries are saved in your workspace.",
  },
  {
    icon: MessageSquare,
    title: "Ask a new question",
    text: "Chat with any document you’ve uploaded before with saved history.",
  },
  {
    icon: ShieldCheck,
    title: "Keep it private",
    text: "Your documents stay inside your own account.",
  },
];

const REPLY =
  "Welcome back. Log in and ask me anything about the documents in your workspace.".split(
    " "
  );

function Field({
  id,
  label,
  icon: Icon,
  error,
  children,
}: {
  id: string;
  label: string;
  icon: LucideIcon;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="cb-muted text-[12.5px] font-semibold">
        {label}
      </label>
      <div className="group relative">
        <Icon
          size={16}
          aria-hidden="true"
          className="cb-faint pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors group-focus-within:text-[var(--cb-primary)]"
        />
        {children}
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            role="alert"
            className="text-xs font-semibold text-[var(--cb-down)]"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CorbelLogin({
  loading,
  success,
  serverError,
  redirectLabel = "Opening your dashboard…",
  onLogin,
}: CorbelLoginProps) {
  const { theme, palette, toggleTheme } = useCorbelTheme();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  return (
    <MotionConfig reducedMotion="user">
      <main
        data-theme={theme}
        data-palette={palette}
        className={`${font.className} cb relative isolate flex min-h-screen w-full flex-col overflow-x-clip p-4 sm:p-6`}
      >
        {/* Corbel Ambient Mesh */}
        <div
          className="cb-mesh pointer-events-none fixed inset-0 -z-10 overflow-hidden"
          aria-hidden="true"
        >
          <i />
          <i />
          <i />
        </div>

        {/* Main Split Container */}
        <div className="mx-auto grid w-full max-w-6xl flex-1 items-stretch gap-5 lg:grid-cols-12">
          {/* Left Form Panel (.cb-pane) */}
          <section className="flex flex-col justify-center lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, ease: EXPO }}
              className="cb-pane mx-auto flex w-full max-w-[480px] flex-col rounded-[28px] p-6 sm:p-9"
            >
              {/* Top Utility Row: Home Link + Night Mode Toggle */}
              <div className="mb-6 flex items-center justify-between gap-3">
                <Link href="/" className="cb-btn h-8 px-3 text-xs">
                  <ArrowLeft size={13} aria-hidden="true" />
                  Home
                </Link>

                <button
                  type="button"
                  onClick={(e) => toggleTheme(e.currentTarget)}
                  aria-label={
                    theme === "dark"
                      ? "Switch to light mode"
                      : "Switch to night mode"
                  }
                  title={theme === "dark" ? "Light mode" : "Night mode"}
                  className="cb-btn h-8 w-8 !p-0"
                >
                  {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
                </button>
              </div>

              <RiseTitle text="Log in to your workspace" />
              <p className="cb-muted mt-2 text-[14px]">
                Enter your details to open your documents.
              </p>

              {/* Server Error Banner */}
              <AnimatePresence>
                {serverError && (
                  <motion.div
                    initial={{ opacity: 0, x: 0 }}
                    animate={{ opacity: 1, x: [0, -8, 8, -4, 4, 0] }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.4 }}
                    role="alert"
                    className="mt-5 flex items-center gap-2.5 rounded-[14px] px-3.5 py-3 text-[13px] font-semibold"
                    style={{
                      background: "var(--cb-down-soft)",
                      color: "var(--cb-down)",
                    }}
                  >
                    <AlertCircle
                      size={16}
                      className="shrink-0"
                      aria-hidden="true"
                    />
                    <span>{serverError}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Login Form */}
              <form
                onSubmit={handleSubmit(onLogin)}
                noValidate
                className="mt-6 space-y-4"
              >
                <Field
                  id="email"
                  label="Email"
                  icon={Mail}
                  error={errors.email?.message}
                >
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={!!errors.email}
                    className={`cb-input h-11 rounded-[14px] pl-10 pr-4 text-[14px] ${
                      errors.email
                        ? "shadow-[inset_0_0_0_1.5px_var(--cb-down)]"
                        : ""
                    }`}
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Enter a valid email address",
                      },
                    })}
                  />
                </Field>

                <Field
                  id="password"
                  label="Password"
                  icon={Lock}
                  error={errors.password?.message}
                >
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={!!errors.password}
                    className={`cb-input h-11 rounded-[14px] pl-10 pr-11 text-[14px] ${
                      errors.password
                        ? "shadow-[inset_0_0_0_1.5px_var(--cb-down)]"
                        : ""
                    }`}
                    {...register("password", {
                      required: "Password is required",
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="cb-faint absolute right-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full transition-colors hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)] cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </Field>

                <motion.button
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.99 }}
                  type="submit"
                  disabled={loading || success}
                  className="cb-btn cb-btn-ink mt-2 h-11 w-full text-[14px] disabled:opacity-65"
                >
                  {loading && <Loader2 size={16} className="animate-spin" />}
                  {success && <CheckCircle2 size={16} />}
                  <span>
                    {loading
                      ? "Logging in…"
                      : success
                        ? "Logged in"
                        : "Log in"}
                  </span>
                  {!loading && !success && (
                    <ArrowRight size={15} aria-hidden="true" />
                  )}
                </motion.button>
              </form>

              {/* Divider */}
              <div
                role="separator"
                aria-label="or continue with"
                className="my-5 flex items-center gap-3.5"
              >
                <div className="h-px flex-1 bg-[var(--cb-line-2)]" />
                <span className="cb-faint text-xs font-semibold uppercase tracking-[0.06em]">
                  or continue with
                </span>
                <div className="h-px flex-1 bg-[var(--cb-line-2)]" />
              </div>

              {/* Google Sign-In */}
              <div className="flex justify-center rounded-[16px] bg-[var(--cb-surface-2)] p-2.5 shadow-[inset_0_0_0_1px_var(--cb-line)] transition-colors hover:bg-[var(--cb-glass-3)]">
                <GoogleSignInButton />
              </div>

              {/* Success Notice */}
              <AnimatePresence>
                {success && (
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    role="status"
                    className="mt-4 flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold"
                    style={{
                      background: "var(--cb-up-soft)",
                      color: "var(--cb-up)",
                    }}
                  >
                    <CheckCircle2 size={14} aria-hidden="true" />
                    {redirectLabel}
                  </motion.p>
                )}
              </AnimatePresence>

              <p className="cb-muted mt-6 text-center text-[13.5px]">
                Don’t have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-[var(--cb-primary-ink)] hover:underline"
                >
                  Register
                </Link>
              </p>
            </motion.div>
          </section>

          {/* Right Showcase Panel (.cb-ocean) */}
          <motion.aside
            initial={{ opacity: 0, y: 20, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, ease: EXPO, delay: 0.08 }}
            className="cb-ocean relative hidden flex-col justify-between gap-8 overflow-hidden rounded-[28px] p-9 lg:col-span-6 lg:flex xl:p-11"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full opacity-25 blur-3xl"
              style={{ background: "var(--cb-oc-1)" }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full opacity-20 blur-3xl"
              style={{ background: "var(--cb-oc-2)" }}
            />

            <Link
              href="/"
              className="relative inline-flex w-fit items-center gap-2.5 rounded-[14px]"
            >
              <span className="grid h-9 w-9 place-items-center rounded-[12px] bg-[#f3f7f8] text-[#14202a]">
                <Layers size={17} aria-hidden="true" />
              </span>
              <span className="text-[17px] font-bold tracking-[-0.02em]">
                SmartDocs AI
              </span>
            </Link>

            <div className="relative space-y-6">
              <div className="space-y-2.5">
                <span className="cb-well inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
                  <Sparkles size={12} aria-hidden="true" />
                  Synced Document Vault
                </span>
                <h2 className="max-w-md text-[38px] font-semibold leading-[1.06] tracking-[-0.03em] xl:text-[44px]">
                  Your documents are waiting
                </h2>
              </div>

              {/* Animated Assistant Welcome Bubble */}
              <div className="rounded-[22px] rounded-bl-[6px] border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold opacity-80">
                  <span className="cb-ping relative h-2 w-2 rounded-full bg-[var(--cb-up)] text-[var(--cb-up)]" />
                  <span>SmartDocs Assistant</span>
                </div>
                <motion.p
                  initial="hidden"
                  animate="show"
                  variants={{
                    show: {
                      transition: { staggerChildren: 0.06, delayChildren: 0.35 },
                    },
                  }}
                  className="text-[14.5px] leading-7"
                >
                  {REPLY.map((word, i) => (
                    <motion.span
                      key={i}
                      variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
                    >
                      {word}{" "}
                    </motion.span>
                  ))}
                </motion.p>
              </div>
            </div>

            {/* Highlights List */}
            <ul className="relative space-y-3">
              {HIGHLIGHTS.map(({ icon: Icon, title, text }, idx) => (
                <motion.li
                  key={title}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.5,
                    ease: BACK,
                    delay: 0.2 + idx * 0.08,
                  }}
                >
                  <div className="group flex items-center gap-3.5 rounded-[18px] border border-white/15 bg-white/10 p-3.5 transition-all duration-300 hover:translate-x-1.5 hover:bg-white/15 motion-reduce:hover:translate-x-0">
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-white/12 transition-transform duration-300 group-hover:scale-105"
                      style={{ color: "var(--cb-oc-1)" }}
                    >
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14px] font-semibold">
                        {title}
                      </span>
                      <span className="cb-muted block text-[12.5px]">
                        {text}
                      </span>
                    </span>
                  </div>
                </motion.li>
              ))}
            </ul>
          </motion.aside>
        </div>
      </main>
    </MotionConfig>
  );
}