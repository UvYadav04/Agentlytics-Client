"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGetMeQuery } from "@/lib/api/apiSlice";

export function useRedirectIfAuthed(redirectTo = "/workspace"): boolean {
  const router = useRouter();
  const { data: user } = useGetMeQuery();

  useEffect(() => {
    if (user) router.replace(redirectTo);
  }, [user, router, redirectTo]);

  return !!user;
}
