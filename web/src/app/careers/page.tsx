"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Compass,
  ExternalLink,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type {
  CareerWithRequirements,
  DbStatus,
  LearningResourceDetail,
  PublicStudent,
} from "@/lib/types";
import { formatCurrency, getConfidenceBand } from "@/lib/utils";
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
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export default function CareersPage() {
  const [user, setUser] = useState<PublicStudent | null>(null);
  const [dbStatus, setDbStatus] = useState<DbStatus | null>(null);
  const [careers, setCareers] = useState<CareerWithRequirements[]>([]);
  const [resources, setResources] = useState<LearningResourceDetail[]>([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState("ALL");
  const [demand, setDemand] = useState("ALL");
  const [sortBy, setSortBy] = useState<"salary" | "match">("salary");
  const [selected, setSelected] = useState<CareerWithRequirements | null>(null);

  useEffect(() => {
    Promise.all([fetch("/api/auth/me"), fetch("/api/careers")])
      .then(async ([meRes, cRes]) => {
        const me = await meRes.json();
        const c = await cRes.json();
        setUser(me.user);
        setDbStatus(me.dbStatus);
        setCareers(c.careers ?? []);
        setResources(c.resources ?? []);
        if (me.user) setSortBy("match");
      })
      .finally(() => setLoading(false));
  }, []);

  const domains = useMemo(
    () => Array.from(new Set(careers.map((c) => c.domain))).sort(),
    [careers]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return careers
      .filter((c) => {
        if (domain !== "ALL" && c.domain !== domain) return false;
        if (demand !== "ALL" && c.demand_level !== demand) return false;
        if (
          q &&
          !c.career_name.toLowerCase().includes(q) &&
          !c.domain.toLowerCase().includes(q) &&
          !c.description.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "match" && a.live_match_score !== undefined) {
          return (b.live_match_score ?? 0) - (a.live_match_score ?? 0);
        }
        return b.avg_salary_usd - a.avg_salary_usd;
      });
  }, [careers, query, domain, demand, sortBy]);

  const selectedResources = useMemo(() => {
    if (!selected) return [];
    const skillIds = new Set(selected.requirements.map((r) => r.skill_id));
    return resources.filter((r) => skillIds.has(r.skill_id));
  }, [selected, resources]);

  return (
    <AppShell
      user={user}
      dbStatus={dbStatus}
      title="Career Path Explorer"
      subtitle="Browse normalized Career_Paths, skill requirement weights, and study roadmaps"
    >
      <div className="space-y-6">
        {/* Filter Bar */}
        <Card>
          <CardContent className="grid gap-3 p-4 sm:grid-cols-4">
            <div className="relative sm:col-span-2">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--muted-foreground)]" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search career roles, domains, skills..."
                className="pl-9"
              />
            </div>
            <Select value={domain} onChange={(e) => setDomain(e.target.value)}>
              <option value="ALL">All Domains ({domains.length})</option>
              {domains.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
            <div className="flex gap-2">
              <Select value={demand} onChange={(e) => setDemand(e.target.value)}>
                <option value="ALL">All Demand</option>
                <option value="Very High">Very High</option>
                <option value="High">High</option>
                <option value="Moderate">Moderate</option>
              </Select>
              {user && (
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "salary" | "match")}
                >
                  <option value="match">Sort: Match %</option>
                  <option value="salary">Sort: Salary</option>
                </Select>
              )}
            </div>
          </CardContent>
        </Card>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-52 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--card)]"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c) => (
              <Card
                key={c.career_id}
                className="flex flex-col justify-between transition-shadow hover:shadow-md"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="outline">{c.domain}</Badge>
                    <Badge
                      variant={
                        c.demand_level === "Very High" ? "emerald" : "indigo"
                      }
                    >
                      {c.demand_level} Demand
                    </Badge>
                  </div>
                  <CardTitle className="pt-2 text-base">{c.career_name}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {c.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--foreground)]">
                      {formatCurrency(c.avg_salary_usd)} / yr
                    </span>
                    {c.live_match_score !== undefined ? (
                      <Badge variant={getConfidenceBand(c.live_match_score).tone}>
                        {c.live_match_score.toFixed(1)}% Match
                      </Badge>
                    ) : (
                      <span className="text-[var(--muted-foreground)]">
                        {c.prediction_count} predictions
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {c.requirements.map((req) => (
                      <span
                        key={req.skill_id}
                        className="rounded-md bg-[var(--muted)] px-2 py-0.5 text-[11px] font-medium"
                      >
                        {req.skill_name} ({req.required_score}+)
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => setSelected(c)}
                    >
                      <Briefcase className="h-3.5 w-3.5" />
                      Inspect
                    </Button>
                    {user && (
                      <Link href={`/roadmap?careerId=${c.career_id}`} className="flex-1">
                        <Button size="sm" className="w-full">
                          <Compass className="h-3.5 w-3.5" />
                          Gap Map
                        </Button>
                      </Link>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
          {selected && (
            <div className="space-y-5">
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{selected.domain}</Badge>
                  <Badge variant="emerald">{selected.demand_level} Demand</Badge>
                  <Badge variant="secondary">
                    {formatCurrency(selected.avg_salary_usd)}/yr
                  </Badge>
                </div>
                <DialogTitle className="pt-2">{selected.career_name}</DialogTitle>
                <DialogDescription>{selected.description}</DialogDescription>
              </DialogHeader>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  Required Skill Benchmarks (`Career_Skill_Requirements`)
                </h4>
                <div className="space-y-2">
                  {selected.requirements.map((r) => (
                    <div
                      key={r.skill_id}
                      className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-sm"
                    >
                      <span>{r.skill_name}</span>
                      <div className="flex items-center gap-3 text-xs">
                        <span>Target: {r.required_score.toFixed(1)}/10</span>
                        <Badge variant="slate">
                          Weight {Math.round(r.weight * 100)}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  Mapped Learning Resources ({selectedResources.length})
                </h4>
                <div className="space-y-2">
                  {selectedResources.map((lr) => (
                    <a
                      key={lr.resource_id}
                      href={lr.resource_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-xs hover:bg-[var(--accent)]"
                    >
                      <div>
                        <div className="font-semibold text-sm">{lr.title}</div>
                        <div className="text-[var(--muted-foreground)]">
                          {lr.skill_name} · {lr.platform} · {lr.difficulty}
                        </div>
                      </div>
                      <ExternalLink className="h-4 w-4 text-[var(--primary)]" />
                    </a>
                  ))}
                </div>
              </div>

              {user ? (
                <div className="flex justify-end gap-2 pt-2">
                  <Link href={`/roadmap?careerId=${selected.career_id}`}>
                    <Button variant="outline">
                      <TrendingUp className="h-4 w-4" />
                      View Gap Analysis
                    </Button>
                  </Link>
                  <Link href="/predict">
                    <Button>
                      <Sparkles className="h-4 w-4" />
                      Go to Predictor
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="flex justify-end pt-2">
                  <Link href="/login">
                    <Button>Sign In to Compute Your Match %</Button>
                  </Link>
                </div>
              )}
            </div>
          )}
        </Dialog>
      </div>
    </AppShell>
  );
}
