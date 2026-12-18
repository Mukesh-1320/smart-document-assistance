"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

import api from "@/lib/axios";

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: ("admin" | "user")[]; // optional, so existing usages still work
}

export default function AuthGuard({
  children,
  allowedRoles,
}: AuthGuardProps) {
  const router = useRouter();

  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;

    const verifyUser = async () => {
      try {
        // The httpOnly cookie is sent automatically (withCredentials)
        const res = await api.get("/auth/me");
        if (!active) return;

        const role = res.data.user?.role;

        if (allowedRoles && !allowedRoles.includes(role)) {
          router.replace(role === "admin" ? "/admin/feedback" : "/dashboard");
          return;
        }

        setAuthorized(true);
      } catch (error) {
        if (!active) return;

        if (
          !axios.isAxiosError(error) ||
          error.response?.status !== 401
        ) {
          console.error("Authentication check failed:", error);
        }

        router.replace("/login");
      } finally {
        if (active) {
          setChecking(false);
        }
      }
    };

    verifyUser();

    return () => {
      active = false;
    };
  }, [router, allowedRoles]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-slate-500">Verifying authentication...</p>
      </div>
    );
  }

  if (!authorized) {
    return null;
  }

  return <>{children}</>;
}