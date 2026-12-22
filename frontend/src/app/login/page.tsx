"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Instrument_Sans } from "next/font/google";
import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  CheckCircle2, Eye, EyeOff, FileText, Loader2, Lock, Mail,
  MessageSquare, ShieldCheck, type LucideIcon,
} from "lucide-react";
import { loginUser } from "@/services/auth.service";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import api from "@/lib/axios";



const font = Instrument_Sans({ subsets: ["latin"] });

type LoginFormData = { email: string; password: string };

const container = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
const item = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } };

const HIGHLIGHTS = [
  { icon: FileText, title: "Pick up where you left off", text: "Your PDFs and summaries are saved in your workspace." },
  { icon: MessageSquare, title: "Ask a new question", text: "Chat with any document you’ve uploaded before." },
  { icon: ShieldCheck, title: "Keep it private", text: "Your documents stay in your own account." },
];

const REPLY = "Welcome back. Log in and ask me anything about the documents in your workspace.".split(" ");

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

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>();

const onSubmit = async (data: LoginFormData) => {
  try {
    setLoading(true);
    setServerError("");

    // Step 1: Login. The backend sets the httpOnly cookie.
    await loginUser(data);

    // Step 2: Get the current user. The cookie is sent automatically.
    const userResponse = await api.get("/auth/me");
    const role = userResponse.data.user?.role;

    // Step 3: Allow only recognized roles
    if (role !== "admin" && role !== "user") {
      throw new Error("Unable to verify account role");
    }

    // Step 4: Redirect according to role
    setSuccess(true);
    const redirectPath = role === "admin" ? "/admin/feedback" : "/dashboard";

    setTimeout(() => {
      router.replace(redirectPath);
    }, 800);
  } catch (error: any) {
    console.warn("Login failed:", error);
    setSuccess(false);
    setServerError(
      error?.response?.data?.message ||
        error?.message ||
        "Login failed. Please try again."
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <MotionConfig reducedMotion="user">
      <main className={`${font.className} grid min-h-screen bg-neutral-50 text-neutral-900 lg:grid-cols-2`}>
        <section className="flex items-center justify-center px-6 py-14">
          <motion.div variants={container} initial="hidden" animate="show" className="w-full max-w-md">
            <Link href="/" className="mb-12 block text-lg font-bold">SmartDocs AI</Link>
            <motion.h1 variants={item} className="text-4xl font-semibold tracking-tight">Log in to your workspace</motion.h1>
            <motion.p variants={item} className="mt-3 text-neutral-600">Enter your details to open your documents.</motion.p>

            {serverError && (
              <motion.p initial={{ x: 0 }} animate={{ x: [0, -10, 10, -6, 6, 0] }} role="alert" className="mt-6 rounded-xl bg-red-50 p-3.5 text-sm text-red-700">
                {serverError}
              </motion.p>
            )}

            <motion.form variants={container} onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
              <Field id="email" label="Email" icon={Mail} error={errors.email?.message}>
                <input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email}
                  className={inputClass(!!errors.email)}
                  {...register("email", {
                    required: "Email is required",
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address" },
                  })} />
              </Field>

              <Field id="password" label="Password" icon={Lock} error={errors.password?.message}>
                <input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password"
                  placeholder="Enter your password" aria-invalid={!!errors.password}
                  className={inputClass(!!errors.password)}
                  {...register("password", { required: "Password is required" })} />
                <button type="button" onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </Field>

              <motion.button variants={item} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
                type="submit" disabled={loading || success}
                className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-violet-600 py-4 font-semibold text-white transition-shadow hover:shadow-xl hover:shadow-violet-600/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 disabled:opacity-70">
                <span aria-hidden="true" className="absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-white/25 transition-all duration-700 group-hover:left-[120%] motion-reduce:hidden" />
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {success && <CheckCircle2 className="h-5 w-5" />}
                {loading ? "Logging in…" : success ? "Logged in" : "Log in"}
              </motion.button>
            </motion.form>

            <p role="status" className="mt-4 text-center text-sm text-green-700">
              {success && "Opening your dashboard…"}
            </p>
            <p className="mt-6 text-center text-sm text-neutral-600">
              Don’t have an account?{" "}
              <Link href="/register" className="font-semibold text-violet-700 hover:underline">Register</Link>
            </p>

            <div className="my-6 flex items-center gap-4">
  <div className="h-px flex-1 bg-slate-200" />

  <span className="text-sm text-slate-400">
    OR
  </span>

  <div className="h-px flex-1 bg-slate-200" />
</div>

<GoogleSignInButton />
          </motion.div>
        </section>

        <aside className="relative hidden flex-col justify-center gap-10 overflow-hidden bg-neutral-950 p-12 text-white lg:flex xl:p-16">
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, -80, 0], y: [0, 60, 0], scale: [1, 1.2, 1] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-violet-600/40 blur-3xl"
          />

          <h2 className="relative max-w-md text-5xl font-semibold tracking-tight">Your documents are waiting</h2>

          <motion.p
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.1, delayChildren: 0.6 } } }}
            className="relative max-w-md rounded-2xl rounded-bl-sm border border-white/10 bg-white/10 p-5 leading-7 backdrop-blur-xl"
          >
            {REPLY.map((word, i) => (
              <motion.span key={i} variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}>
                {word}{" "}
              </motion.span>
            ))}
          </motion.p>

          <motion.ul variants={container} initial="hidden" animate="show" className="relative space-y-3">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <motion.li key={title} variants={item}>
                <div className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition-all duration-300 hover:translate-x-3 hover:border-violet-400 hover:bg-violet-600/20 motion-reduce:hover:translate-x-0">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/10 transition-all duration-300 group-hover:rotate-12 group-hover:bg-violet-600 motion-reduce:group-hover:rotate-0">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-semibold">{title}</span>
                    <span className="text-sm text-neutral-400">{text}</span>
                  </span>
                </div>
              </motion.li>
            ))}
          </motion.ul>
        </aside>
        
      </main>
      
    </MotionConfig>
  );
}