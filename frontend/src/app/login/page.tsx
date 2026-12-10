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
  type LucideIcon,
} from "lucide-react";
import { loginUser } from "@/services/auth.service";

type LoginFormData = {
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

const highlights = [
  { no: "01", title: "Pick up where you left off", text: "Every PDF and summary is saved in your workspace." },
  { no: "02", title: "Ask a new question", text: "Chat with any document you've uploaded before." },
  { no: "03", title: "Keep it private", text: "Your documents stay in your own account." },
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

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const onSubmit = async (data: LoginFormData) => {
    try {
      setLoading(true);
      setServerError("");

      const response = await loginUser(data);

      localStorage.setItem("token", response.token);
      localStorage.setItem("user", JSON.stringify(response.user));

      setSuccess(true);
      setTimeout(() => router.push("/dashboard"), 800);
    } catch (error: any) {
      console.warn("Login failed:", error);
      setServerError(
        error?.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="sd-root relative grid min-h-screen overflow-x-hidden bg-[#F3EEE4] text-[#1C1A16] lg:grid-cols-[1.1fr_0.9fr]">
        {/* paper grain */}
        <div className="sd-grain pointer-events-none fixed inset-0 z-50" />

        {/* ============ LEFT: form ============ */}
        <section className="relative flex items-center justify-center px-6 py-14 sm:px-10">
          <div className="sd-blob sd-blob-a" />
          <div className="sd-blob sd-blob-b" />

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
            className="relative w-full max-w-md"
          >
            {/* wordmark */}
            <Link href="/" className="sd-serif mb-12 block text-2xl">
              SmartDocs AI<span className="text-[#E4572E]">.</span>
            </Link>

            <p className="mb-5 flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-[#6E675A]">
              <span className="inline-block h-px w-10 bg-[#E4572E]" />
              Welcome back
            </p>

            <h1 className="sd-serif text-4xl leading-[1.05] sm:text-5xl">
              Log in to your{" "}
              <span className="italic text-[#E4572E]">workspace.</span>
            </h1>
            <p className="mt-4 text-[#5C564A]">
              Enter your details to open your documents.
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
                  Login successful! Opening your dashboard...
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
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={!!errors.password}
                    className={`${inputClass(!!errors.password)} pr-10`}
                    {...register("password", {
                      required: "Password is required",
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
                      <span>Logging in...</span>
                    </>
                  ) : success ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Logged in</span>
                    </>
                  ) : (
                    <>
                      <span>Log in</span>
                      <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </motion.div>
            </motion.form>

            <p className="mt-10 text-center text-sm text-[#5C564A]">
              Don&apos;t have an account?{" "}
              <Link href="/register" className="sd-link">
                Register
              </Link>
            </p>
          </motion.div>
        </section>

        {/* ============ RIGHT: ink panel (desktop only) ============ */}
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#1C1A16] p-12 text-[#F3EEE4] lg:flex xl:p-16">
          <div className="sd-ring sd-ring-1" />
          <div className="sd-ring sd-ring-2" />

          <motion.p
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="relative self-end text-xs uppercase tracking-[0.3em] text-[#F3EEE4]/50"
          >
            Upload · Summarise · Converse
          </motion.p>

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
              Your documents
              <br />
              <span className="italic text-[#F2A07F]">are waiting.</span>
            </motion.h2>

            <motion.ul
              variants={container}
              className="mt-12 divide-y divide-[#F3EEE4]/15 border-y border-[#F3EEE4]/15"
            >
              {highlights.map((h) => (
                <motion.li
                  key={h.no}
                  variants={item}
                  className="group flex items-baseline gap-6 py-5"
                >
                  <span className="sd-serif text-xl text-[#E4572E]">{h.no}</span>
                  <span>
                    <span className="sd-serif block text-2xl transition-transform duration-500 group-hover:translate-x-2">
                      {h.title}
                    </span>
                    <span className="text-sm text-[#F3EEE4]/60">{h.text}</span>
                  </span>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        </aside>
      </main>
    </MotionConfig>
  );
}