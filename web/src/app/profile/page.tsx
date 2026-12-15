"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  Cpu,
  Plus,
  Save,
  Sliders,
  Trash2,
  User,
} from "lucide-react";
import type {
  Course,
  CourseStatus,
  Department,
  ExperienceLevel,
  Skill,
  StudentDashboardPayload,
  Technology,
} from "@/lib/types";
import { deriveSkillLevel } from "@/lib/utils";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface CatalogData {
  departments: Department[];
  courses: Course[];
  skills: Skill[];
  technologies: Technology[];
}

export default function ProfilePage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<StudentDashboardPayload | null>(null);
  const [catalog, setCatalog] = useState<CatalogData | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Profile form
  const [fullName, setFullName] = useState("");
  const [cgpa, setCgpa] = useState("3.50");
  const [semester, setSemester] = useState("1");
  const [deptId, setDeptId] = useState("1");
  const [savingProfile, setSavingProfile] = useState(false);

  // Course form
  const [courseId, setCourseId] = useState("");
  const [courseStatus, setCourseStatus] = useState<CourseStatus>("Completed");
  const [courseGrade, setCourseGrade] = useState("A");
  const [completedSemester, setCompletedSemester] = useState("5");

  // Skill draft scores map
  const [skillDrafts, setSkillDrafts] = useState<Record<number, number>>({});
  const [savingSkillId, setSavingSkillId] = useState<number | null>(null);

  // Technology form
  const [techId, setTechId] = useState("");
  const [expLevel, setExpLevel] = useState<ExperienceLevel>("Intermediate");
  const [yearsUsed, setYearsUsed] = useState("1.5");

  const loadAll = useCallback(async () => {
    try {
      const [dashRes, catRes] = await Promise.all([
        fetch("/api/student/dashboard"),
        fetch("/api/catalog"),
      ]);
      if (dashRes.status === 401) {
        router.push("/login");
        return;
      }
      const dash = (await dashRes.json()) as StudentDashboardPayload;
      const cat = (await catRes.json()) as CatalogData;

      setDashboard(dash);
      setCatalog(cat);

      setFullName(dash.student.full_name);
      setCgpa(dash.student.cgpa.toFixed(2));
      setSemester(String(dash.student.semester));
      setDeptId(String(dash.student.dept_id));

      if (cat.courses[0]) setCourseId((prev) => prev || String(cat.courses[0].course_id));
      if (cat.technologies[0])
        setTechId((prev) => prev || String(cat.technologies[0].tech_id));

      const draftMap: Record<number, number> = {};
      for (const sk of cat.skills) {
        const existing = dash.skills.find((s) => s.skill_id === sk.skill_id);
        draftMap[sk.skill_id] = existing ? existing.proficiency_score : 5.0;
      }
      setSkillDrafts(draftMap);
    } catch {
      setErrorMsg("Failed to load profile data.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/student/dashboard"), fetch("/api/catalog")])
      .then(async ([dashRes, catRes]) => {
        if (!active) return;
        if (dashRes.status === 401) {
          router.push("/login");
          return;
        }
        const dash = (await dashRes.json()) as StudentDashboardPayload;
        const cat = (await catRes.json()) as CatalogData;
        if (!active) return;

        setDashboard(dash);
        setCatalog(cat);

        setFullName(dash.student.full_name);
        setCgpa(dash.student.cgpa.toFixed(2));
        setSemester(String(dash.student.semester));
        setDeptId(String(dash.student.dept_id));

        if (cat.courses[0])
          setCourseId((prev) => prev || String(cat.courses[0].course_id));
        if (cat.technologies[0])
          setTechId((prev) => prev || String(cat.technologies[0].tech_id));

        const draftMap: Record<number, number> = {};
        for (const sk of cat.skills) {
          const existing = dash.skills.find((s) => s.skill_id === sk.skill_id);
          draftMap[sk.skill_id] = existing ? existing.proficiency_score : 5.0;
        }
        setSkillDrafts(draftMap);
      })
      .catch(() => {
        if (active) setErrorMsg("Failed to load profile data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [router]);

  const notify = (msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/student/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          cgpa: Number(cgpa),
          semester: Number(semester),
          dept_id: Number(deptId),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Failed to update profile.");
        return;
      }
      notify("Academic profile updated in dbo.Students.");
      await loadAll();
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await fetch("/api/student/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        course_id: Number(courseId),
        status: courseStatus,
        grade: courseStatus === "In Progress" ? null : courseGrade,
        completed_semester:
          courseStatus === "In Progress" ? null : Number(completedSemester),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErrorMsg(json.error || "Failed to save course.");
      return;
    }
    notify("Course enrollment saved in dbo.Student_Courses.");
    await loadAll();
  };

  const handleRemoveCourse = async (cId: number) => {
    await fetch(`/api/student/courses/${cId}`, { method: "DELETE" });
    notify("Course removed from transcript.");
    await loadAll();
  };

  const handleSaveSkill = async (skillId: number) => {
    setSavingSkillId(skillId);
    setErrorMsg(null);
    try {
      const score = skillDrafts[skillId] ?? 5.0;
      const res = await fetch("/api/student/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skill_id: skillId,
          proficiency_score: score,
          skill_level: deriveSkillLevel(score),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Failed to update skill.");
        return;
      }
      notify("Skill assessment saved in dbo.Student_Skills.");
      await loadAll();
    } finally {
      setSavingSkillId(null);
    }
  };

  const handleRemoveSkill = async (skillId: number) => {
    await fetch(`/api/student/skills/${skillId}`, { method: "DELETE" });
    notify("Skill assessment removed.");
    await loadAll();
  };

  const handleSaveTech = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await fetch("/api/student/technologies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tech_id: Number(techId),
        experience_level: expLevel,
        years_used: Number(yearsUsed),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErrorMsg(json.error || "Failed to save technology.");
      return;
    }
    notify("Technology saved in dbo.Student_Technologies.");
    await loadAll();
  };

  const handleRemoveTech = async (tId: number) => {
    await fetch(`/api/student/technologies/${tId}`, { method: "DELETE" });
    notify("Technology removed.");
    await loadAll();
  };

  if (loading || !dashboard || !catalog) {
    return (
      <AppShell user={null} dbStatus={null} title="Profile & Skills">
        <div className="h-64 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--card)]" />
      </AppShell>
    );
  }

  const assessedSkillMap = new Map(
    dashboard.skills.map((s) => [s.skill_id, s])
  );

  return (
    <AppShell
      user={dashboard.student}
      dbStatus={dashboard.dbStatus}
      title="Academic Profile, Skills & Tech Stack"
      subtitle="Manage Module 1 (Profile & Courses) and Module 2 (Skills & Technologies)"
    >
      <div className="space-y-4">
        {statusMsg && (
          <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {statusMsg}
            </span>
            <button
              type="button"
              className="text-xs underline cursor-pointer"
              onClick={() => setStatusMsg(null)}
            >
              Dismiss
            </button>
          </div>
        )}
        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
            {errorMsg}
          </div>
        )}

        <Tabs defaultValue="skills">
          <TabsList>
            <TabsTrigger value="skills">
              <Sliders className="h-4 w-4" />
              Skills ({dashboard.skills.length}/12)
            </TabsTrigger>
            <TabsTrigger value="courses">
              <BookOpen className="h-4 w-4" />
              Courses ({dashboard.courses.length})
            </TabsTrigger>
            <TabsTrigger value="tech">
              <Cpu className="h-4 w-4" />
              Tech Stack ({dashboard.technologies.length})
            </TabsTrigger>
            <TabsTrigger value="profile">
              <User className="h-4 w-4" />
              Academic Info
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: SKILLS */}
          <TabsContent value="skills">
            <Card>
              <CardHeader>
                <CardTitle>Skill Proficiency Assessment (`dbo.Student_Skills`)</CardTitle>
                <CardDescription>
                  Adjust sliders (1.00 – 10.00) and click Save to immediately update your
                  live Career Match percentages.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                {catalog.skills.map((sk) => {
                  const saved = assessedSkillMap.get(sk.skill_id);
                  const draft = skillDrafts[sk.skill_id] ?? 5.0;
                  const level = deriveSkillLevel(draft);
                  return (
                    <div
                      key={sk.skill_id}
                      className="flex flex-col justify-between rounded-xl border border-[var(--border)] p-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-semibold text-sm">
                              {sk.skill_name}
                            </div>
                            <div className="text-xs text-[var(--muted-foreground)]">
                              {sk.category}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Badge
                              variant={
                                level === "Advanced"
                                  ? "emerald"
                                  : level === "Intermediate"
                                  ? "indigo"
                                  : "amber"
                              }
                            >
                              {level}
                            </Badge>
                            {saved ? (
                              <Badge variant="outline">
                                Saved: {saved.proficiency_score.toFixed(1)}
                              </Badge>
                            ) : (
                              <Badge variant="slate">Not Assessed</Badge>
                            )}
                          </div>
                        </div>
                        <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
                          {sk.description}
                        </p>
                      </div>

                      <div className="mt-4 space-y-3">
                        <div className="flex items-center gap-3">
                          <Slider
                            min={1}
                            max={10}
                            step={0.1}
                            value={draft}
                            onValueChange={(val) =>
                              setSkillDrafts((prev) => ({
                                ...prev,
                                [sk.skill_id]: val,
                              }))
                            }
                          />
                          <span className="w-12 text-right font-mono text-sm font-bold">
                            {draft.toFixed(1)}
                          </span>
                        </div>
                        <div className="flex items-center justify-end gap-2">
                          {saved && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveSkill(sk.skill_id)}
                            >
                              <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                              Clear
                            </Button>
                          )}
                          <Button
                            size="sm"
                            disabled={savingSkillId === sk.skill_id}
                            onClick={() => handleSaveSkill(sk.skill_id)}
                          >
                            <Save className="h-3.5 w-3.5" />
                            {savingSkillId === sk.skill_id ? "Saving..." : "Save Score"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: COURSES */}
          <TabsContent value="courses" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Add or Update Course Enrollment (`dbo.Student_Courses`)</CardTitle>
                <CardDescription>
                  Completed courses total {dashboard.completedCredits} credit hours.
                  Setting status to &quot;In Progress&quot; stores NULL grade per Q08.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleSaveCourse}
                  className="grid gap-3 sm:grid-cols-5 sm:items-end"
                >
                  <div className="space-y-1 sm:col-span-2">
                    <Label>Course</Label>
                    <Select
                      value={courseId}
                      onChange={(e) => setCourseId(e.target.value)}
                    >
                      {catalog.courses.map((c) => (
                        <option key={c.course_id} value={c.course_id}>
                          {c.course_code} — {c.course_name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label>Status</Label>
                    <Select
                      value={courseStatus}
                      onChange={(e) =>
                        setCourseStatus(e.target.value as CourseStatus)
                      }
                    >
                      <option value="Completed">Completed</option>
                      <option value="In Progress">In Progress</option>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label>Grade</Label>
                    <Select
                      value={courseGrade}
                      disabled={courseStatus === "In Progress"}
                      onChange={(e) => setCourseGrade(e.target.value)}
                    >
                      {["A+", "A", "A-", "B+", "B", "B-", "C+", "C"].map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="flex gap-2">
                    <div className="w-20 space-y-1">
                      <Label>Sem</Label>
                      <Input
                        type="number"
                        min={1}
                        max={12}
                        disabled={courseStatus === "In Progress"}
                        value={completedSemester}
                        onChange={(e) => setCompletedSemester(e.target.value)}
                      />
                    </div>
                    <Button type="submit" className="self-end">
                      <Plus className="h-4 w-4" />
                      Save
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Course Transcript</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {dashboard.courses.map((c) => (
                  <div
                    key={c.course_id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] p-3"
                  >
                    <div>
                      <div className="font-semibold text-sm">
                        {c.course_code} · {c.course_name}
                      </div>
                      <div className="text-xs text-[var(--muted-foreground)]">
                        {c.category} · {c.credit_hours} credit hrs
                        {c.completed_semester
                          ? ` · Completed Sem ${c.completed_semester}`
                          : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          c.status === "Completed" ? "emerald" : "amber"
                        }
                      >
                        {c.status} {c.grade ? `(${c.grade})` : "(Pending)"}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveCourse(c.course_id)}
                        aria-label="Remove course"
                      >
                        <Trash2 className="h-4 w-4 text-rose-500" />
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 3: TECH STACK */}
          <TabsContent value="tech" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Add Technology (`dbo.Student_Technologies`)</CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleSaveTech}
                  className="grid gap-3 sm:grid-cols-4 sm:items-end"
                >
                  <div className="space-y-1 sm:col-span-2">
                    <Label>Technology</Label>
                    <Select
                      value={techId}
                      onChange={(e) => setTechId(e.target.value)}
                    >
                      {catalog.technologies.map((t) => (
                        <option key={t.tech_id} value={t.tech_id}>
                          {t.tech_name} ({t.tech_type})
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label>Experience</Label>
                    <Select
                      value={expLevel}
                      onChange={(e) =>
                        setExpLevel(e.target.value as ExperienceLevel)
                      }
                    >
                      <option value="Basic">Basic</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Proficient">Proficient</option>
                    </Select>
                  </div>
                  <div className="flex gap-2">
                    <div className="w-24 space-y-1">
                      <Label>Years</Label>
                      <Input
                        type="number"
                        step="0.5"
                        min="0"
                        max="20"
                        value={yearsUsed}
                        onChange={(e) => setYearsUsed(e.target.value)}
                      />
                    </div>
                    <Button type="submit" className="self-end">
                      <Plus className="h-4 w-4" />
                      Save
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {dashboard.technologies.map((t) => (
                <Card key={t.tech_id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <div className="font-semibold text-sm">{t.tech_name}</div>
                      <div className="mt-1 flex items-center gap-1.5">
                        <Badge variant="outline">{t.tech_type}</Badge>
                        <Badge
                          variant={
                            t.experience_level === "Proficient"
                              ? "emerald"
                              : t.experience_level === "Intermediate"
                              ? "indigo"
                              : "amber"
                          }
                        >
                          {t.experience_level} · {t.years_used}y
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveTech(t.tech_id)}
                      aria-label="Remove technology"
                    >
                      <Trash2 className="h-4 w-4 text-rose-500" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* TAB 4: PROFILE */}
          <TabsContent value="profile">
            <Card className="max-w-2xl">
              <CardHeader>
                <CardTitle>Academic Details (`dbo.Students`)</CardTitle>
                <CardDescription>
                  Student Code: {dashboard.student.student_code} · Email:{" "}
                  {dashboard.student.email}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="cgpa">CGPA (0–4.00)</Label>
                      <Input
                        id="cgpa"
                        type="number"
                        step="0.01"
                        min="0"
                        max="4"
                        required
                        value={cgpa}
                        onChange={(e) => setCgpa(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="semester">Semester (1–12)</Label>
                      <Input
                        id="semester"
                        type="number"
                        min="1"
                        max="12"
                        required
                        value={semester}
                        onChange={(e) => setSemester(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="dept">Department</Label>
                      <Select
                        id="dept"
                        value={deptId}
                        onChange={(e) => setDeptId(e.target.value)}
                      >
                        {catalog.departments.map((d) => (
                          <option key={d.dept_id} value={d.dept_id}>
                            {d.dept_code} — {d.dept_name}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>
                  <Button type="submit" disabled={savingProfile}>
                    <Save className="h-4 w-4" />
                    {savingProfile ? "Saving..." : "Save Academic Profile"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
