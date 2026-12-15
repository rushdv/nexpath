"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Compass,
  Sparkles,
  Trash2,
} from "lucide-react";
import type {
  DbStatus,
  LiveCareerMatch,
  PredictionDetail,
  PublicStudent,
} from "@/lib/types";
import { formatCurrency, formatDate, getConfidenceBand } from "@/lib/utils";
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
import { Progress } from "@/components/ui/progress";

export default function PredictPage() {
  const router = useRouter();
  const [user, setUser] = useState<PublicStudent | null>(null);
  const [dbStatus, setDbStatus] = useState<DbStatus | null>(null);
  const [liveMatches, setLiveMatches] = useState<LiveCareerMatch[]>([]);
  const [predictions, setPredictions] = useState<PredictionDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyCareerId, setBusyCareerId] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [meRes, predRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/predictions"),
      ]);
      if (predRes.status === 401) {
        router.push("/login");
        return;
      }
      const meJson = await meRes.json();
      const predJson = await predRes.json();
      setUser(meJson.user);
      setDbStatus(meJson.dbStatus);
      setLiveMatches(predJson.liveMatches ?? []);
      setPredictions(predJson.predictions ?? []);
    } catch {
      setError("Failed to load predictions.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/auth/me"), fetch("/api/predictions")])
      .then(async ([meRes, predRes]) => {
        if (!active) return;
        if (predRes.status === 401) {
          router.push("/login");
          return;
        }
        const meJson = await meRes.json();
        const predJson = await predRes.json();
        if (!active) return;
        setUser(meJson.user);
        setDbStatus(meJson.dbStatus);
        setLiveMatches(predJson.liveMatches ?? []);
        setPredictions(predJson.predictions ?? []);
      })
      .catch(() => {
        if (active) setError("Failed to load predictions.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handlePredict = async (careerId: number) => {
    setBusyCareerId(careerId);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/predictions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ career_id: careerId }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Prediction failed.");
        return;
      }
      setMessage(
        `Generated & saved prediction for ${json.prediction.career_name}: ${json.prediction.match_score.toFixed(
          2
        )}%`
      );
      await loadData();
    } finally {
      setBusyCareerId(null);
    }
  };

  const handleDeletePrediction = async (predictionId: number) => {
    await fetch(`/api/predictions/${predictionId}`, { method: "DELETE" });
    await loadData();
  };

  if (loading) {
    return (
      <AppShell user={user} dbStatus={dbStatus} title="Career Predictor">
        <div className="h-64 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--card)]" />
      </AppShell>
    );
  }

  return (
    <AppShell
      user={user}
      dbStatus={dbStatus}
      title="Live Career Match Predictor"
      subtitle="Weighted Q44 SQL scoring engine across all 15 normalized Career_Paths"
    >
      <div className="space-y-6">
        {message && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4" />
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
            {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Ranked Live Career Matches */}
          <div className="space-y-4 lg:col-span-8">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">
                All Career Compatibility Rankings ({liveMatches.length})
              </h2>
              <Link href="/profile">
                <Button variant="outline" size="sm">
                  Adjust Skill Scores
                </Button>
              </Link>
            </div>

            {liveMatches.map((m, index) => {
              const band = getConfidenceBand(m.computed_match_pct);
              return (
                <Card key={m.career_id}>
                  <CardContent className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-[var(--muted-foreground)]">
                            #{index + 1}
                          </span>
                          <h3 className="text-base font-bold">{m.career_name}</h3>
                          <Badge variant="outline">{m.domain}</Badge>
                          <Badge variant={band.tone}>
                            {m.computed_match_pct.toFixed(2)}%
                          </Badge>
                        </div>
                        <p className="text-xs text-[var(--muted-foreground)]">
                          {m.description}
                        </p>
                        <div className="pt-1 text-xs text-[var(--muted-foreground)]">
                          Avg Salary:{" "}
                          <span className="font-semibold text-[var(--foreground)]">
                            {formatCurrency(m.avg_salary_usd)}
                          </span>{" "}
                          · Demand:{" "}
                          <span className="font-semibold text-[var(--foreground)]">
                            {m.demand_level}
                          </span>{" "}
                          · Benchmarks Met: {m.met_count}/{m.total_req_count}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link href={`/roadmap?careerId=${m.career_id}`}>
                          <Button variant="outline" size="sm">
                            <Compass className="h-3.5 w-3.5" />
                            Gap
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          disabled={busyCareerId === m.career_id}
                          onClick={() => handlePredict(m.career_id)}
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          {busyCareerId === m.career_id
                            ? "Generating..."
                            : "Predict & Save"}
                        </Button>
                      </div>
                    </div>

                    <Progress value={m.computed_match_pct} className="my-3" />

                    <div className="grid gap-2 sm:grid-cols-3">
                      {m.requirements.map((req) => (
                        <div
                          key={req.skill_id}
                          className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/30 p-2 text-xs"
                        >
                          <div className="truncate font-medium">
                            {req.skill_name}
                          </div>
                          <div className="mt-1 flex items-center justify-between">
                            <span>
                              {req.current_score.toFixed(1)} /{" "}
                              {req.required_score.toFixed(1)}
                            </span>
                            <span
                              className={
                                req.gap_status === "Requirement Met"
                                  ? "font-semibold text-emerald-600 dark:text-emerald-400"
                                  : "font-semibold text-amber-600 dark:text-amber-400"
                              }
                            >
                              {req.gap_status === "Requirement Met"
                                ? "Met"
                                : `-${req.skill_gap.toFixed(1)}`}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Right: Prediction History */}
          <div className="space-y-4 lg:col-span-4">
            <Card className="sticky top-20">
              <CardHeader>
                <CardTitle>Saved Predictions ({predictions.length})</CardTitle>
                <CardDescription>
                  Stored in `dbo.Predictions` (protected by `trg_ValidateActiveStudentPrediction`)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[70vh] overflow-y-auto">
                {predictions.length === 0 ? (
                  <p className="text-xs text-[var(--muted-foreground)]">
                    No saved predictions yet. Click &quot;Predict &amp; Save&quot; on
                    any career card.
                  </p>
                ) : (
                  predictions.map((p) => (
                    <div
                      key={p.prediction_id}
                      className="rounded-xl border border-[var(--border)] p-3 text-xs space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-semibold text-sm">
                            {p.career_name}
                          </div>
                          <div className="text-[11px] text-[var(--muted-foreground)]">
                            {formatDate(p.predicted_at)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Badge variant={getConfidenceBand(p.match_score).tone}>
                            {p.match_score.toFixed(1)}%
                          </Badge>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => handleDeletePrediction(p.prediction_id)}
                            aria-label="Delete prediction"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-[var(--muted-foreground)] leading-relaxed">
                        {p.ai_summary}
                      </p>
                      <Link
                        href={`/roadmap?predictionId=${p.prediction_id}`}
                        className="inline-block font-medium text-[var(--primary)] hover:underline"
                      >
                        Open Skill Gap Roadmap →
                      </Link>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
