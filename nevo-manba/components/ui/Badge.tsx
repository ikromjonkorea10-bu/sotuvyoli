import { cn } from "@/lib/utils";

export default function Badge({
  children,
  tone = "tint",
  className,
}: {
  children: React.ReactNode;
  tone?: "tint" | "muted";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-[3px] text-[11px] font-medium leading-4",
        tone === "tint" ? "bg-tintbg text-nevo-blue" : "bg-slate-100 text-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}
