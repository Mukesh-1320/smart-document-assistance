"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  FileText,
  LogOut,
  Layers,
  ChevronRight,
  MessageSquare,
} from "lucide-react";

export interface User {
  name?: string;
  email?: string;
  avatar?: string;
}

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Documents",
    href: "/documents",
    icon: FileText,
  },
  {
    label: "Feedback",
    href: "/feedback",
    icon: MessageSquare,
  },
];

interface SidebarProps {
  user: User | null;
  onLogout: () => void;
  onNavigate?: () => void; // used to close the mobile drawer
}

export default function Sidebar({ user, onLogout, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  const userInitials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div className="flex flex-col h-full justify-between px-4 py-6">
      <div>
        {/* Brand Logo */}
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="group flex items-center gap-3 px-2.5 mb-9"
        >
          <motion.div
            whileHover={{ rotate: -6, scale: 1.05 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className="w-10 h-10 rounded-xl bg-linear-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-600/25 shrink-0"
          >
            <Layers className="w-5 h-5" />
          </motion.div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-tight">
              SmartDocs
            </h1>
            <p className="text-[11px] font-medium text-slate-400 tracking-wide uppercase">
              Workspace
            </p>
          </div>
        </Link>

        {/* Navigation Section */}
        <div className="px-2.5 mb-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Menu
          </span>
        </div>

        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className="relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors group"
              >
                {/* Smooth Sliding Active Pill */}
                {isActive && (
                  <motion.div
                    layoutId="active-nav-pill"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 30,
                    }}
                    className="absolute inset-0 rounded-xl bg-linear-to-r from-blue-50 to-indigo-50/70 border border-blue-100/90 shadow-[0_2px_10px_rgba(37,99,235,0.06)]"
                  />
                )}

                {/* Left Active Accent Bar */}
                {isActive && (
                  <motion.span
                    layoutId="active-nav-indicator"
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 30,
                    }}
                    className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-blue-600"
                  />
                )}

                <span
                  className={`relative z-10 flex items-center gap-3 transition-colors ${
                    isActive
                      ? "text-blue-700 font-semibold"
                      : "text-slate-600 group-hover:text-slate-900"
                  }`}
                >
                  <Icon
                    className={`w-4.5 h-4.5 transition-colors ${
                      isActive
                        ? "text-blue-600"
                        : "text-slate-400 group-hover:text-slate-700"
                    }`}
                  />
                  <span>{item.label}</span>
                </span>

                <ChevronRight
                  className={`relative z-10 w-4 h-4 transition-all duration-200 ${
                    isActive
                      ? "text-blue-500 opacity-100 translate-x-0"
                      : "text-slate-300 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile & Logout */}
      <div className="pt-4 border-t border-slate-100 space-y-2.5">
        {user?.name && (
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50/90 border border-slate-200/60">
            <div className="w-9 h-9 rounded-full bg-linear-to-br from-blue-600 to-indigo-600 text-white text-xs font-semibold flex items-center justify-center shadow-sm shrink-0 overflow-hidden">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={`${user.name || "User"} profile`}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    e.currentTarget.parentElement
                      ?.querySelector("[data-user-initials]")
                      ?.classList.remove("hidden");
                  }}
                />
              ) : null}

              <span data-user-initials className={user.avatar ? "hidden" : ""}>
                {userInitials}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate">
                {user.name}
              </p>
              {user.email && (
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              )}
            </div>
          </div>
        )}

        <motion.button
          onClick={onLogout}
          whileHover={{ x: 2 }}
          whileTap={{ scale: 0.98 }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50/80 border border-transparent hover:border-rose-100 transition-all cursor-pointer"
        >
          <LogOut className="w-4.5 h-4.5" />
          <span>Log out</span>
        </motion.button>
      </div>
    </div>
  );
}
