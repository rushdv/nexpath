"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Cpu,
  FileText,
  GraduationCap,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type { StudentDashboardPayload } from "@/lib/types";
import {
  formatCurrency,
  formatDate,
  getAcademicTier,
  getConfidenceBand,
} from "@/lib/utils";
import { AppShell } from "@/components/app-shell";
import { SkillGapChart } from "@/components/charts/skill-gap-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<StudentDashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingCareerId, setSavingCareerId] = useState<number | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch("/api/student/dashboard");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) throw new Error("Failed to load dashboard");
      const json = (await res.json()) as StudentDashboardPayload;
      setData(json);
    } catch {
      setBanner("Could not load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    fetch("/api/student/dashboard")
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        if (!res.ok) throw new Error("Failed to load dashboard");
        const json = (await res.json()) as StudentDashboardPayload;
        if (active) setData(json);
      })
      .catch(() => {
        if (active) setBanner("Could not load dashboard data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleSavePrediction = async (careerId: number) => {
    setSavingCareerId(careerId);
    setBanner(null);
    try {
      const res = await fetch("/api/predictions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ career_id: careerId }),
      });
      const json = await res.json();
      if (!res.ok) {
        setBanner(json.error || "Could not save prediction.");
        return;
      }
      setBanner(
        `Saved prediction for ${json.prediction.career_name} (${json.prediction.match_score.toFixed(
          2
        )}%)!`
      );
      await loadDashboard();
    } finally {
      setSavingCareerId(null);
    }
  };

  if (loading || !data) {
    return (
      <AppShell
        user={null}
        dbStatus={null}
        title="Student Dashboard"
        subtitle="Loading your 3NF career analytics..."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--card)]"
            />
          ))}
        </div>
      </AppShell>
    );
  }

  const { student, dbStatus, courses, completedCredits, skills, technologies, predictions, liveMatches, topGaps } =
    data;
  const tier = getAcademicTier(student.cgpa);
  const bestPrediction =
    predictions.length > 0
      ? predictions.reduce((a, b) => (a.match_score >= b.match_score ? a : b))
      : null;

  const chartData = topGaps.map((g) => ({
    name: g.skill_name.length > 18 ? g.skill_name.slice(0, 17) + "…" : g.skill_name,
    current: g.current_score,
    required: g.required_score,
  }));

  return (
    <AppShell
      user={student}
      dbStatus={dbStatus}
      title={`Welcome back, ${student.full_name}`}
      subtitle={`${student.student_code} · ${student.dept_name} · Semester ${student.semester}`}
      actions={
        <div className="flex items-center gap-2">
          <Link href="/profile">
            <Button variant="outline" size="sm">
              Update Skills
            </Button>
          </Link>
          <Link href="/report">
            <Button size="sm">
              <FileText className="h-4 w-4" />
              Career Report
            </Button>
          </Link>
        </div>
      }
    >
      <div className="space-y-6">
        {banner && (
          <div className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {banner}
            </span>
            <button
              type="button"
              className="text-xs underline cursor-pointer"
              onClick={() => setBanner(null)}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center justify-between">
                <span>Academic CGPA</span>
                <GraduationCap className="h-4 w-4 text-[var(--primary)]" />
              </CardDescription>
              <CardTitle className="text-2xl font-bold">
                {student.cgpa.toFixed(2)} / 4.00
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between pt-0">
              <Badge variant={tier.tone}>{tier.label}</Badge>
              <span className="text-xs text-[var(--muted-foreground)]">
                {completedCredits} cr done
              </span>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center justify-between">
                <span>Skills Assessed</span>
                <Award className="h-4 w-4 text-emerald-500" />
              </CardDescription>
              <CardTitle className="text-2xl font-bold">
                {skills.length} / 12
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-xs text-[var(--muted-foreground)]">
              Avg proficiency:{" "}
              <span className="font-semibold text-[var(--foreground)]">
                {skills.length > 0
                  ? (
                      skills.reduce((a, b) => a + b.proficiency_score, 0) /
                      skills.length
                    ).toFixed(2)
                  : "0.00"}
              </span>{" "}
              / 10 · {courses.length} courses
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center justify-between">
                <span>Tech Stack</span>
                <Cpu className="h-4 w-4 text-amber-500" />
              </CardDescription>
              <CardTitle className="text-2xl font-bold">
                {technologies.length} Tools
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-xs text-[var(--muted-foreground)] truncate">
              {technologies.length > 0
                ? technologies
                    .slice(0, 3)
                    .map((t) => t.tech_name)
                    .join(", ")
                : "Add your languages & tools in Profile"}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center justify-between">
                <span>Best Career Match</span>
                <TrendingUp className="h-4 w-4 text-[var(--primary)]" />
              </CardDescription>
              <CardTitle className="text-2xl font-bold">
                {bestPrediction
                  ? `${bestPrediction.match_score.toFixed(1)}%`
                  : `${liveMatches[0]?.computed_match_pct.toFixed(1) ?? "0.0"}%`}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-xs text-[var(--muted-foreground)] truncate">
              {bestPrediction
                ? `Saved: ${bestPrediction.career_name}`
                : `Live top: ${liveMatches[0]?.career_name ?? "—"}`}
            </CardContent>
          </Card>
        </div>

        {/* Chart + Top 5 Live Matches */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle>Skill Benchmark Comparison</CardTitle>
              <CardDescription>
                Your current scores vs required benchmarks for{" "}
                <span className="font-semibold text-[var(--foreground)]">
                  {predictions[0]?.career_name ?? liveMatches[0]?.career_name}
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SkillGapChart data={chartData} />
              <div className="mt-3 flex justify-end">
                <Link href="/roadmap">
                  <Button variant="outline" size="sm">
                    <Compass className="h-4 w-4" />
                    Open Full Gap Roadmap
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-6">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Top 5 Live Career Matches (Q44 Engine)</CardTitle>
                <CardDescription>
                  Computed dynamically from your current `Student_Skills`
                </CardDescription>
              </div>
              <Link href="/predict">
                <Button variant="ghost" size="sm">
                  All 15 <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-3">
              {liveMatches.slice(0, 5).map((match) => (
                <div
                  key={match.career_id}
                  className="rounded-xl border border-[var(--border)] p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-sm">
                        {match.career_name}
                      </div>
                      <div className="text-xs text-[var(--muted-foreground)]">
                        {match.domain} · {formatCurrency(match.avg_salary_usd)}/yr ·{" "}
                        {match.met_count}/{match.total_req_count} benchmarks met
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getConfidenceBand(match.computed_match_pct).tone}>
                        {match.computed_match_pct.toFixed(1)}%
                      </Badge>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={savingCareerId === match.career_id}
                        onClick={() => handleSavePrediction(match.career_id)}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {savingCareerId === match.career_id ? "Saving..." : "Save"}
                      </Button>
                    </div>
                  </div>
                  <Progress value={match.computed_match_pct} className="mt-2.5" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Saved Prediction History */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Saved Prediction History</CardTitle>
              <CardDescription>
                Persisted records in `dbo.Predictions` with AI-generated summaries
              </CardDescription>
            </div>
            <Link href="/predict">
              <Button size="sm">
                <Sparkles className="h-4 w-4" />
                Run New Prediction
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {predictions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border)] p-8 text-center">
                <p className="text-sm font-medium">
                  No career predictions saved yet for your account.
                </p>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  Click &quot;Save&quot; on any top live match above or open the Career
                  Predictor to generate your first roadmap.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {predictions.map((pred) => {
                  const band = getConfidenceBand(pred.match_score);
                  return (
                    <div
                      key={pred.prediction_id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border)] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold">{pred.career_name}</span>
                          <Badge variant={band.tone}>
                            {pred.match_score.toFixed(2)}% · {band.label}
                          </Badge>
                          <span className="text-xs text-[var(--muted-foreground)]">
                            {formatDate(pred.predicted_at)}
                          </span>
                        </div>
                        <p className="text-sm text-[var(--muted-foreground)]">
                          {pred.ai_summary}
                        </p>
                      </div>
                      <Link
                        href={`/roadmap?predictionId=${pred.prediction_id}`}
                        className="shrink-0"
                      >
                        <Button variant="outline" size="sm">
                          View Gap Roadmap
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
