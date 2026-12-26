"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import {
  ChevronRight,
  FileText,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageSquare,
} from "lucide-react";
import {
  EXPO,
  hueFromString,
  initialsOf,
} from "@/components/dashboard/CorbelPrimitives";
import { useCorbelTheme } from "@/components/dashboard/useCorbelTheme";

export interface User {
  name?: string;
  email?: string;
  avatar?: string;
}

interface SidebarProps {
  user: User | null;
  onLogout: () => void | Promise<void>;
  loggingOut?: boolean;
  onNavigate?: () => void;
}

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Documents", href: "/documents", icon: FileText },
  { label: "Feedback", href: "/feedback", icon: MessageSquare },
];

export default function Sidebar({
  user,
  onLogout,
  loggingOut = false,
  onNavigate,
}: SidebarProps) {
  const pathname = usePathname();
  const { theme, palette } = useCorbelTheme();
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.avatar]);

  const userInitials = user?.name ? initialsOf(user.name) : "U";
  const userHue = hueFromString(user?.name || user?.email || "SmartDocs");

  return (
    <aside
      data-theme={theme}
      data-palette={palette}
      className="cb relative flex h-full w-full flex-col justify-between border-r border-(--cb-line) px-4 py-6 transition-colors duration-300"
      style={{
        background: "color-mix(in srgb, var(--cb-surface) 84%, var(--cb-bg))",
      }}
    >
      {/* Top: Brand + Navigation */}
      <div>
        <Link
          href="/dashboard"
          onClick={(e) => {
            if (loggingOut) {
              e.preventDefault();
              return;
            }
            onNavigate?.();
          }}
          className="group mb-8 flex items-center gap-3 rounded-[14px] px-2 py-1 transition-opacity hover:opacity-90"
        >
          <motion.span
            whileHover={loggingOut ? undefined : { rotate: -6, scale: 1.05 }}
            transition={{ duration: 0.35, ease: EXPO }}
            className="grid h-10 w-10 flex-none place-items-center rounded-[13px] bg-(--cb-ocean) text-[#f3f7f8] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] transition-colors duration-300"
          >
            <Layers size={18} aria-hidden="true" />
          </motion.span>
          <div className="min-w-0 leading-[1.2]">
            <h1 className="truncate text-[17px] font-bold tracking-[-0.02em]">
              SmartDocs
            </h1>
            <p className="cb-faint text-[11px] font-semibold uppercase tracking-[0.06em]">
              Workspace
            </p>
          </div>
        </Link>

        <div className="mb-2 px-3">
          <span className="cb-faint text-[11px] font-semibold uppercase tracking-[0.06em]">
            Menu
          </span>
        </div>

        <nav
          aria-label="Primary navigation"
          className={`space-y-1 transition-opacity ${
            loggingOut ? "pointer-events-none opacity-60" : ""
          }`}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                tabIndex={loggingOut ? -1 : undefined}
                onClick={(e) => {
                  if (loggingOut) {
                    e.preventDefault();
                    return;
                  }
                  onNavigate?.();
                }}
                aria-current={isActive ? "page" : undefined}
                className={`group relative flex items-center justify-between rounded-full px-3.5 py-2.5 text-[13.5px] font-semibold transition-colors ${
                  isActive
                    ? "text-[#f3f7f8]"
                    : "cb-muted hover:bg-(--cb-well) hover:text-(--cb-text)"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="cb-sidebar-active-pill"
                    transition={{ duration: 0.45, ease: EXPO }}
                    className="absolute inset-0 rounded-full bg-(--cb-ocean) shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]"
                  />
                )}

                <span className="relative z-10 flex items-center gap-3">
                  <Icon
                    size={17}
                    aria-hidden="true"
                    className={
                      isActive
                        ? "text-[#f3f7f8]"
                        : "cb-faint transition-colors group-hover:text-(--cb-text)"
                    }
                  />
                  <span>{item.label}</span>
                </span>

                <ChevronRight
                  size={15}
                  aria-hidden="true"
                  className={`relative z-10 transition-all duration-200 ${
                    isActive
                      ? "translate-x-0 opacity-85"
                      : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
                  }`}
                />
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom: Profile + Logout */}
      <div className="space-y-2 border-t border-(--cb-line) pt-4">
        {user?.name && (
          <div className="flex items-center gap-3 rounded-[16px] bg-(--cb-well) px-3 py-2.5">
            <span
              className="cb-thumb h-9 w-9 overflow-hidden rounded-full text-xs"
              style={{ ["--h" as string]: String(userHue) } as CSSProperties}
            >
              {user.avatar && !avatarFailed ? (
                <img
                  src={user.avatar}
                  alt={`${user.name} profile`}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                />
              ) : (
                <span>{userInitials}</span>
              )}
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-semibold">
                {user.name}
              </p>
              {user.email && (
                <p className="cb-faint truncate text-xs">{user.email}</p>
              )}
            </div>
          </div>
        )}

        <motion.button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          aria-busy={loggingOut}
          whileHover={loggingOut ? undefined : { x: 2 }}
          whileTap={loggingOut ? undefined : { scale: 0.98 }}
          className={`flex w-full items-center gap-3 rounded-full px-3.5 py-2.5 text-[13.5px] font-semibold transition-colors ${
            loggingOut
              ? "cursor-wait bg-(--cb-down-soft) text-(--cb-down)"
              : "cb-muted cursor-pointer hover:bg-(--cb-down-soft) hover:text-(--cb-down)"
          }`}
        >
          {loggingOut ? (
            <Loader2
              size={16}
              className="shrink-0 animate-spin"
              aria-hidden="true"
            />
          ) : (
            <LogOut size={16} className="shrink-0" aria-hidden="true" />
          )}
          <span>{loggingOut ? "Logging out..." : "Log out"}</span>
        </motion.button>
      </div>
    </aside>
  );
}