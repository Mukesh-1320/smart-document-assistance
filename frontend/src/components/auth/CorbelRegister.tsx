"use client";

import Link from "next/link";
import { Instrument_Sans } from "next/font/google";
import { useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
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
  Sparkles,
  Sun,
  UploadCloud,
  User,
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

export type RegisterFormData = {
  name: string;
  email: string;
  password: string;
};

interface CorbelRegisterProps {
  loading: boolean;
  success: boolean;
  serverError: string;
  onRegister: (data: RegisterFormData) => Promise<boolean>;
}

const DEMOS = [
  {
    q: "What was the biggest risk?",
    a: "Rising supply costs. The report calls them the largest risk to next year’s margin, on page 12.",
    tag: "Matched · Page 12",
  },
  {
    q: "Summarise this report",
    a: "Revenue grew in all three regions, retention improved and a second warehouse is planned for spring.",
    tag: "Summary · 3 takeaways",
  },
];

const CARDS = [
  { icon: UploadCloud, label: "Upload", sub: "PDF, Office & OCR" },
  { icon: Sparkles, label: "Summarise", sub: "Key points fast" },
  { icon: MessageSquare, label: "Ask", sub: "Grounded answers" },
];

const getStrength = (pw: string) => {
  if (pw.length < 6) return 0;
  let score = 1;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
  return score;
};

const STRENGTH_LABEL = ["Too short", "Weak", "Okay", "Good", "Strong"];
const STRENGTH_COLOR = [
  "var(--cb-line-2)",
  "var(--cb-down)",
  "var(--cb-warn)",
  "var(--cb-primary)",
  "var(--cb-up)",
];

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
      <label
        htmlFor={id}
        className="cb-muted text-[12.5px] font-semibold"
      >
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

function ChatPreview() {
  const [active, setActive] = useState(0);
  const [count, setCount] = useState(0);
  const reduce = useReducedMotion();
  const demo = DEMOS[active];
  const words = demo.a.split(" ");
  const shown = reduce ? words.length : count;
  const done = shown >= words.length;

  useEffect(() => {
    if (done) return;
    const timer = window.setTimeout(() => setCount((c) => c + 1), 85);
    return () => window.clearTimeout(timer);
  }, [count, done]);

  return (
    <div className="rounded-[22px] border border-white/15 bg-white/10 p-5 backdrop-blur-md">
      <div className="flex items-center justify-between gap-2 text-xs">
        <p className="inline-flex items-center gap-2 font-semibold opacity-85">
          <FileText size={14} aria-hidden="true" />
          annual-report.pdf
        </p>
        <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[11px] font-semibold opacity-80">
          Sample
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={demo.q}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.28, ease: BACK }}
          className="ml-auto mt-4 w-fit max-w-[88%] rounded-[18px] rounded-br-[6px] bg-[#f3f7f8] px-4 py-2 text-[13.5px] font-semibold text-[#14202a]"
        >
          {demo.q}
        </motion.p>
      </AnimatePresence>

      <div
        className="mt-3.5 min-h-[104px] rounded-[18px] rounded-bl-[6px] bg-black/15 p-3.5 text-[13.5px] leading-relaxed"
        aria-live="polite"
        aria-busy={!done}
      >
        <p className="opacity-95">
          {words.slice(0, shown).join(" ")}
          {!done && (
            <span
              className="ml-1 inline-block h-3.5 w-1.5 animate-pulse rounded-full bg-[var(--cb-oc-1)] align-middle"
              aria-hidden="true"
            />
          )}
        </p>
        <AnimatePresence>
          {done && (
            <motion.span
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: BACK }}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[var(--cb-up-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--cb-up)]"
            >
              <Check size={11} strokeWidth={2.6} aria-hidden="true" />
              {demo.tag}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {DEMOS.map((item, i) => {
          const on = active === i;
          return (
            <button
              key={item.q}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setActive(i);
                setCount(0);
              }}
              className={`h-8 rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer ${
                on
                  ? "bg-[#f3f7f8] text-[#14202a]"
                  : "border border-white/20 bg-white/5 text-[#f3f7f8] hover:bg-white/15"
              }`}
            >
              {item.q}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function CorbelRegister({
  loading,
  success,
  serverError,
  onRegister,
}: CorbelRegisterProps) {
  const { theme, palette, toggleTheme } = useCorbelTheme();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>();

  const password = watch("password") || "";
  const strength = getStrength(password);

  const onSubmit = async (data: RegisterFormData) => {
    const ok = await onRegister(data);
    if (ok) reset();
  };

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
          {/* Left Showcase Panel (.cb-ocean) */}
          <motion.aside
            initial={{ opacity: 0, y: 20, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, ease: EXPO }}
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
                  Document Intelligence Workspace
                </span>
                <h2 className="max-w-md text-[38px] font-semibold leading-[1.06] tracking-[-0.03em] xl:text-[44px]">
                  Your documents, ready to answer
                </h2>
              </div>
              <ChatPreview />
            </div>

            <div className="relative grid grid-cols-3 gap-3">
              {CARDS.map(({ icon: Icon, label, sub }) => (
                <motion.div
                  key={label}
                  whileHover={{ y: -4, transition: { duration: 0.3, ease: BACK } }}
                  className="rounded-[18px] border border-white/15 bg-white/10 p-3.5 transition-colors hover:bg-white/15"
                >
                  <Icon
                    size={19}
                    aria-hidden="true"
                    style={{ color: "var(--cb-oc-1)" }}
                  />
                  <p className="mt-2.5 text-[13.5px] font-semibold">{label}</p>
                  <p className="cb-faint mt-0.5 text-[11.5px]">{sub}</p>
                </motion.div>
              ))}
            </div>
          </motion.aside>

          {/* Right Form Panel (.cb-pane) */}
          <section className="flex flex-col justify-center lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, ease: EXPO, delay: 0.08 }}
              className="cb-pane mx-auto flex w-full max-w-[480px] flex-col rounded-[28px] p-6 sm:p-9"
            >
              {/* Top Utility Row: Home Link + Night Mode Toggle */}
              <div className="mb-6 flex items-center justify-between gap-3">
                <Link
                  href="/"
                  className="cb-btn h-8 px-3 text-xs"
                >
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

              <RiseTitle text="Create your account" />
              <p className="cb-muted mt-2 text-[14px]">
                Start uploading files and asking your documents questions.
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
                    <AlertCircle size={16} className="shrink-0" aria-hidden="true" />
                    <span>{serverError}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Registration Form */}
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="mt-6 space-y-4"
              >
                <Field
                  id="name"
                  label="Full name"
                  icon={User}
                  error={errors.name?.message}
                >
                  <input
                    id="name"
                    autoComplete="name"
                    placeholder="Your name"
                    aria-invalid={!!errors.name}
                    className={`cb-input h-11 rounded-[14px] pl-10 pr-4 text-[14px] ${
                      errors.name
                        ? "shadow-[inset_0_0_0_1.5px_var(--cb-down)]"
                        : ""
                    }`}
                    {...register("name", { required: "Name is required" })}
                  />
                </Field>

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
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    aria-invalid={!!errors.password}
                    className={`cb-input h-11 rounded-[14px] pl-10 pr-11 text-[14px] ${
                      errors.password
                        ? "shadow-[inset_0_0_0_1.5px_var(--cb-down)]"
                        : ""
                    }`}
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 6,
                        message: "Password must be at least 6 characters",
                      },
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

                {/* Password Strength Meter */}
                <AnimatePresence>
                  {password && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="flex gap-1.5 pt-0.5">
                        {[1, 2, 3, 4].map((n) => (
                          <div
                            key={n}
                            className="h-1.5 flex-1 rounded-full transition-colors duration-300"
                            style={{
                              backgroundColor:
                                strength >= n
                                  ? STRENGTH_COLOR[strength]
                                  : "var(--cb-well)",
                            }}
                          />
                        ))}
                      </div>
                      <p className="cb-faint mt-1.5 text-xs font-medium">
                        Password strength:{" "}
                        <span
                          className="font-semibold"
                          style={{ color: STRENGTH_COLOR[strength] }}
                        >
                          {STRENGTH_LABEL[strength]}
                        </span>
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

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
                      ? "Creating account…"
                      : success
                        ? "Account created"
                        : "Create account"}
                  </span>
                  {!loading && !success && (
                    <ArrowRight size={15} aria-hidden="true" />
                  )}
                </motion.button>
              </form>

              {/* Divider */}
              <div
                role="separator"
                aria-label="or sign up with"
                className="my-5 flex items-center gap-3.5"
              >
                <div className="h-px flex-1 bg-[var(--cb-line-2)]" />
                <span className="cb-faint text-xs font-semibold uppercase tracking-[0.06em]">
                  or continue with
                </span>
                <div className="h-px flex-1 bg-[var(--cb-line-2)]" />
              </div>

              {/* Google Sign-In Container */}
              <div className="flex justify-center rounded-[16px] bg-[var(--cb-surface-2)] p-2.5 shadow-[inset_0_0_0_1px_var(--cb-line)] transition-colors hover:bg-[var(--cb-glass-3)]">
                <GoogleSignInButton />
              </div>

              {/* Success Redirect Notice */}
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
                    Account ready — taking you to login…
                  </motion.p>
                )}
              </AnimatePresence>

              <p className="cb-muted mt-6 text-center text-[13.5px]">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[var(--cb-primary-ink)] hover:underline"
                >
                  Log in
                </Link>
              </p>
            </motion.div>
          </section>
        </div>
      </main>
    </MotionConfig>
  );
}