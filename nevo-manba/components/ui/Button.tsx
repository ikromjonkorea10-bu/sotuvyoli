"use client";

import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[.98] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-nevo-blue text-white shadow-card hover:bg-blue-700",
  secondary: "bg-surface text-ink border border-line hover:bg-tintbg",
  ghost: "text-nevo-blue hover:bg-tintbg",
};

const sizes: Record<Size, string> = {
  md: "min-h-[44px] px-4 text-[15px]",
  lg: "min-h-[52px] px-5 text-[16px]",
};

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export default function Button({ variant = "primary", size = "md", className, ...rest }: Props) {
  return <button className={cn(base, variants[variant], sizes[size], className)} {...rest} />;
}

export const buttonClass = (variant: Variant = "primary", size: Size = "md", extra?: string) =>
  cn(base, variants[variant], sizes[size], extra);
