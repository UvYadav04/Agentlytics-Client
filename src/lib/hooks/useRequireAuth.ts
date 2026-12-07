"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGetMeQuery } from "@/lib/api/apiSlice";

export function useRequireAuth(redirectTo?: string): boolean {
  const router = useRouter();
  const { data: user, isLoading, isFetching, isUninitialized } = useGetMeQuery();
  const pending = isLoading || isFetching || isUninitialized;

  useEffect(() => {
    if (pending || user) return;
    if (redirectTo) {
      router.replace(redirectTo);
      return;
    }
    const current =
      typeof window !== "undefined" ? `${window.location.pathname}${window.location.search}` : "";
    const target =
      current && current !== "/" && current !== "/login"
        ? `/login?next=${encodeURIComponent(current)}`
        : "/login";
    router.replace(target);
  }, [user, pending, router, redirectTo]);

  return pending || !!user;
}
