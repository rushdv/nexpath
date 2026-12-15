import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Compass,
  Database,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { getHealthStatus, getPublicStudentById } from "@/lib/db/repository";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [health, session] = await Promise.all([getHealthStatus(), getSession()]);
  const user = session ? await getPublicStudentById(session.studentId) : null;

  const countMap = new Map(
    health.tableCounts.map((t) => [t.table_name, t.total_rows])
  );

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Top Navbar */}
      <header className="border-b border-[var(--border)] bg-[var(--card)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)] text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight">NexPath</span>
              <span className="ml-2 rounded-md bg-[var(--secondary)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--secondary-foreground)]">
                v3.0
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Badge variant={health.dbStatus.connected ? "emerald" : "indigo"}>
              <Database className="mr-1 h-3 w-3" />
              {health.dbStatus.connected
                ? "MS SQL Server 2022 · Live"
                : "12-Table Seeded Demo"}
            </Badge>
            <Link href="/careers">
              <Button variant="ghost" size="sm">
                Careers
              </Button>
            </Link>
            {user ? (
              <Link href={user.role === "admin" ? "/admin" : "/dashboard"}>
                <Button size="sm">
                  Open Workspace
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="outline" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-6 lg:col-span-7">
            <Badge variant="secondary" className="px-3 py-1">
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              12-Table 3NF Microsoft SQL Server 2022 Architecture
            </Badge>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Data-Driven Career Path Prediction &{" "}
              <span className="text-[var(--primary)]">Skill Gap Analytics</span>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
              NexPath connects academic transcripts, verified skill proficiencies,
              and tech-stack experience to a live weighted career matching engine—generating
              actionable gap breakdowns and curated learning roadmaps.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href={user ? "/dashboard" : "/login"}>
                <Button size="lg">
                  {user ? "Go to Dashboard" : "Launch Interactive Demo"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/careers">
                <Button variant="outline" size="lg">
                  <Briefcase className="h-4 w-4" />
                  Explore {countMap.get("Career_Paths") ?? 15} Career Paths
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="ghost" size="lg">
                  Student Registration
                </Button>
              </Link>
            </div>
          </div>

          {/* Live Schema KPI Card */}
          <div className="lg:col-span-5">
            <Card className="border-[var(--border)] shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Live 3NF Database Snapshot</span>
                  <Badge variant="emerald">12 Tables</Badge>
                </CardTitle>
                <CardDescription>
                  Real-time row counts across all 3 normalized schema modules
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/40 p-3">
                  <div className="text-2xl font-bold">
                    {countMap.get("Students") ?? 15}
                  </div>
                  <div className="text-xs text-[var(--muted-foreground)]">
                    Students & Admins
                  </div>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/40 p-3">
                  <div className="text-2xl font-bold">
                    {countMap.get("Career_Paths") ?? 15}
                  </div>
                  <div className="text-xs text-[var(--muted-foreground)]">
                    Normalized Careers
                  </div>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/40 p-3">
                  <div className="text-2xl font-bold">
                    {countMap.get("Skills") ?? 12} / {countMap.get("Technologies") ?? 15}
                  </div>
                  <div className="text-xs text-[var(--muted-foreground)]">
                    Skills & Tech Stack
                  </div>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/40 p-3">
                  <div className="text-2xl font-bold">
                    {countMap.get("Predictions") ?? 15}
                  </div>
                  <div className="text-xs text-[var(--muted-foreground)]">
                    Saved AI Predictions
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 3 Modules Overview */}
      <section className="border-t border-[var(--border)] bg-[var(--card)]/60 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 space-y-2">
            <h2 className="text-2xl font-bold tracking-tight">
              Three Normalized Relational Modules
            </h2>
            <p className="text-sm text-[var(--muted-foreground)]">
              Every page in NexPath directly reads and updates the 12-table 3NF schema.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <Card>
              <CardHeader>
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                  <Layers className="h-5 w-5" />
                </div>
                <CardTitle>Module 1: Student & Academic Profile</CardTitle>
                <CardDescription>
                  `Departments`, `Students`, `Courses`, `Student_Courses`
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-[var(--muted-foreground)]">
                Tracks CGPA, semester standing, completed vs in-progress coursework,
                credit totals, and soft-delete activation controls.
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Compass className="h-5 w-5" />
                </div>
                <CardTitle>Module 2: Skills & Tech Stack</CardTitle>
                <CardDescription>
                  `Skills`, `Student_Skills`, `Technologies`, `Student_Technologies`
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-[var(--muted-foreground)]">
                Replaces 43 flat columns from legacy v2 with normalized M:N junction
                tables, interactive proficiency sliders (1–10), and years of tool usage.
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <CardTitle>Module 3: Careers, Predictions & Roadmaps</CardTitle>
                <CardDescription>
                  `Career_Paths`, `Career_Skill_Requirements`, `Predictions`, `Learning_Resources`
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-[var(--muted-foreground)]">
                Executes live weighted compatibility scoring (Q44), stores AI career
                summaries, and maps detected skill gaps to curated study resources.
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--border)] py-6 text-center text-xs text-[var(--muted-foreground)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <span>NexPath v3.0 · Database-First Career Path Prediction System</span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            MS SQL Server 2022 + Next.js TypeScript
          </span>
        </div>
      </footer>
    </div>
  );
}
