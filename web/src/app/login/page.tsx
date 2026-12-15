"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  GraduationCap,
  Lock,
  Mail,
  Shield,
  Sparkles,
  UserCheck,
  UserX,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const DEMO_ACCOUNTS = [
  {
    label: "Shihab Shahriar",
    role: "Student · Full-Stack (CSE, 3.88)",
    email: "shihab@nexpath.edu.bd",
    password: "password123",
    badge: "emerald" as const,
    icon: UserCheck,
  },
  {
    label: "Sajib Saha",
    role: "Student · AI / ML Track (CSE, 3.92)",
    email: "sajib@nexpath.edu.bd",
    password: "password123",
    badge: "indigo" as const,
    icon: Sparkles,
  },
  {
    label: "Mehedi Hasan",
    role: "Student · No Predictions Yet (Q26)",
    email: "mehedi@nexpath.edu.bd",
    password: "password123",
    badge: "amber" as const,
    icon: UserCheck,
  },
  {
    label: "Dr. Kamal Uddin",
    role: "Administrator · Analytics & CRUD",
    email: "kamal.admin@nexpath.edu.bd",
    password: "admin",
    badge: "indigo" as const,
    icon: Shield,
  },
  {
    label: "Nabil Chowdhury",
    role: "Inactive Account Test (Blocked 403)",
    email: "nabil@nexpath.edu.bd",
    password: "password123",
    badge: "rose" as const,
    icon: UserX,
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitLogin = async (targetEmail: string, targetPassword: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      const role = data.user?.role;
      router.push(role === "admin" ? "/admin" : "/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitLogin(email, password);
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[var(--background)] px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)] text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-bold">NexPath v3.0</div>
              <div className="text-xs text-[var(--muted-foreground)]">
                Career Path Prediction System
              </div>
            </div>
          </Link>
          <Link href="/register">
            <Button variant="outline" size="sm">
              Create Student Account
            </Button>
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-xl">Sign in to NexPath</CardTitle>
              <CardDescription>
                Access your academic profile, live career matcher, and gap roadmap.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="flex items-start gap-2 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[var(--muted-foreground)]" />
                    <Input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="shihab@nexpath.edu.bd"
                      className="pl-9"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-4 w-4 text-[var(--muted-foreground)]" />
                    <Input
                      id="password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="pl-9"
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Signing in..." : "Sign In"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>

              <p className="mt-4 text-center text-xs text-[var(--muted-foreground)]">
                New student?{" "}
                <Link href="/register" className="font-medium text-[var(--primary)] hover:underline">
                  Register here
                </Link>
              </p>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>One-Click Seeded Demo Accounts</CardTitle>
              <CardDescription>
                Matches the exact accounts seeded in{" "}
                <code className="rounded bg-[var(--muted)] px-1 py-0.5 text-xs">
                  database/02_seed_data.sql
                </code>
                .
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {DEMO_ACCOUNTS.map((acct) => {
                const Icon = acct.icon;
                return (
                  <button
                    key={acct.email}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setEmail(acct.email);
                      setPassword(acct.password);
                      submitLogin(acct.email, acct.password);
                    }}
                    className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--muted)]/30 p-3.5 text-left transition-all hover:border-[var(--primary)] hover:bg-[var(--accent)] cursor-pointer disabled:opacity-50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 font-semibold text-sm">
                        <Icon className="h-4 w-4 text-[var(--primary)]" />
                        <span>{acct.label}</span>
                      </div>
                      <Badge variant={acct.badge}>
                        {acct.email.includes("admin") ? "admin" : acct.badge === "rose" ? "inactive" : "student"}
                      </Badge>
                    </div>
                    <div className="mt-1.5 text-xs text-[var(--muted-foreground)]">
                      {acct.role}
                    </div>
                    <div className="mt-2 font-mono text-[11px] text-[var(--muted-foreground)]">
                      {acct.email} · pw: {acct.password}
                    </div>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
