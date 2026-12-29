import type { HTMLAttributes } from "react";

export type CardProps = HTMLAttributes<HTMLDivElement>;

export function Card({ className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-xl border border-slate-100 bg-white shadow-[0_3px_12px_rgba(36,48,82,.06)] ${className}`}
      {...props}
    />
  );
}
