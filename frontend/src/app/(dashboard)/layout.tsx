"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ReactNode, Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Layers, Menu, Moon, Sun, X } from "lucide-react";
import Sidebar, { type User } from "@/components/layout/Sidebar";
import AuthGuard from "@/components/auth/AuthGuard";
import api from "@/lib/axios";
import { EXPO } from "@/components/dashboard/CorbelPrimitives";
import { useCorbelTheme } from "@/components/dashboard/useCorbelTheme";
import "@/components/dashboard/corbel.css";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const { theme, palette, toggleTheme } = useCorbelTheme();
  const [user, setUser] = useState<User | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Load the current user from the backend (the cookie is sent automatically)
  useEffect(() => {
    let active = true;

    api
      .get("/auth/me")
      .then((res) => {
        if (active) setUser(res.data.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null); // AuthGuard handles the redirect
      });

    return () => {
      active = false;
    };
  }, []);

  // Close mobile drawer on Escape (blocked while logging out)
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loggingOut) setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, loggingOut]);

  // The backend clears the httpOnly cookie
  const logout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);

    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.warn("Logout request failed:", error);
    } finally {
      setUser(null);
      router.replace("/login");
    }
  };

  return (
    <AuthGuard>
      <div
        data-theme={theme}
        data-palette={palette}
        className="cb flex min-h-screen w-full flex-col lg:flex-row"
      >
        {/* Mobile Frosted Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-(--cb-line) bg-(--cb-glass-2) px-4 py-3 backdrop-blur-xl lg:hidden">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2.5 rounded-[12px]"
          >
            <span className="grid h-9 w-9 place-items-center rounded-[11px] bg-(--cb-pill) text-(--cb-on-pill)">
              <Layers size={16} aria-hidden="true" />
            </span>
            <span className="text-[16px] font-bold tracking-[-0.02em]">
              SmartDocs
            </span>
          </Link>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => toggleTheme(e.currentTarget)}
              aria-label={
                theme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              className="cb-btn h-9 w-9 p-0"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              className="cb-btn h-9 w-9 p-0"
            >
              <Menu size={17} />
            </button>
          </div>
        </header>

        {/* Mobile Corbel Floating Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                onClick={() => {
                  if (!loggingOut) setMobileOpen(false);
                }}
                className="fixed inset-0 z-40 bg-[rgba(14,24,32,.32)] backdrop-blur-[6px] [.cb[data-theme=dark]_&]:bg-black/60 lg:hidden"
              />
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Navigation menu"
                initial={{ x: "-105%" }}
                animate={{ x: 0 }}
                exit={{ x: "-105%" }}
                transition={{ duration: 0.45, ease: EXPO }}
                className="cb-float fixed bottom-2.5 left-2.5 top-2.5 z-50 w-[min(288px,calc(100vw-20px))] overflow-hidden rounded-[26px] lg:hidden"
              >
                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={() => {
                    if (!loggingOut) setMobileOpen(false);
                  }}
                  aria-label="Close menu"
                  className="cb-muted absolute right-3.5 top-5 z-20 grid h-8 w-8 place-items-center rounded-full transition-colors hover:bg-(--cb-well) hover:text-(--cb-text) disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
                >
                  <X size={17} aria-hidden="true" />
                </button>
                <Suspense fallback={null}>
                  <Sidebar
                    user={user}
                    onLogout={logout}
                    loggingOut={loggingOut}
                    onNavigate={() => {
                      if (!loggingOut) setMobileOpen(false);
                    }}
                  />
                </Suspense>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Desktop Sticky Sidebar Rail */}
        <div className="sticky top-0 z-20 hidden h-screen w-64 shrink-0 lg:block">
          <Suspense fallback={null}>
            <Sidebar
              user={user}
              onLogout={logout}
              loggingOut={loggingOut}
            />
          </Suspense>
        </div>

        {/* Main Content */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </AuthGuard>
  );
}