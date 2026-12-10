"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, FileText, Brain, MessageSquare } from "lucide-react";

/* ---------- Scroll reveal wrapper ---------- */
function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`sd-reveal ${shown ? "sd-in" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

const features = [
  {
    no: "01",
    icon: FileText,
    title: "Upload",
    line: "Drop in a PDF. It's filed away safely, ready whenever you are.",
  },
  {
    no: "02",
    icon: Brain,
    title: "Summarise",
    line: "Forty pages become a handful of sentences you can actually use.",
  },
  {
    no: "03",
    icon: MessageSquare,
    title: "Converse",
    line: "Ask your document questions. Get answers that point back to the page.",
  },
];

const marqueeWords = [
  "Contracts",
  "Research papers",
  "Invoices",
  "Lecture notes",
  "Reports",
  "Manuals",
  "Resumes",
  "Case studies",
];

export default function HomePage() {
  const router = useRouter();
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      router.push("/dashboard");
    }
  }, [router]);

  /* soft cursor glow in hero */
  const onMove = (e: React.MouseEvent) => {
    const el = heroRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <main className="sd-root relative min-h-screen overflow-x-hidden bg-[#F3EEE4] text-[#1C1A16]">
      {/* paper grain */}
      <div className="sd-grain pointer-events-none fixed inset-0 z-50" />

      {/* ================= HERO ================= */}
      <section
        ref={heroRef}
        onMouseMove={onMove}
        className="relative px-6 pb-28 pt-16 md:px-12 md:pt-24"
      >
        <div className="sd-glow pointer-events-none absolute inset-0" />
        <div className="sd-blob sd-blob-a" />
        <div className="sd-blob sd-blob-b" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
          {/* left */}
          <div>
            <p className="sd-fade-up mb-8 flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-[#6E675A]">
              <span className="inline-block h-px w-10 bg-[#E4572E]" />
              SmartDocs AI
            </p>

            <h1 className="sd-serif text-[2.9rem] leading-[1.02] md:text-[5.2rem]">
              <span className="sd-line">
                <span className="sd-line-in" style={{ animationDelay: "0.1s" }}>
                  Stop reading.
                </span>
              </span>
              <span className="sd-line">
                <span className="sd-line-in" style={{ animationDelay: "0.25s" }}>
                  Start{" "}
                  <em className="sd-underline relative not-italic text-[#E4572E]">
                    <span className="italic">asking</span>
                  </em>
                  .
                </span>
              </span>
            </h1>

            <p
              className="sd-fade-up mt-8 max-w-md text-lg leading-relaxed text-[#5C564A]"
              style={{ animationDelay: "0.6s" }}
            >
              Upload a PDF, get a clean AI summary, then talk to the document
              like it&apos;s a colleague who has read every page.
            </p>

            <div
              className="sd-fade-up mt-10 flex flex-wrap items-center gap-5"
              style={{ animationDelay: "0.8s" }}
            >
              <Link href="/register" className="sd-btn group">
                <span>Get started</span>
                <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
              <Link href="/login" className="sd-link">
                I already have an account
              </Link>
            </div>
          </div>

          {/* right: animated document + chat */}
          <div
            className="sd-fade-up relative mx-auto h-105 w-full max-w-md"
            style={{ animationDelay: "0.5s" }}
          >
            <div className="sd-page sd-page-3" />
            <div className="sd-page sd-page-2" />

            <div className="sd-page sd-page-1 sd-float">
              <div className="mb-5 flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-[#8C8574]">
                <span>annual-report.pdf</span>
                <span>p. 12</span>
              </div>

              <div className="space-y-2.5">
                <div className="sd-skel" style={{ width: "92%" }} />
                <div className="sd-skel" style={{ width: "78%" }} />
                <div className="sd-skel sd-hl" style={{ width: "88%" }} />
                <div className="sd-skel sd-hl sd-hl-2" style={{ width: "64%" }} />
                <div className="sd-skel" style={{ width: "85%" }} />
                <div className="sd-skel" style={{ width: "50%" }} />
              </div>

              <div className="absolute -bottom-6 -left-8 -right-6 space-y-3">
                <div className="sd-bubble sd-bubble-q" style={{ animationDelay: "1.6s" }}>
                  What was the biggest risk?
                </div>
                <div className="sd-bubble sd-bubble-a" style={{ animationDelay: "2.8s" }}>
                  <span className="sd-type">Supply costs, noted on page 12.</span>
                </div>
              </div>
            </div>

            <div className="sd-stamp">
              <span>AI</span>
              <span>summary</span>
              <span>ready</span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= MARQUEE ================= */}
      <section className="border-y border-[#1C1A16]/10 py-3.5">
        <div className="sd-marquee">
          <div className="sd-marquee-track">
            {[...marqueeWords, ...marqueeWords].map((w, i) => (
              <span
                key={i}
                className="flex items-center gap-8 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.28em] text-[#6E675A]"
              >
                {w}
                <span className="h-1 w-1 rounded-full bg-[#E4572E]" />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section className="px-6 py-28 md:px-12">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <h2 className="sd-serif max-w-2xl text-4xl leading-tight md:text-6xl">
              Three quiet steps between you and{" "}
              <span className="italic text-[#E4572E]">understanding.</span>
            </h2>
          </Reveal>

          <div className="mt-20 divide-y divide-[#1C1A16]/15 border-y border-[#1C1A16]/15">
            {features.map(({ no, icon: Icon, title, line }, i) => (
              <Reveal key={no} delay={i * 120}>
                <div className="group grid cursor-default grid-cols-[auto_1fr] items-center gap-6 py-10 md:grid-cols-[100px_1fr_1.2fr_auto] md:gap-10">
                  <span className="sd-serif text-3xl text-[#B9B09B] transition-colors duration-500 group-hover:text-[#E4572E]">
                    {no}
                  </span>
                  <h3 className="sd-serif text-3xl transition-transform duration-500 group-hover:translate-x-3 md:text-5xl">
                    {title}
                  </h3>
                  <p className="col-span-2 text-[#5C564A] md:col-span-1">{line}</p>
                  <div className="hidden h-14 w-14 items-center justify-center rounded-full border border-[#1C1A16]/20 transition-all duration-500 group-hover:rotate-360 group-hover:border-[#E4572E] group-hover:bg-[#E4572E] group-hover:text-white md:flex">
                    <Icon className="h-6 w-6" />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CLOSING CTA ================= */}
      <section className="px-6 pb-28 md:px-12">
        <Reveal>
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-4xl bg-[#1C1A16] px-8 py-20 text-center text-[#F3EEE4] md:px-20 md:py-28">
            <div className="sd-ring sd-ring-1" />
            <div className="sd-ring sd-ring-2" />

            <h2 className="sd-serif relative text-4xl leading-tight md:text-7xl">
              Your next document
              <br />
              <span className="italic text-[#F2A07F]">is waiting to talk.</span>
            </h2>

            <div className="relative mt-12 flex flex-wrap items-center justify-center gap-6">
              <Link href="/register" className="sd-btn sd-btn-light group">
                <span>Create free account</span>
                <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
              <Link href="/login" className="sd-link sd-link-light">
                Sign in
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}