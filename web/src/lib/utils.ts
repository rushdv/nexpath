import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function deriveSkillLevel(
  score: number
): "Beginner" | "Intermediate" | "Advanced" {
  if (score >= 7.5) return "Advanced";
  if (score >= 4.5) return "Intermediate";
  return "Beginner";
}

export function getAcademicTier(cgpa: number): {
  label: string;
  tone: "emerald" | "indigo" | "amber" | "rose";
} {
  if (cgpa >= 3.8) return { label: "Summa Cum Laude (Elite)", tone: "emerald" };
  if (cgpa >= 3.5) return { label: "Magna Cum Laude (High)", tone: "indigo" };
  if (cgpa >= 3.0) return { label: "Good Standing", tone: "amber" };
  return { label: "Academic Support Needed", tone: "rose" };
}

export function getConfidenceBand(score: number): {
  label: string;
  tone: "emerald" | "indigo" | "amber";
} {
  if (score >= 90) return { label: "Strong Fit (90%+)", tone: "emerald" };
  if (score >= 80) return { label: "Good Fit (80-89%)", tone: "indigo" };
  return { label: "Developing Fit (<80%)", tone: "amber" };
}
