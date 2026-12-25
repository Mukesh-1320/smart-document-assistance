"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { loginUser } from "@/services/auth.service";
import api from "@/lib/axios";
import CorbelLogin, {
  type LoginFormData,
} from "@/components/auth/CorbelLogin";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");
  const [redirectLabel, setRedirectLabel] = useState(
    "Opening your dashboard…"
  );
  const redirectTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimer.current !== null) {
        window.clearTimeout(redirectTimer.current);
      }
    };
  }, []);

  const handleLogin = async (data: LoginFormData) => {
    try {
      setLoading(true);
      setServerError("");

      // Step 1: Login. The backend sets the httpOnly cookie.
      await loginUser(data);

      // Step 2: Get the current user. The cookie is sent automatically.
      const userResponse = await api.get("/auth/me");
      const role = userResponse.data.user?.role;

      // Step 3: Allow only recognized roles
      if (role !== "admin" && role !== "user") {
        throw new Error("Unable to verify account role");
      }

      // Step 4: Redirect according to role
      const isAdmin = role === "admin";
      setRedirectLabel(
        isAdmin ? "Opening admin panel…" : "Opening your dashboard…"
      );
      setSuccess(true);

      redirectTimer.current = window.setTimeout(() => {
        router.replace(isAdmin ? "/admin/feedback" : "/dashboard");
      }, 800);
    } catch (error: unknown) {
      console.warn("Login failed:", error);
      setSuccess(false);
      const err = error as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setServerError(
        err?.response?.data?.message ||
          err?.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <CorbelLogin
      loading={loading}
      success={success}
      serverError={serverError}
      redirectLabel={redirectLabel}
      onLogin={handleLogin}
    />
  );
}