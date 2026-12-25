"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { registerUser } from "@/services/auth.service";
import CorbelRegister, {
  type RegisterFormData,
} from "@/components/auth/CorbelRegister";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");
  const redirectTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimer.current !== null) {
        window.clearTimeout(redirectTimer.current);
      }
    };
  }, []);

  const handleRegister = async (data: RegisterFormData) => {
    try {
      setLoading(true);
      setServerError("");
      await registerUser(data);
      setSuccess(true);
      redirectTimer.current = window.setTimeout(() => {
        router.push("/login");
      }, 1300);
      return true;
    } catch (error: unknown) {
      console.warn("Register failed:", error);
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || "Registration failed. Please try again.";
      setServerError(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <CorbelRegister
      loading={loading}
      success={success}
      serverError={serverError}
      onRegister={handleRegister}
    />
  );
}