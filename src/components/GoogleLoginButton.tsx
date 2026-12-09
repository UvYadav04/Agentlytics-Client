"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef } from "react";
import { GOOGLE_CLIENT_ID } from "@/lib/config";
import { useGoogleLoginMutation } from "@/lib/api/apiSlice";
import {
  ensureGoogleIdentityInitialized,
  type GoogleCredentialResponse,
} from "@/lib/googleIdentity";

export default function GoogleLoginButton({
  label = "Log in",
  className = "rounded-full bg-accent px-6 py-3 text-white font-medium shadow-card hover:bg-accent-dark transition-colors",
}: {
  label?: string;
  className?: string;
}) {
  const [googleLogin] = useGoogleLoginMutation();
  const buttonRef = useRef<HTMLDivElement>(null);

  const handleCredential = useCallback(
    async (response: GoogleCredentialResponse) => {
      try {
        await googleLogin(response.credential).unwrap();
      } catch (err) {
        console.error("Google login failed", err);
      }
    },
    [googleLogin]
  );

  const initialize = useCallback(() => {
    if (!buttonRef.current) return;
    if (!ensureGoogleIdentityInitialized(handleCredential)) return;
    const width = Math.min(Math.max(buttonRef.current.offsetWidth || 240, 120), 400);
    window.google?.accounts.id.renderButton(buttonRef.current, {
      theme: "outline",
      size: "large",
      width,
    });
  }, [handleCredential]);

  useEffect(() => {
    if (window.google?.accounts?.id) initialize();
  }, [initialize]);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <span className="text-xs text-muted">
        Set NEXT_PUBLIC_GOOGLE_CLIENT_ID to enable sign-in
      </span>
    );
  }

  return (
    <>
      <Script
        id="google-identity-services"
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={initialize}
      />
      <span className="relative inline-flex w-full rounded-full ">
        <button type="button" tabIndex={-1} aria-hidden="true" className={className}>
          {label}
        </button>
        <div
          ref={buttonRef}
          aria-label={label}
          className="gsi-overlay absolute inset-0 h-full w-full cursor-pointer overflow-hidden opacity-0"
        />
      </span>
    </>
  );
}
