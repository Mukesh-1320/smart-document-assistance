"use client";

import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { getDocuments } from "@/services/document.service";
import CorbelDashboard from "@/components/dashboard/CorbelDashboard";
import type { DocumentItem, User } from "@/components/dashboard/CorbelPrimitives";

export default function DashboardPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      try {
        const [userRes, docsData] = await Promise.all([
          api.get("/auth/me"),
          getDocuments(),
        ]);

        if (!active) return;

        setUser(userRes.data.user ?? null);
        setDocuments(docsData.documents || []);
      } catch (error) {
        if (!active) return;
        console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchData();

    return () => {
      active = false;
    };
  }, []);

  return (
    <CorbelDashboard
      user={user}
      documents={documents}
      loading={loading}
      defaultPalette="pastel"
      defaultTheme="light"
    />
  );
}