"use client";

import { Check } from "lucide-react";
import Sheet from "@/components/ui/Sheet";
import { SORT_OPTIONS, type SortKey } from "@/lib/catalog-client";
import { hapticFeedback } from "@/lib/telegram";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onClose: () => void;
  value: SortKey;
  onChange: (key: SortKey) => void;
};

export default function SortSheet({ open, onClose, value, onChange }: Props) {
  return (
    <Sheet open={open} onClose={onClose} title="Saralash">
      <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
        {SORT_OPTIONS.map((option) => {
          const active = option.key === value;
          return (
            <li key={option.key}>
              <button
                type="button"
                onClick={() => {
                  hapticFeedback();
                  onChange(option.key);
                  onClose();
                }}
                className={cn(
                  "flex min-h-[52px] w-full items-center justify-between px-4 text-left text-[15px] transition-colors",
                  active ? "bg-tintbg font-semibold text-nevo-blue" : "bg-surface text-ink",
                )}
              >
                {option.label}
                {active && <Check size={18} aria-hidden />}
              </button>
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}
