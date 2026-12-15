"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Database,
  Sparkles,
  Users,
} from "lucide-react";
import type { AdminAnalyticsPayload, PublicStudent } from "@/lib/types";
import { formatDate, getConfidenceBand } from "@/lib/utils";
import { AppShell } from "@/components/app-shell";
import {
  ConfidenceBandsChart,
  DepartmentStatsChart,
} from "@/components/charts/admin-charts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AdminAnalyticsPage() {
  const router = useRouter();
  const [user, setUser] = useState<PublicStudent | null>(null);
  const [data, setData] = useState<AdminAnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetch("/api/auth/me"), fetch("/api/admin/analytics")])
      .then(async ([meRes, aRes]) => {
        if (aRes.status === 401) {
          router.push("/login");
          return;
        }
        if (aRes.status === 403) {
          router.push("/dashboard");
          return;
        }
        const me = await meRes.json();
        setUser(me.user);
        setData(await aRes.json());
      })
      .finally(() => setLoading(false));
  }, [router]);

  if (loading || !data) {
    return (
      <AppShell user={user} dbStatus={null} title="Admin Analytics">
        <div className="h-64 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--card)]" />
      </AppShell>
    );
  }

  return (
    <AppShell
      user={user}
      dbStatus={data.dbStatus}
      title="Administrator Analytics & SQL Telemetry"
      subtitle="Live queries from vw_DepartmentCareerStats, Q16, Q26, Q33, Q45, Q46 & 12-Table Counts"
      actions={
        <div className="flex items-center gap-2">
          <Link href="/admin/students">
            <Button variant="outline" size="sm">
              <Users className="h-4 w-4" />
              Students
            </Button>
          </Link>
          <Link href="/admin/catalog">
            <Button size="sm">
              <BookOpen className="h-4 w-4" />
              Manage Catalog
            </Button>
          </Link>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Top KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Active Students (Q11)</CardDescription>
              <CardTitle className="text-2xl font-bold">
                {data.totals.active_students} / {data.totals.total_students}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-xs text-[var(--muted-foreground)]">
              Avg Student CGPA: {data.totals.avg_cgpa.toFixed(2)}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Saved Predictions</CardDescription>
              <CardTitle className="text-2xl font-bold">
                {data.totals.total_predictions}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-xs text-[var(--muted-foreground)]">
              Mean Match Score: {data.totals.avg_match_score.toFixed(2)}%
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Normalized Career Paths</CardDescription>
              <CardTitle className="text-2xl font-bold">
                {data.totals.total_careers}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-xs text-[var(--muted-foreground)]">
              Across all 3NF skill benchmarks
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Unpredicted Students (Q26)</CardDescription>
              <CardTitle className="text-2xl font-bold">
                {data.totals.unpredicted_students}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-xs text-[var(--muted-foreground)]">
              Active students needing first assessment
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[var(--primary)]" />
                Department Students & Predictions (`vw_DepartmentCareerStats`)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <DepartmentStatsChart data={data.departmentStats} />
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-500" />
                Prediction Confidence Bands (Q46)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ConfidenceBandsChart data={data.confidenceBands} />
              <div className="mt-2 space-y-1">
                {data.confidenceBands.map((b) => (
                  <div
                    key={b.confidence_band}
                    className="flex items-center justify-between text-xs"
                  >
                    <span>{b.confidence_band}</span>
                    <span className="font-semibold">
                      {b.total_predictions} ({b.avg_band_score.toFixed(1)}% avg)
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 12-Table Row Count Audit */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-4 w-4 text-[var(--primary)]" />
              12-Table Schema Row Audit (`NexPathDB`)
            </CardTitle>
            <CardDescription>
              Live row counts matching the 3NF architecture verification query
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {data.tableCounts.map((t) => (
              <div
                key={t.table_name}
                className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--muted)]/30 px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="truncate font-mono text-xs font-semibold">
                    dbo.{t.table_name}
                  </div>
                  <div className="truncate text-[10px] text-[var(--muted-foreground)]">
                    {t.module}
                  </div>
                </div>
                <Badge variant="secondary">{t.total_rows}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Unpredicted Students & Academic Tiers */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Active Students Without Predictions (Q26 LEFT JOIN)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.unpredictedStudents.length === 0 ? (
                <p className="text-sm text-[var(--muted-foreground)]">
                  All active students have generated at least one prediction.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Student</TableHead>
                      <TableHead>Dept</TableHead>
                      <TableHead>Semester</TableHead>
                      <TableHead>CGPA</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.unpredictedStudents.map((s) => (
                      <TableRow key={s.student_id}>
                        <TableCell className="font-mono text-xs">
                          {s.student_code}
                        </TableCell>
                        <TableCell className="font-medium">{s.full_name}</TableCell>
                        <TableCell>{s.dept_code}</TableCell>
                        <TableCell>Sem {s.semester}</TableCell>
                        <TableCell className="font-mono">{s.cgpa.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Academic Standing & Unused Tech (Q45 & Q33)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  Academic Tiers (Q45)
                </div>
                {data.academicTiers.map((t) => (
                  <div
                    key={t.academic_tier}
                    className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-xs"
                  >
                    <span>{t.academic_tier}</span>
                    <Badge variant="outline">{t.student_count} students</Badge>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  Unused Technologies (Q33 NOT IN)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {data.unusedTechnologies.length === 0 ? (
                    <span className="text-xs text-[var(--muted-foreground)]">
                      All catalog technologies have at least 1 learner.
                    </span>
                  ) : (
                    data.unusedTechnologies.map((t) => (
                      <Badge key={t.tech_id} variant="amber">
                        {t.tech_name} ({t.tech_type})
                      </Badge>
                    ))
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Predictions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Predictions Across Campus (Q24)</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Dept</TableHead>
                  <TableHead>Target Career</TableHead>
                  <TableHead>Match</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentPredictions.map((p) => (
                  <TableRow key={p.prediction_id}>
                    <TableCell>
                      <div className="font-medium">{p.full_name}</div>
                      <div className="font-mono text-xs text-[var(--muted-foreground)]">
                        {p.student_code}
                      </div>
                    </TableCell>
                    <TableCell>{p.dept_code}</TableCell>
                    <TableCell className="font-medium">{p.career_name}</TableCell>
                    <TableCell>
                      <Badge variant={getConfidenceBand(p.match_score).tone}>
                        {p.match_score.toFixed(2)}%
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-[var(--muted-foreground)]">
                      {formatDate(p.predicted_at)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
