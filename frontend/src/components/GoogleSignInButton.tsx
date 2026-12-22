"use client";

import { useRef, useState } from "react";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { googleLoginUser } from "@/services/auth.service";

type GoogleResponse = {
  credential: string;
};

type GoogleAPI = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: GoogleResponse) => void;
      }) => void;

      renderButton: (
        element: HTMLElement,
        options: {
          theme: string;
          size: string;
          text: string;
        }
      ) => void;
    };
  };
};

export default function GoogleSignInButton() {
  const router = useRouter();
  const buttonRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  const [error, setError] = useState("");

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const initializeGoogle = () => {
    const google = (
      window as Window & { google?: GoogleAPI }
    ).google;

    if (
      !google ||
      !buttonRef.current ||
      !clientId ||
      initialized.current
    ) {
      return;
    }

    initialized.current = true;

    google.accounts.id.initialize({
      client_id: clientId,

      callback: async (response) => {
        try {
          setError("");

          const data = await googleLoginUser(
            response.credential
          );

          router.replace(
            data.user.role === "admin"
              ? "/admin/feedback"
              : "/dashboard"
          );

          router.refresh();
        } catch {
          setError(
            "Google sign-in failed. Please try again."
          );
        }
      },
    });

    google.accounts.id.renderButton(buttonRef.current, {
      theme: "outline",
      size: "large",
      text: "continue_with",
    });
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={initializeGoogle}
      />

      <div ref={buttonRef} />

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}