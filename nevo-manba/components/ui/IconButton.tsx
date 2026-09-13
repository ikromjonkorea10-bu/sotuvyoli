"use client";

import { cn } from "@/lib/utils";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string };

export default function IconButton({ label, className, children, ...rest }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink transition-colors hover:bg-tintbg active:scale-[.96]",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
