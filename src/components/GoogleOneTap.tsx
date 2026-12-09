"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef } from "react";
import { GOOGLE_CLIENT_ID } from "@/lib/config";
import { useGetMeQuery, useGoogleLoginMutation } from "@/lib/api/apiSlice";
import {
  ensureGoogleIdentityInitialized,
  type GoogleCredentialResponse,
} from "@/lib/googleIdentity";

export default function GoogleOneTap() {
  const { data: user, isLoading, isFetching, isUninitialized } = useGetMeQuery();
  const [googleLogin] = useGoogleLoginMutation();
  const promptedRef = useRef(false);

  const authLoading = isLoading || isFetching || isUninitialized;

  const handleCredential = useCallback(
    async (response: GoogleCredentialResponse) => {
      try {
        await googleLogin(response.credential).unwrap();
      } catch (err) {
        console.error("Google One Tap login failed", err);
      }
    },
    [googleLogin]
  );

  const maybePrompt = useCallback(() => {
    if (!GOOGLE_CLIENT_ID || authLoading) return;
    if (user) {
      promptedRef.current = false;
      window.google?.accounts?.id?.cancel();
      return;
    }
    if (promptedRef.current) return;
    if (!ensureGoogleIdentityInitialized(handleCredential)) return;

    promptedRef.current = true;
    try {
      window.google?.accounts?.id?.prompt();
    } catch (err) {
      promptedRef.current = false;
      console.error("Google One Tap prompt failed", err);
    }
  }, [authLoading, user, handleCredential]);

  useEffect(() => {
    maybePrompt();
  }, [maybePrompt]);

  useEffect(() => {
    return () => {
      window.google?.accounts?.id?.cancel();
    };
  }, []);

  if (!GOOGLE_CLIENT_ID) return null;

  return (
    <Script
      id="google-identity-services"
      src="https://accounts.google.com/gsi/client"
      strategy="afterInteractive"
      onLoad={maybePrompt}
    />
  );
}
