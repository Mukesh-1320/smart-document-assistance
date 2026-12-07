"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Layers,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  type LucideIcon,
} from "lucide-react";
import { registerUser } from "@/services/auth.service";

type RegisterFormData = {
  name: string;
  email: string;
  password: string;
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
};

const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" as const } },
};

const features = [
  { icon: Sparkles, title: "AI summaries", text: "Get the key points of any document in seconds." },
  { icon: FileText, title: "Ask your documents", text: "Type a question and get answers from your own files." },
  { icon: ShieldCheck, title: "Private and secure", text: "Your documents stay in your own workspace." },
];

const getStrength = (pw: string): number => {
  if (pw.length < 6) return 0;
  let score = 1;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
  return score;
};

const strengthLabel = ["Too short", "Weak", "Okay", "Good", "Strong"];
const strengthColor = [
  "bg-slate-200",
  "bg-rose-500",
  "bg-amber-500",
  "bg-blue-500",
  "bg-emerald-500",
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
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="group relative">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-600" />
        {children}
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -6, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -6, height: 0 }}
            className="mt-1.5 flex items-center gap-1.5 text-sm text-rose-600"
            role="alert"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const inputClass = (hasError: boolean) =>
  `w-full rounded-xl border bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
    hasError
      ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
      : "border-slate-200 focus:border-blue-500 focus:ring-blue-500/15"
  }`;

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>();

  const strength = getStrength(watch("password") || "");
  const hasPassword = (watch("password") || "").length > 0;

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setLoading(true);
      setServerError("");

      await registerUser(data);

      setSuccess(true);
      reset();
      setTimeout(() => router.push("/login"), 1300);
    } catch (error: any) {
      console.warn("Register failed:", error);
      setServerError(
        error?.response?.data?.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid min-h-screen bg-[#F4F7FB] lg:grid-cols-2">
        {/* Left: brand panel (desktop only) */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-linear-to-br from-blue-600 via-indigo-600 to-violet-600 p-12 text-white lg:flex">
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10"
            animate={{ y: [0, -30, 0], scale: [1, 1.08, 1] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-fuchsia-400/20"
            animate={{ y: [0, 28, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
          />

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
              <Layers className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">SmartDocs</span>
          </motion.div>

          <motion.div variants={container} initial="hidden" animate="show" className="relative">
            <motion.h2 variants={item} className="max-w-md text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
              Understand any document in seconds.
            </motion.h2>

            <motion.ul variants={container} className="mt-10 space-y-5">
              {features.map((f) => (
                <motion.li key={f.title} variants={item} className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-semibold">{f.title}</span>
                    <span className="text-sm text-blue-100">{f.text}</span>
                  </span>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>

          {/* floating glass preview card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: [0, -10, 0] }}
            transition={{
              opacity: { delay: 0.9, duration: 0.6 },
              y: { delay: 1.5, duration: 6, repeat: Infinity, ease: "easeInOut" },
            }}
            className="relative max-w-sm rounded-2xl border border-white/25 bg-white/15 p-5 backdrop-blur-md"
          >
            <div className="mb-3 flex items-center gap-2 text-sm font-medium">
              <Sparkles className="h-4 w-4" /> AI Summary
            </div>
            <div className="space-y-2">
              <div className="h-2.5 w-full rounded-full bg-white/40" />
              <div className="h-2.5 w-11/12 rounded-full bg-white/30" />
              <div className="h-2.5 w-3/4 rounded-full bg-white/30" />
            </div>
          </motion.div>
        </div>

        {/* Right: form */}
        <div className="flex items-center justify-center p-6 sm:p-10">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="w-full max-w-md"
          >
            {/* mobile logo */}
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25">
                <Layers className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold text-slate-900">SmartDocs</span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Create your account
            </h1>
            <p className="mt-2 text-slate-500">
              Start analysing your documents with AI. It only takes a minute.
            </p>

            <AnimatePresence mode="wait">
              {serverError && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  role="alert"
                  className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
                >
                  <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                  {serverError}
                </motion.div>
              )}
              {success && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-700"
                >
                  <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                  Account created! Taking you to login...
                </motion.div>
              )}
            </AnimatePresence>

            <motion.form
              variants={container}
              initial="hidden"
              animate="show"
              onSubmit={handleSubmit(onSubmit)}
              className="mt-8 space-y-5"
              noValidate
            >
              <motion.div variants={item}>
                <Field id="name" label="Full name" icon={User} error={errors.name?.message}>
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Your name"
                    aria-invalid={!!errors.name}
                    className={inputClass(!!errors.name)}
                    {...register("name", { required: "Name is required" })}
                  />
                </Field>
              </motion.div>

              <motion.div variants={item}>
                <Field id="email" label="Email" icon={Mail} error={errors.email?.message}>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={!!errors.email}
                    className={inputClass(!!errors.email)}
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Enter a valid email address",
                      },
                    })}
                  />
                </Field>
              </motion.div>

              <motion.div variants={item}>
                <Field id="password" label="Password" icon={Lock} error={errors.password?.message}>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    aria-invalid={!!errors.password}
                    className={`${inputClass(!!errors.password)} pr-12`}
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
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                  </button>
                </Field>

                {/* password strength meter */}
                <AnimatePresence>
                  {hasPassword && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-3"
                    >
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4].map((n) => (
                          <div
                            key={n}
                            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                              strength >= n ? strengthColor[strength] : "bg-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="mt-1.5 text-xs text-slate-500">
                        Password strength: {strengthLabel[strength]}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              <motion.div variants={item}>
                <motion.button
                  type="submit"
                  disabled={loading || success}
                  whileHover={{ scale: loading || success ? 1 : 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-shadow hover:shadow-xl hover:shadow-blue-600/30 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                      Creating account...
                    </>
                  ) : success ? (
                    <>
                      <CheckCircle2 className="h-4.5 w-4.5" />
                      Account created
                    </>
                  ) : (
                    "Create account"
                  )}
                </motion.button>
              </motion.div>
            </motion.form>

            <p className="mt-8 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-blue-600 hover:underline">
                Log in
              </Link>
            </p>
          </motion.div>
        </div>
      </div>
    </MotionConfig>
  );
}