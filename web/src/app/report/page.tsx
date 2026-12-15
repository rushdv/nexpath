"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Printer } from "lucide-react";
import type { RoadmapPayload, StudentDashboardPayload } from "@/lib/types";
import {
  formatCurrency,
  formatDate,
  getAcademicTier,
  getConfidenceBand,
} from "@/lib/utils";
import { AppShell } from "@/components/app-shell";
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

export default function ReportPage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<StudentDashboardPayload | null>(null);
  const [roadmap, setRoadmap] = useState<RoadmapPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetch("/api/student/dashboard"), fetch("/api/roadmap")])
      .then(async ([dRes, rRes]) => {
        if (dRes.status === 401) {
          router.push("/login");
          return;
        }
        setDashboard(await dRes.json());
        if (rRes.ok) setRoadmap(await rRes.json());
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleDownloadJson = () => {
    if (!dashboard || !roadmap) return;
    const blob = new Blob(
      [
        JSON.stringify(
          {
            generatedAt: new Date().toISOString(),
            student: dashboard.student,
            completedCredits: dashboard.completedCredits,
            courses: dashboard.courses,
            skills: dashboard.skills,
            technologies: dashboard.technologies,
            predictions: dashboard.predictions,
            activeRoadmap: roadmap,
          },
          null,
          2
        ),
      ],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexpath-report-${dashboard.student.student_code}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading || !dashboard) {
    return (
      <AppShell user={null} dbStatus={null} title="Career Report">
        <div className="h-64 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--card)]" />
      </AppShell>
    );
  }

  const { student, courses, completedCredits, skills, technologies, predictions } =
    dashboard;
  const tier = getAcademicTier(student.cgpa);

  return (
    <AppShell
      user={student}
      dbStatus={dashboard.dbStatus}
      title="Executive Career & Skill Gap Report"
      subtitle="Print-ready summary across all 12 NexPathDB tables"
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleDownloadJson}>
            <Download className="h-4 w-4" />
            Export JSON
          </Button>
          <Button size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Header Summary */}
        <Card className="print-break-inside-avoid">
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
                  NexPath v3.0 · Student Career Intelligence Report
                </div>
                <CardTitle className="mt-1 text-2xl">{student.full_name}</CardTitle>
                <CardDescription>
                  {student.student_code} · {student.email} · {student.dept_name} (
                  {student.dept_code})
                </CardDescription>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">
                  CGPA {student.cgpa.toFixed(2)}
                </div>
                <Badge variant={tier.tone}>{tier.label}</Badge>
                <div className="mt-1 text-xs text-[var(--muted-foreground)]">
                  Semester {student.semester} · {completedCredits} Credits Completed
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Skills & Tech Stack */}
        <div className="grid gap-6 md:grid-cols-2 print-break-inside-avoid">
          <Card>
            <CardHeader>
              <CardTitle>Assessed Skills ({skills.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Skill</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Level</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {skills.map((s) => (
                    <TableRow key={s.skill_id}>
                      <TableCell className="font-medium">{s.skill_name}</TableCell>
                      <TableCell className="font-mono">
                        {s.proficiency_score.toFixed(2)}/10
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{s.skill_level}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tech Stack & Courses</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  Technologies ({technologies.length})
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {technologies.map((t) => (
                    <Badge key={t.tech_id} variant="secondary">
                      {t.tech_name} · {t.experience_level} ({t.years_used}y)
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  Courses ({courses.length})
                </h4>
                <div className="space-y-1 text-xs">
                  {courses.map((c) => (
                    <div
                      key={c.course_id}
                      className="flex items-center justify-between border-b border-[var(--border)] py-1"
                    >
                      <span>
                        {c.course_code} — {c.course_name}
                      </span>
                      <span className="font-semibold">
                        {c.status} {c.grade ? `(${c.grade})` : ""}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Career Predictions */}
        <Card className="print-break-inside-avoid">
          <CardHeader>
            <CardTitle>Career Predictions ({predictions.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {predictions.length === 0 ? (
              <p className="text-sm text-[var(--muted-foreground)]">
                No saved predictions yet.
              </p>
            ) : (
              predictions.map((p) => (
                <div
                  key={p.prediction_id}
                  className="rounded-lg border border-[var(--border)] p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-semibold">
                      {p.career_name} ({formatCurrency(p.avg_salary_usd)}/yr)
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getConfidenceBand(p.match_score).tone}>
                        {p.match_score.toFixed(2)}%
                      </Badge>
                      <span className="text-xs text-[var(--muted-foreground)]">
                        {formatDate(p.predicted_at)}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    {p.ai_summary}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Active Skill Gap Breakdown & Learning Resources */}
        {roadmap && (
          <Card className="print-break-inside-avoid">
            <CardHeader>
              <CardTitle>
                Primary Skill Gap Roadmap: {roadmap.career.career_name} (
                {roadmap.match_score.toFixed(2)}%)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Required Skill</TableHead>
                    <TableHead>Current</TableHead>
                    <TableHead>Required</TableHead>
                    <TableHead>Gap</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Recommended Resource</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roadmap.gaps.map((g) => (
                    <TableRow key={g.skill_id}>
                      <TableCell className="font-medium">{g.skill_name}</TableCell>
                      <TableCell className="font-mono">
                        {g.current_score.toFixed(2)}
                      </TableCell>
                      <TableCell className="font-mono">
                        {g.required_score.toFixed(2)}
                      </TableCell>
                      <TableCell className="font-mono">
                        {g.skill_gap > 0 ? `-${g.skill_gap.toFixed(2)}` : "0.00"}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            g.gap_status === "Requirement Met" ? "emerald" : "amber"
                          }
                        >
                          {g.gap_status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">
                        {g.resources.map((r) => `${r.title} (${r.platform})`).join("; ") ||
                          "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
