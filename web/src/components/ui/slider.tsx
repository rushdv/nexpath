import * as React from "react";
import { cn } from "@/lib/utils";

export function Slider({
  value,
  min = 1,
  max = 10,
  step = 0.1,
  onValueChange,
  className,
}: {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onValueChange: (val: number) => void;
  className?: string;
}) {
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onValueChange(parseFloat(e.target.value))}
      className={cn(
        "h-2 w-full cursor-pointer appearance-none rounded-lg bg-[var(--muted)] accent-[var(--primary)]",
        className
      )}
    />
  );
}
