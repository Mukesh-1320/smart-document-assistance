"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ReactNode, Suspense, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Layers } from "lucide-react";
import Sidebar, { type User } from "@/components/layout/Sidebar";
import AuthGuard from "@/components/auth/AuthGuard";
import api from "@/lib/axios";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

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

  // The backend clears the httpOnly cookie
  const logout = async () => {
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
      <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#F4F7FB]">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3.5 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-linear-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
              <Layers className="w-4 h-4" />
            </div>
            <span className="text-base font-bold text-slate-900">SmartDocs</span>
          </Link>

          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        {/* Mobile Slide-Over Sidebar */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-40 bg-slate-900/25 backdrop-blur-xs lg:hidden"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
                className="fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-2xl border-r border-slate-200/80 lg:hidden"
              >
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="absolute top-5 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <Suspense fallback={null}>
                  <Sidebar
                    user={user}
                    onLogout={logout}
                    onNavigate={() => setMobileOpen(false)}
                  />
                </Suspense>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Desktop Sticky Sidebar */}
        <aside className="hidden lg:block sticky top-0 h-screen w-64 shrink-0 bg-white/95 backdrop-blur-xl border-r border-slate-200/80 shadow-[4px_0_24px_rgba(15,23,42,0.02)]">
          <Suspense fallback={null}>
            <Sidebar user={user} onLogout={logout} />
          </Suspense>
        </aside>

        {/* Main Content: your Dashboard and Documents pages show here */}
        <main className="flex-1 min-w-0 min-h-screen">{children}</main>
      </div>
    </AuthGuard>
  );
}