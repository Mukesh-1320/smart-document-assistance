"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { logoutUser } from "@/services/auth.service";
import {
  getAllFeedback,
  updateFeedbackStatus,
} from "@/services/feedback.service";
import CorbelAdminFeedback, {
  type AdminToast,
  type FeedbackItem,
  type FeedbackStatus,
} from "@/components/admin/CorbelAdminFeedback";

export default function FeedbackAdminPage() {
  const router = useRouter();
  const toastTimerRef = useRef<number | null>(null);

  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [toast, setToast] = useState<AdminToast | null>(null);

  const showToast = useCallback((type: "success" | "error", message: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), type, message });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3500);
  }, []);

  const loadFeedback = useCallback(
    async (silent = false) => {
      try {
        if (silent) setRefreshing(true);
        else setLoading(true);
        setLoadError("");
        const data = await getAllFeedback();
        setFeedback(data.feedback || []);
      } catch (err) {
        console.error(err);
        if (silent) {
          showToast("error", "Could not refresh feedback. Try again.");
        } else {
          setLoadError(
            "Feedback could not be loaded. Check your connection and try again."
          );
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadFeedback(false);
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [loadFeedback]);

  const handleStatusChange = async (id: string, status: FeedbackStatus) => {
    const previous = feedback;
    setUpdatingId(id);
    setFeedback((prev) =>
      prev.map((item) => (item._id === id ? { ...item, status } : item))
    );

    try {
      await updateFeedbackStatus(id, status);
      showToast("success", `Marked as ${status}`);
    } catch (err) {
      console.error(err);
      setFeedback(previous);
      showToast("error", "The status could not be updated. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);

    try {
      await logoutUser();
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
      showToast("error", "Unable to log out. Please try again.");
    }
  };

  return (
    <CorbelAdminFeedback
      feedback={feedback}
      loading={loading}
      refreshing={refreshing}
      loadError={loadError}
      updatingId={updatingId}
      loggingOut={loggingOut}
      toast={toast}
      onDismissToast={() => setToast(null)}
      onRefresh={() => loadFeedback(feedback.length > 0)}
      onStatusChange={handleStatusChange}
      onLogout={handleLogout}
    />
  );
}