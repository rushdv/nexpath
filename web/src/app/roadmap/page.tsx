"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Sparkles,
  Target,
} from "lucide-react";
import type {
  CareerWithRequirements,
  DbStatus,
  PredictionDetail,
  PublicStudent,
  RoadmapPayload,
} from "@/lib/types";
import { formatCurrency, getConfidenceBand } from "@/lib/utils";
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
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function RoadmapInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCareerId = searchParams.get("careerId");
  const initialPredictionId = searchParams.get("predictionId");

  const [user, setUser] = useState<PublicStudent | null>(null);
  const [dbStatus, setDbStatus] = useState<DbStatus | null>(null);
  const [careers, setCareers] = useState<CareerWithRequirements[]>([]);
  const [predictions, setPredictions] = useState<PredictionDetail[]>([]);
  const [roadmap, setRoadmap] = useState<RoadmapPayload | null>(null);
  const [selectedCareerId, setSelectedCareerId] = useState<string>(
    initialCareerId ?? ""
  );
  const [showAllResources, setShowAllResources] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadRoadmap = useCallback(
    async (opts: { careerId?: string; predictionId?: string }) => {
      const qs = new URLSearchParams();
      if (opts.careerId) qs.set("careerId", opts.careerId);
      else if (opts.predictionId) qs.set("predictionId", opts.predictionId);

      const res = await fetch(`/api/roadmap?${qs.toString()}`);
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (res.ok) {
        const json = (await res.json()) as RoadmapPayload;
        setRoadmap(json);
        setSelectedCareerId(String(json.career.career_id));
      }
    },
    [router]
  );

  useEffect(() => {
    (async () => {
      try {
        const [meRes, careersRes, predsRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/careers"),
          fetch("/api/predictions"),
        ]);
        if (predsRes.status === 401) {
          router.push("/login");
          return;
        }
        const meJson = await meRes.json();
        const careersJson = await careersRes.json();
        const predsJson = await predsRes.json();
        setUser(meJson.user);
        setDbStatus(meJson.dbStatus);
        setCareers(careersJson.careers ?? []);
        setPredictions(predsJson.predictions ?? []);

        await loadRoadmap({
          careerId: initialCareerId ?? undefined,
          predictionId: initialPredictionId ?? undefined,
        });
      } finally {
        setLoading(false);
      }
    })();
  }, [initialCareerId, initialPredictionId, loadRoadmap, router]);

  if (loading || !roadmap) {
    return (
      <AppShell user={user} dbStatus={dbStatus} title="Skill Gap Roadmap">
        <div className="h-64 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--card)]" />
      </AppShell>
    );
  }

  const chartData = roadmap.gaps.map((g) => ({
    name: g.skill_name.length > 18 ? g.skill_name.slice(0, 17) + "…" : g.skill_name,
    current: g.current_score,
    required: g.required_score,
  }));

  const resourcesToDisplay = showAllResources
    ? roadmap.gaps.flatMap((g) =>
        g.resources.map((r) => ({
          ...r,
          skill_name: g.skill_name,
          skill_category: g.category,
          skill_gap: g.skill_gap,
        }))
      )
    : roadmap.recommended_resources;

  const band = getConfidenceBand(roadmap.match_score);

  return (
    <AppShell
      user={user}
      dbStatus={dbStatus}
      title="Skill Gap Analysis & Learning Roadmap"
      subtitle="Mirrors dbo.sp_GetStudentCareerGap & dbo.vw_SkillGapReport (Q25, Q29, Q49)"
      actions={
        <Link href="/report">
          <Button size="sm">
            <FileText className="h-4 w-4" />
            Printable Report
          </Button>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Target Career Selector */}
        <Card>
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Target className="h-5 w-5 text-[var(--primary)]" />
                <h2 className="text-lg font-bold">{roadmap.career.career_name}</h2>
                <Badge variant={band.tone}>
                  {roadmap.match_score.toFixed(2)}% Live Match
                </Badge>
                <Badge variant="outline">
                  {formatCurrency(roadmap.career.avg_salary_usd)}/yr
                </Badge>
              </div>
              <p className="text-xs text-[var(--muted-foreground)]">
                {roadmap.career.description}
              </p>
              {roadmap.prediction?.ai_summary && (
                <p className="pt-1 text-xs font-medium text-[var(--primary)]">
                  AI Note: {roadmap.prediction.ai_summary}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:w-72 shrink-0">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                Switch Target Career Path
              </label>
              <Select
                value={selectedCareerId}
                onChange={(e) => {
                  setSelectedCareerId(e.target.value);
                  loadRoadmap({ careerId: e.target.value });
                }}
              >
                {careers.map((c) => (
                  <option key={c.career_id} value={c.career_id}>
                    {c.career_name} ({c.live_match_score?.toFixed(1) ?? "0"}%)
                  </option>
                ))}
              </Select>
              {predictions.length > 0 && (
                <span className="text-[11px] text-[var(--muted-foreground)]">
                  You have {predictions.length} saved prediction(s)
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Chart & Table */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Score vs Benchmark</CardTitle>
              <CardDescription>
                Visualizing current proficiency against career requirements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SkillGapChart data={chartData} />
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Required Skill Breakdown</CardTitle>
              <CardDescription>
                Weighted skill gap analysis (`Career_Skill_Requirements` LEFT JOIN `Student_Skills`)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Skill</TableHead>
                    <TableHead>Weight</TableHead>
                    <TableHead>Current</TableHead>
                    <TableHead>Required</TableHead>
                    <TableHead>Gap</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roadmap.gaps.map((g) => (
                    <TableRow key={g.skill_id}>
                      <TableCell>
                        <div className="font-medium">{g.skill_name}</div>
                        <div className="text-xs text-[var(--muted-foreground)]">
                          {g.category}
                        </div>
                      </TableCell>
                      <TableCell>{Math.round(g.weight * 100)}%</TableCell>
                      <TableCell className="font-mono">
                        {g.current_score.toFixed(2)}
                      </TableCell>
                      <TableCell className="font-mono">
                        {g.required_score.toFixed(2)}
                      </TableCell>
                      <TableCell className="font-mono font-semibold">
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
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="mt-4 flex justify-end">
                <Link href="/profile">
                  <Button variant="outline" size="sm">
                    <Sparkles className="h-3.5 w-3.5" />
                    Update Skill Scores
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Curated Learning Resources */}
        <Card>
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Curated Learning Roadmap (`dbo.Learning_Resources`)</CardTitle>
              <CardDescription>
                {showAllResources
                  ? "Showing all learning resources for every required skill in this career"
                  : "Targeted study resources matched to your detected skill gaps"}
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAllResources((prev) => !prev)}
            >
              {showAllResources ? "Show Gap Resources Only" : "Show All Career Resources"}
            </Button>
          </CardHeader>
          <CardContent>
            {resourcesToDisplay.length === 0 ? (
              <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>
                  All required skill benchmarks for {roadmap.career.career_name} are
                  met! Toggle &quot;Show All Career Resources&quot; if you want to
                  browse optional advanced resources.
                </span>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {resourcesToDisplay.map((res) => (
                  <div
                    key={`${res.resource_id}-${res.skill_id}`}
                    className="flex flex-col justify-between rounded-xl border border-[var(--border)] p-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="secondary">{res.skill_name}</Badge>
                        <Badge
                          variant={
                            res.difficulty === "Beginner"
                              ? "emerald"
                              : res.difficulty === "Intermediate"
                              ? "indigo"
                              : "amber"
                          }
                        >
                          {res.difficulty}
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-sm">{res.title}</h3>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        Platform: {res.platform}
                        {res.skill_gap > 0
                          ? ` · Closes -${res.skill_gap.toFixed(1)} gap`
                          : " · Benchmark met"}
                      </p>
                    </div>
                    <a
                      href={res.resource_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:underline"
                    >
                      Open Course Resource
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

export default function RoadmapPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-[var(--muted-foreground)]">
          Loading Skill Gap Roadmap...
        </div>
      }
    >
      <RoadmapInner />
    </Suspense>
  );
}
