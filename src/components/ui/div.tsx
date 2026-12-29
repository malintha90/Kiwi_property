import type { HTMLAttributes } from "react";

export type DivProps = HTMLAttributes<HTMLDivElement>;

export function Div({ className = "", ...props }: DivProps) {
  return <div className={className} {...props} />;
}
