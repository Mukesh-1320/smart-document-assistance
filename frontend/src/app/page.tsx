"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Instrument_Sans } from "next/font/google";
import { useEffect, useState, type PointerEvent } from "react";
import { motion, MotionConfig } from "framer-motion";
import { FileText } from "lucide-react";
import api from "@/lib/axios";

const font = Instrument_Sans({ subsets: ["latin"] });

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600";
const move = "transition-all duration-500 ease-out motion-reduce:transition-none";

// Sample document and scripted answers. No model is called.
const PAGE = [
  "Revenue grew steadily across all three regions.",
  "Rising supply costs are the largest risk to next year’s margin.",
  "The company plans to open a second warehouse in spring.",
  "Customer retention improved after the support changes.",
];

const DEMOS = [
  { q: "What was the biggest risk?", a: "Rising supply costs. The report calls them the largest risk to next year’s margin.", line: 1 },
  { q: "What happens in spring?", a: "The company plans to open a second warehouse.", line: 2 },
  { q: "Did retention change?", a: "Yes. Retention improved after the company changed how it handles support.", line: 3 },
];

const FEATURES = [
  { title: "Upload a PDF", text: "Add a document and it’s ready whenever you are." },
  { title: "Get a summary", text: "Turn forty pages into a few sentences you can use." },
  { title: "Ask questions", text: "Chat with the document and get answers that point to the page." },
];

// Placeholders: list only integrations you really support.
const INTEGRATIONS = ["Google Drive", "Dropbox", "OneDrive", "Slack", "Notion"];

function TryNow() {
  return (
    <Link
      href="/register"
      className={`inline-block rounded-full bg-violet-600 px-9 py-4 font-semibold text-white transition-colors hover:bg-violet-700 ${focus}`}
    >
      Try Now
    </Link>
  );
}

function ChatDemo() {
  const [active, setActive] = useState(0);
  const [count, setCount] = useState(0);
  const demo = DEMOS[active];
  const words = demo.a.split(" ");
  const done = count >= words.length;

  // Adds one word at a time, or shows everything if motion is reduced.
  useEffect(() => {
    if (done) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(
      () => setCount(reduce ? words.length : count + 1),
      reduce ? 0 : 90
    );
    return () => clearTimeout(timer);
  }, [count, done, words.length]);

  return (
    <div className="grid overflow-hidden rounded-3xl border border-neutral-200 bg-white text-left shadow-2xl shadow-neutral-900/5 md:grid-cols-2">
      <div className="border-b border-neutral-200 bg-neutral-50 p-6 md:border-b-0 md:border-r md:p-8">
        <p className="flex items-center gap-2 text-sm text-neutral-500">
          <FileText className="h-4 w-4" />
          annual-report.pdf, page 12 (sample)
        </p>
        <div className="mt-6 space-y-3 leading-7 text-neutral-600">
          {PAGE.map((text, i) => (
            <p
              key={text}
              className={`rounded-lg px-3 py-1 transition-colors duration-500 ${
                done && i === demo.line ? "bg-violet-100 text-violet-950" : ""
              }`}
            >
              {text}
            </p>
          ))}
        </div>
      </div>

      <div className="flex flex-col p-6 md:p-8">
        <p className="ml-auto w-fit rounded-2xl rounded-br-sm bg-neutral-900 px-4 py-3 text-white">
          {demo.q}
        </p>
        <p className="mt-5 min-h-28 flex-1 leading-7" aria-live="polite" aria-busy={!done}>
          {words.slice(0, count).join(" ")}
          {!done && <span className="ml-1 inline-block h-4 w-2 bg-violet-600 align-middle" />}
        </p>
        <div className="flex flex-wrap gap-2 border-t border-neutral-100 pt-4">
          {DEMOS.map((item, i) => (
            <button
              key={item.q}
              type="button"
              aria-pressed={i === active}
              onClick={() => {
                setActive(i);
                setCount(0);
              }}
              className={`rounded-full border border-neutral-200 px-3 py-1.5 text-sm hover:border-violet-600 aria-pressed:border-violet-600 aria-pressed:bg-violet-50 ${focus}`}
            >
              {item.q}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Visual({ index }: { index: number }) {
  // Upload: the file drops into the tray
  if (index === 0) {
    return (
      <div className="relative mx-auto h-full w-32">
        <FileText className={`absolute left-1/2 top-1 h-11 w-11 -translate-x-1/2 -rotate-12 text-violet-600 group-hover:top-12 group-hover:rotate-0 group-focus:top-12 group-focus:rotate-0 ${move}`} />
        <div className={`absolute bottom-2 h-9 w-full rounded-b-2xl border-2 border-t-0 border-dashed border-neutral-300 group-hover:border-solid group-hover:border-violet-600 group-focus:border-violet-600 ${move}`} />
      </div>
    );
  }

  // Summary: many lines condense into three
  if (index === 1) {
    return (
      <div className="flex h-full flex-col justify-center px-6">
        {["w-full", "w-5/6", "w-11/12", "w-3/4", "w-2/3"].map((width, i) => (
          <span
            key={width}
            className={`mt-2 h-2 rounded-full bg-neutral-300 ${width} ${move} ${
              i % 2
                ? "group-hover:mt-0 group-hover:h-0 group-hover:opacity-0 group-focus:mt-0 group-focus:h-0 group-focus:opacity-0"
                : "group-hover:bg-violet-600 group-focus:bg-violet-600"
            }`}
          />
        ))}
      </div>
    );
  }

  // Chat: the answer pops up after the question
  return (
    <div className="flex h-full flex-col justify-center gap-2 px-4 text-sm">
      <span className={`ml-auto rounded-2xl rounded-br-sm bg-neutral-900 px-3 py-1.5 text-white group-hover:-translate-y-1 group-focus:-translate-y-1 ${move}`}>
        What’s the risk?
      </span>
      <span className={`w-fit translate-y-3 scale-90 rounded-2xl rounded-bl-sm bg-violet-600 px-3 py-1.5 text-white opacity-0 delay-150 group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus:translate-y-0 group-focus:scale-100 group-focus:opacity-100 ${move}`}>
        Supply costs.
      </span>
    </div>
  );
}

function FeatureCards() {
  // Keeps the glow under the cursor
  const glow = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - box.top}px`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section className="mx-auto grid max-w-6xl gap-5 px-6 md:grid-cols-3">
        {FEATURES.map(({ title, text }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, delay: i * 0.12 }}
          >
            <div
              tabIndex={0}
              onPointerMove={glow}
              className={`group relative h-full overflow-hidden rounded-3xl border border-neutral-200 bg-white p-7 hover:-translate-y-2 hover:border-violet-300 hover:shadow-2xl hover:shadow-violet-600/15 ${move} ${focus}`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background:
                    "radial-gradient(260px circle at var(--x) var(--y), rgb(124 58 237 / 0.14), transparent 70%)",
                }}
              />
              <div aria-hidden="true" className="relative h-32 rounded-2xl bg-neutral-100/70">
                <Visual index={i} />
              </div>
              <h2 className="relative mt-6 text-xl font-semibold">{title}</h2>
              <p className="relative mt-2 leading-7 text-neutral-600">{text}</p>
            </div>
          </motion.div>
        ))}
      </section>
    </MotionConfig>
  );
}

export default function HomePage() {
 const router = useRouter();

useEffect(() => {
  let active = true;

  api
    .get("/auth/me")
    .then((res) => {
      if (!active) return;
      const role = res.data.user?.role;
      router.replace(role === "admin" ? "/admin/feedback" : "/dashboard");
    })
    .catch(() => {
      // Not logged in (401): stay on the landing page
    });

  return () => {
    active = false;
  };
}, [router]);

  return (
    <main className={`${font.className} min-h-screen bg-white text-neutral-900`}>
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="text-lg font-bold">SmartDocs AI</span>
        <Link href="/login" className={`font-medium text-neutral-600 hover:text-neutral-900 ${focus}`}>
          Sign in
        </Link>
      </header>

      <section className="mx-auto max-w-5xl px-6 pb-24 pt-16 text-center">
        <h1 className="text-5xl font-semibold tracking-tight md:text-7xl">
          Stop reading. Start asking.
        </h1>
        <p className="mx-auto mb-9 mt-6 max-w-xl text-lg leading-8 text-neutral-600">
          Upload a PDF, get a clear summary, then chat with it to find what you need.
        </p>
        <TryNow />
        <div className="mt-16">
          <ChatDemo />
        </div>
      </section>

      <FeatureCards />

      <section className="mx-auto max-w-5xl px-6 py-24 text-center">
        <h2 className="text-2xl font-semibold">Bring documents from your tools</h2>
        <ul className="mt-8 flex flex-wrap justify-center gap-x-10 gap-y-5">
          {INTEGRATIONS.map((tool) => (
            <li key={tool} className="flex items-center gap-2.5 font-medium text-neutral-600">
              <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-200">
                {tool[0]}
              </span>
              {tool}
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-neutral-200 bg-neutral-50 px-6 py-24 text-center">
        <h2 className="mb-8 text-3xl font-semibold tracking-tight md:text-5xl">
          Ask your first question
        </h2>
        <TryNow />
      </section>
    </main>
  );
}