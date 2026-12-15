"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ShieldCheck, UserCheck, UserX } from "lucide-react";
import type { DbStatus, PublicStudent, StudentDashboardRow } from "@/lib/types";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function AdminStudentsPage() {
  const router = useRouter();
  const [user, setUser] = useState<PublicStudent | null>(null);
  const [dbStatus, setDbStatus] = useState<DbStatus | null>(null);
  const [students, setStudents] = useState<StudentDashboardRow[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [meRes, sRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/admin/students"),
      ]);
      if (sRes.status === 401) {
        router.push("/login");
        return;
      }
      if (sRes.status === 403) {
        router.push("/dashboard");
        return;
      }
      const me = await meRes.json();
      const sJson = await sRes.json();
      setUser(me.user);
      setDbStatus(me.dbStatus);
      setStudents(sJson.students ?? []);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleActive = async (row: StudentDashboardRow) => {
    setBusyId(row.student_id);
    setBanner(null);
    try {
      const res = await fetch(`/api/admin/students/${row.student_id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !row.is_active }),
      });
      const json = await res.json();
      if (!res.ok) {
        setBanner(json.error || "Failed to update student.");
        return;
      }
      setBanner(
        `${row.full_name} (${row.student_code}) is now ${
          !row.is_active ? "Active" : "Inactive (Soft-Deleted)"
        }.`
      );
      await loadData();
    } finally {
      setBusyId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.full_name.toLowerCase().includes(q) ||
        s.student_code.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.dept_code.toLowerCase().includes(q)
    );
  }, [students, query]);

  return (
    <AppShell
      user={user}
      dbStatus={dbStatus}
      title="Students & Access Directory"
      subtitle="Mirrors dbo.vw_StudentDashboard + Soft-Delete controls (Q48 & Trigger Q50)"
    >
      <div className="space-y-4">
        {banner && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200">
            {banner}
          </div>
        )}

        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>All Accounts ({filtered.length})</CardTitle>
              <CardDescription>
                Deactivating a student preserves historical predictions while blocking
                login & new predictions via `trg_ValidateActiveStudentPrediction`.
              </CardDescription>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--muted-foreground)]" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by name, code, dept..."
                className="pl-9"
              />
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-48 animate-pulse rounded-lg bg-[var(--muted)]" />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name & Email</TableHead>
                    <TableHead>Dept</TableHead>
                    <TableHead>CGPA / Sem</TableHead>
                    <TableHead>Skills / Tech</TableHead>
                    <TableHead>Best Match</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Active</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((s) => (
                    <TableRow key={s.student_id}>
                      <TableCell className="font-mono text-xs">
                        {s.student_code}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 font-medium">
                          <span>{s.full_name}</span>
                          {s.role === "admin" && (
                            <Badge variant="indigo">
                              <ShieldCheck className="mr-1 h-3 w-3" />
                              admin
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-[var(--muted-foreground)]">
                          {s.email}
                        </div>
                      </TableCell>
                      <TableCell>{s.dept_code}</TableCell>
                      <TableCell className="font-mono text-xs">
                        {s.cgpa.toFixed(2)} · Sem {s.semester}
                      </TableCell>
                      <TableCell className="text-xs">
                        {s.skills_assessed} skills · {s.technologies_known} tech
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {s.best_match_score !== null
                          ? `${s.best_match_score.toFixed(1)}%`
                          : "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={s.is_active ? "emerald" : "rose"}>
                          {s.is_active ? (
                            <span className="inline-flex items-center gap-1">
                              <UserCheck className="h-3 w-3" /> Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1">
                              <UserX className="h-3 w-3" /> Inactive
                            </span>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Switch
                          checked={s.is_active}
                          disabled={
                            busyId === s.student_id ||
                            s.student_id === user?.student_id
                          }
                          ariaLabel={`Toggle active status for ${s.full_name}`}
                          onCheckedChange={() => toggleActive(s)}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
