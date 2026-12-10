"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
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
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] as const },
  },
};

const steps = [
  { no: "01", title: "Upload", text: "Drop in a PDF and it's filed away safely." },
  { no: "02", title: "Summarise", text: "Forty pages become a handful of sentences." },
  { no: "03", title: "Converse", text: "Ask questions, get answers from your own files." },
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
const strengthColor = ["#D8CFBB", "#C0392B", "#E4572E", "#C99A2E", "#4C7A5A"];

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
      <label
        htmlFor={id}
        className="mb-1 block text-[11px] font-medium uppercase tracking-[0.25em] text-[#6E675A]"
      >
        {label}
      </label>
      <div className="group relative">
        <Icon className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A39A85] transition-colors group-focus-within:text-[#E4572E]" />
        {children}
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -6, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -6, height: 0 }}
            className="mt-2 flex items-center gap-1.5 text-sm text-[#C0392B]"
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
  `w-full border-0 border-b-2 bg-transparent py-3 pl-8 pr-2 text-base text-[#1C1A16] outline-none transition-colors placeholder:text-[#B9B09B] ${
    hasError
      ? "border-[#C0392B]"
      : "border-[#1C1A16]/20 focus:border-[#E4572E]"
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
      <main className="sd-root relative grid min-h-screen overflow-x-hidden bg-[#F3EEE4] text-[#1C1A16] lg:grid-cols-[0.9fr_1.1fr]">
        {/* paper grain */}
        <div className="sd-grain pointer-events-none fixed inset-0 z-50" />

        {/* ============ LEFT: ink panel (desktop only) ============ */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#1C1A16] p-12 text-[#F3EEE4] lg:flex xl:p-16">
          <div className="sd-ring sd-ring-1" />
          <div className="sd-ring sd-ring-2" />

          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <Link href="/" className="sd-serif text-2xl">
              SmartDocs AI<span className="text-[#E4572E]">.</span>
            </Link>
          </motion.div>

          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="relative"
          >
            <motion.h2
              variants={item}
              className="sd-serif max-w-md text-4xl leading-[1.05] xl:text-6xl"
            >
              Your documents,
              <br />
              <span className="italic text-[#F2A07F]">finally talking back.</span>
            </motion.h2>

            <motion.ul
              variants={container}
              className="mt-12 divide-y divide-[#F3EEE4]/15 border-y border-[#F3EEE4]/15"
            >
              {steps.map((s) => (
                <motion.li
                  key={s.no}
                  variants={item}
                  className="group flex items-baseline gap-6 py-5"
                >
                  <span className="sd-serif text-xl text-[#E4572E]">{s.no}</span>
                  <span>
                    <span className="sd-serif block text-2xl transition-transform duration-500 group-hover:translate-x-2">
                      {s.title}
                    </span>
                    <span className="text-sm text-[#F3EEE4]/60">{s.text}</span>
                  </span>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>

         
        </aside>

        {/* ============ RIGHT: form ============ */}
        <section className="relative flex items-center justify-center px-6 py-14 sm:px-10">
          <div className="sd-blob sd-blob-a" />
          <div className="sd-blob sd-blob-b" />

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
            className="relative w-full max-w-md"
          >
            {/* mobile wordmark */}
            <Link href="/" className="sd-serif mb-10 block text-2xl lg:hidden">
              SmartDocs AI<span className="text-[#E4572E]">.</span>
            </Link>

            <p className="mb-5 flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-[#6E675A]">
              <span className="inline-block h-px w-10 bg-[#E4572E]" />
              Join us
            </p>

            <h1 className="sd-serif text-4xl leading-[1.05] sm:text-5xl">
              Create your{" "}
              <span className="italic text-[#E4572E]">account.</span>
            </h1>
            <p className="mt-4 text-[#5C564A]">
              Start talking to your documents. It only takes a minute.
            </p>

            <AnimatePresence mode="wait">
              {serverError && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  role="alert"
                  className="mt-6 flex items-start gap-3 rounded-xl border border-[#C0392B]/30 bg-[#C0392B]/10 p-3.5 text-sm text-[#9C2C20]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {serverError}
                </motion.div>
              )}
              {success && (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 flex items-start gap-3 rounded-xl border border-[#4C7A5A]/30 bg-[#4C7A5A]/10 p-3.5 text-sm text-[#2F5A3C]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  Account created! Taking you to login...
                </motion.div>
              )}
            </AnimatePresence>

            <motion.form
              variants={container}
              initial="hidden"
              animate="show"
              onSubmit={handleSubmit(onSubmit)}
              className="mt-10 space-y-7"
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
                    className={`${inputClass(!!errors.password)} pr-10`}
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
                    className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-[#A39A85] transition hover:bg-[#1C1A16]/5 hover:text-[#1C1A16]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </Field>

                {/* password strength meter */}
                <AnimatePresence>
                  {hasPassword && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4"
                    >
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4].map((n) => (
                          <div
                            key={n}
                            className="h-1 flex-1 rounded-full transition-colors duration-300"
                            style={{
                              backgroundColor:
                                strength >= n ? strengthColor[strength] : "#E4DBC7",
                            }}
                          />
                        ))}
                      </div>
                      <p className="mt-2 text-xs text-[#6E675A]">
                        Password strength:{" "}
                        <span className="font-medium text-[#1C1A16]">
                          {strengthLabel[strength]}
                        </span>
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              <motion.div variants={item}>
                <button
                  type="submit"
                  disabled={loading || success}
                  className="sd-btn group w-full justify-center disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Creating account...</span>
                    </>
                  ) : success ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Account created</span>
                    </>
                  ) : (
                    <>
                      <span>Create account</span>
                      <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </motion.div>
            </motion.form>

            <p className="mt-10 text-center text-sm text-[#5C564A]">
              Already have an account?{" "}
              <Link href="/login" className="sd-link">
                Log in
              </Link>
            </p>
          </motion.div>
        </section>
      </main>
    </MotionConfig>
  );
}