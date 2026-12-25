"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import CorbelHome from "@/components/home/CorbelHome";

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

  return <CorbelHome />;
}