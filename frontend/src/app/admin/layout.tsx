"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

import api from "@/lib/axios";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const verifyAdmin = async () => {
      try {
        // The httpOnly cookie is sent automatically (withCredentials)
        const response = await api.get("/auth/me");

        if (!active) return;

        if (response.data.user?.role === "admin") {
          setAuthorized(true);
        } else {
          router.replace("/");
        }
      } catch (error) {
        if (!active) return;

        if (
          !axios.isAxiosError(error) ||
          error.response?.status !== 401
        ) {
          console.error("Admin verification failed:", error);
        }

        if (
          axios.isAxiosError(error) &&
          error.response?.status === 401
        ) {
          router.replace("/login");
        } else {
          router.replace("/");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    verifyAdmin();

    return () => {
      active = false;
    };
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-slate-500">Verifying admin access...</p>
      </div>
    );
  }

  if (!authorized) {
    return null;
  }

  return <>{children}</>;
}