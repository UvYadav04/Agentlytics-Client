"use client";

export default function Skeleton({
  className = "",
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`inline-block animate-pulse rounded-md bg-border/70 ${className}`}
    />
  );
}
