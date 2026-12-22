"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Instrument_Sans } from "next/font/google";
import { useEffect, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle2, Eye, EyeOff, FileText, Loader2, Lock, Mail,
  MessageSquare, Sparkles, UploadCloud, User, type LucideIcon,
} from "lucide-react";
import { registerUser } from "@/services/auth.service";
import GoogleSignInButton from "@/components/GoogleSignInButton";

const font = Instrument_Sans({ subsets: ["latin"] });

type RegisterFormData = { name: string; email: string; password: string };

const container = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
const item = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } };

const DEMOS = [
  { q: "What was the biggest risk?", a: "Rising supply costs. The report calls them the largest risk to next year’s margin, on page 12." },
  { q: "Summarise this report", a: "Revenue grew in all three regions, retention improved and a second warehouse is planned for spring." },
];

const CARDS = [
  { icon: UploadCloud, label: "Upload" },
  { icon: Sparkles, label: "Summarise" },
  { icon: MessageSquare, label: "Ask" },
];

const getStrength = (pw: string) => {
  if (pw.length < 6) return 0;
  let score = 1;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
  return score;
};

const strengthLabel = ["Too short", "Weak", "Okay", "Good", "Strong"];
const strengthColor = ["#d4d4d4", "#dc2626", "#d97706", "#8b5cf6", "#16a34a"];

const inputClass = (error: boolean) =>
  `w-full rounded-xl border bg-white py-3.5 pl-11 pr-11 outline-none transition focus:ring-4 ${
    error
      ? "border-red-500 focus:ring-red-100"
      : "border-neutral-200 hover:border-neutral-400 focus:border-violet-600 focus:ring-violet-100"
  }`;

function Field({ id, label, icon: Icon, error, children }: {
  id: string; label: string; icon: LucideIcon; error?: string; children: ReactNode;
}) {
  return (
    <motion.div variants={item}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className="group relative">
        <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400 transition group-focus-within:scale-125 group-focus-within:text-violet-600" />
        {children}
      </div>
      {error && (
        <motion.p initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} role="alert" className="mt-1.5 text-sm text-red-600">
          {error}
        </motion.p>
      )}
    </motion.div>
  );
}

function ChatPreview() {
  const [active, setActive] = useState(0);
  const [count, setCount] = useState(0);
  const reduce = useReducedMotion();
  const words = DEMOS[active].a.split(" ");
  const shown = reduce ? words.length : count;
  const done = shown >= words.length;

  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => setCount((c) => c + 1), 100);
    return () => clearTimeout(timer);
  }, [count, done]);

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
      <p className="flex items-center gap-2 text-sm text-neutral-400">
        <FileText className="h-4 w-4" /> annual-report.pdf (sample)
      </p>
      <motion.p key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="ml-auto mt-5 w-fit rounded-2xl rounded-br-sm bg-violet-600 px-4 py-2.5">
        {DEMOS[active].q}
      </motion.p>
      <p className="mt-4 min-h-24 leading-7 text-neutral-200">
        {words.slice(0, shown).join(" ")}
        {!done && <span className="ml-1 inline-block h-4 w-2 animate-pulse bg-violet-400 align-middle" />}
      </p>
      <div className="flex flex-wrap gap-2">
        {DEMOS.map((demo, i) => (
          <button
            key={demo.q}
            type="button"
            aria-pressed={active === i}
            onClick={() => { setActive(i); setCount(0); }}
            className="rounded-full border border-white/15 px-3 py-1.5 text-sm transition hover:-translate-y-0.5 hover:border-violet-400 aria-pressed:bg-white/10"
          >
            {demo.q}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<RegisterFormData>();

  const password = watch("password") || "";
  const strength = getStrength(password);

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
      setServerError(error?.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className={`${font.className} grid min-h-screen bg-neutral-50 text-neutral-900 lg:grid-cols-2`}>
        <aside className="relative hidden flex-col justify-between gap-10 overflow-hidden bg-neutral-950 p-12 text-white lg:flex">
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, 80, 0], y: [0, 50, 0], scale: [1, 1.2, 1] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-violet-600/40 blur-3xl"
          />
          <Link href="/" className="relative text-lg font-bold">SmartDocs AI</Link>
          <div className="relative space-y-8">
            <h2 className="max-w-md text-5xl font-semibold tracking-tight">Your documents, ready to answer</h2>
            <ChatPreview />
          </div>
          <div className="relative grid grid-cols-3 gap-3">
            {CARDS.map(({ icon: Icon, label }) => (
              <motion.div key={label} whileHover={{ y: -8 }} className="group rounded-2xl border border-white/10 bg-white/5 p-4 transition-colors hover:border-violet-400 hover:bg-violet-600/20">
                <Icon className="h-6 w-6 text-violet-400 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-125" />
                <p className="mt-3 font-medium">{label}</p>
              </motion.div>
            ))}
          </div>
        </aside>

        <section className="flex items-center justify-center px-6 py-14">
          <motion.div variants={container} initial="hidden" animate="show" className="w-full max-w-md">
            <Link href="/" className="mb-10 block text-lg font-bold lg:hidden">SmartDocs AI</Link>
            <motion.h1 variants={item} className="text-4xl font-semibold tracking-tight">Create your account</motion.h1>
            <motion.p variants={item} className="mt-3 text-neutral-600">Start asking your documents questions.</motion.p>

            {serverError && (
              <motion.p initial={{ x: 0 }} animate={{ x: [0, -10, 10, -6, 6, 0] }} role="alert" className="mt-6 rounded-xl bg-red-50 p-3.5 text-sm text-red-700">
                {serverError}
              </motion.p>
            )}

            <motion.form variants={container} onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
              <Field id="name" label="Full name" icon={User} error={errors.name?.message}>
                <input id="name" autoComplete="name" placeholder="Your name" aria-invalid={!!errors.name}
                  className={inputClass(!!errors.name)}
                  {...register("name", { required: "Name is required" })} />
              </Field>

              <Field id="email" label="Email" icon={Mail} error={errors.email?.message}>
                <input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email}
                  className={inputClass(!!errors.email)}
                  {...register("email", {
                    required: "Email is required",
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address" },
                  })} />
              </Field>

              <Field id="password" label="Password" icon={Lock} error={errors.password?.message}>
                <input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password"
                  placeholder="At least 6 characters" aria-invalid={!!errors.password}
                  className={inputClass(!!errors.password)}
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 6, message: "Password must be at least 6 characters" },
                  })} />
                <button type="button" onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </Field>

              <AnimatePresence>
                {password && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4].map((n) => (
                        <div key={n} className="h-1.5 flex-1 rounded-full transition-colors duration-500"
                          style={{ backgroundColor: strength >= n ? strengthColor[strength] : "#e5e5e5" }} />
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-neutral-500">Password strength: {strengthLabel[strength]}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button variants={item} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
                type="submit" disabled={loading || success}
                className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-violet-600 py-4 font-semibold text-white transition-shadow hover:shadow-xl hover:shadow-violet-600/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 disabled:opacity-70">
                <span aria-hidden="true" className="absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-white/25 transition-all duration-700 group-hover:left-[120%] motion-reduce:hidden" />
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {success && <CheckCircle2 className="h-5 w-5" />}
                {loading ? "Creating account…" : success ? "Account created" : "Create account"}
              </motion.button>
            </motion.form>

            {/* Divider */}
            <motion.div
              variants={item}
              role="separator"
              aria-label="or sign up with"
              className="my-6 flex items-center gap-4"
            >
              <div className="h-px flex-1 bg-neutral-200" />
              <span className="text-sm text-neutral-500">or sign up with</span>
              <div className="h-px flex-1 bg-neutral-200" />
            </motion.div>

            {/* Google sign up */}
            <motion.div
              variants={item}
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="group relative flex justify-center overflow-hidden rounded-full border border-neutral-200 bg-white px-4 py-3 transition-[border-color,box-shadow] duration-300 hover:border-violet-300 hover:shadow-lg hover:shadow-violet-600/10"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-violet-100/70 transition-all duration-1000 group-hover:left-[120%] motion-reduce:hidden"
              />
              <div className="relative">
                <GoogleSignInButton />
              </div>
            </motion.div>

            <p role="status" className="mt-4 text-center text-sm text-green-700">
              {success && "Taking you to login…"}
            </p>
            <p className="mt-6 text-center text-sm text-neutral-600">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-violet-700 hover:underline">Log in</Link>
            </p>
          </motion.div>
        </section>
      </main>
    </MotionConfig>
  );
}