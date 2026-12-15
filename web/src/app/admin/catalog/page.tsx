"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  Briefcase,
  Cpu,
  GraduationCap,
  Plus,
  Trash2,
} from "lucide-react";
import type {
  CareerWithRequirements,
  Course,
  DbStatus,
  DemandLevel,
  DifficultyLevel,
  LearningResourceDetail,
  PublicStudent,
  Skill,
  TechType,
  Technology,
} from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

export default function AdminCatalogPage() {
  const router = useRouter();
  const [user, setUser] = useState<PublicStudent | null>(null);
  const [dbStatus, setDbStatus] = useState<DbStatus | null>(null);
  const [careers, setCareers] = useState<CareerWithRequirements[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [technologies, setTechnologies] = useState<Technology[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [resources, setResources] = useState<LearningResourceDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // Career form
  const [careerName, setCareerName] = useState("");
  const [careerDomain, setCareerDomain] = useState("Software Development");
  const [careerSalary, setCareerSalary] = useState("120000");
  const [careerDemand, setCareerDemand] = useState<DemandLevel>("High");
  const [careerDesc, setCareerDesc] = useState("");
  const [reqSkill1, setReqSkill1] = useState("1");
  const [reqScore1, setReqScore1] = useState("8.0");
  const [reqWeight1, setReqWeight1] = useState("0.5");
  const [reqSkill2, setReqSkill2] = useState("9");
  const [reqScore2, setReqScore2] = useState("7.0");
  const [reqWeight2, setReqWeight2] = useState("0.5");

  // Skill form
  const [skillName, setSkillName] = useState("");
  const [skillCat, setSkillCat] = useState("Software");
  const [skillDesc, setSkillDesc] = useState("");

  // Tech form
  const [techName, setTechName] = useState("");
  const [techType, setTechType] = useState<TechType>("Language");

  // Course form
  const [courseCode, setCourseCode] = useState("");
  const [courseName, setCourseName] = useState("");
  const [courseCat, setCourseCat] = useState("Core Programming");
  const [creditHours, setCreditHours] = useState("3");

  // Resource form
  const [resSkillId, setResSkillId] = useState("1");
  const [resTitle, setResTitle] = useState("");
  const [resPlatform, setResPlatform] = useState("");
  const [resDifficulty, setResDifficulty] =
    useState<DifficultyLevel>("Intermediate");
  const [resUrl, setResUrl] = useState("https://");

  const loadAll = useCallback(async () => {
    try {
      const [meRes, catRes, cRes, rRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/catalog"),
        fetch("/api/careers"),
        fetch("/api/admin/resources"),
      ]);
      if (rRes.status === 401) {
        router.push("/login");
        return;
      }
      if (rRes.status === 403) {
        router.push("/dashboard");
        return;
      }
      const me = await meRes.json();
      const cat = await catRes.json();
      const cJson = await cRes.json();
      const rJson = await rRes.json();

      setUser(me.user);
      setDbStatus(me.dbStatus);
      setSkills(cat.skills ?? []);
      setTechnologies(cat.technologies ?? []);
      setCourses(cat.courses ?? []);
      setCareers(cJson.careers ?? []);
      setResources(rJson.resources ?? []);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateCareer = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    const reqs = [
      {
        skill_id: Number(reqSkill1),
        required_score: Number(reqScore1),
        weight: Number(reqWeight1),
      },
    ];
    if (Number(reqSkill2) !== Number(reqSkill1)) {
      reqs.push({
        skill_id: Number(reqSkill2),
        required_score: Number(reqScore2),
        weight: Number(reqWeight2),
      });
    }
    const res = await fetch("/api/admin/careers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        career_name: careerName,
        domain: careerDomain,
        avg_salary_usd: Number(careerSalary),
        demand_level: careerDemand,
        description: careerDesc,
        requirements: reqs,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErr(json.error || "Failed to create career.");
      return;
    }
    setCareerName("");
    setCareerDesc("");
    setMsg(`Created career path "${json.career.career_name}".`);
    await loadAll();
  };

  const handleDelete = async (url: string, label: string) => {
    setErr(null);
    setMsg(null);
    const res = await fetch(url, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) {
      setErr(json.error || `Could not delete ${label}.`);
      return;
    }
    setMsg(`Deleted ${label}.`);
    await loadAll();
  };

  const handleCreateSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const res = await fetch("/api/admin/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        skill_name: skillName,
        category: skillCat,
        description: skillDesc,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErr(json.error || "Failed to add skill.");
      return;
    }
    setSkillName("");
    setSkillDesc("");
    setMsg(`Added skill "${json.skill.skill_name}".`);
    await loadAll();
  };

  const handleCreateTech = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const res = await fetch("/api/admin/technologies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tech_name: techName, tech_type: techType }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErr(json.error || "Failed to add technology.");
      return;
    }
    setTechName("");
    setMsg(`Added technology "${json.technology.tech_name}".`);
    await loadAll();
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const res = await fetch("/api/admin/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        course_code: courseCode,
        course_name: courseName,
        category: courseCat,
        credit_hours: Number(creditHours),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErr(json.error || "Failed to add course.");
      return;
    }
    setCourseCode("");
    setCourseName("");
    setMsg(`Added course "${json.course.course_code}".`);
    await loadAll();
  };

  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const res = await fetch("/api/admin/resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        skill_id: Number(resSkillId),
        title: resTitle,
        platform: resPlatform,
        difficulty: resDifficulty,
        resource_url: resUrl,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setErr(json.error || "Failed to add learning resource.");
      return;
    }
    setResTitle("");
    setResPlatform("");
    setResUrl("https://");
    setMsg(`Added learning resource "${json.resource.title}".`);
    await loadAll();
  };

  if (loading) {
    return (
      <AppShell user={user} dbStatus={dbStatus} title="Admin Catalog CRUD">
        <div className="h-64 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--card)]" />
      </AppShell>
    );
  }

  return (
    <AppShell
      user={user}
      dbStatus={dbStatus}
      title="Admin Catalog & Schema CRUD"
      subtitle="Create and manage Career_Paths, Skills, Technologies, Courses, and Learning_Resources"
    >
      <div className="space-y-4">
        {msg && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
            {msg}
          </div>
        )}
        {err && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
            {err}
          </div>
        )}

        <Tabs defaultValue="careers">
          <TabsList>
            <TabsTrigger value="careers">
              <Briefcase className="h-4 w-4" />
              Careers ({careers.length})
            </TabsTrigger>
            <TabsTrigger value="skills">
              <Award className="h-4 w-4" />
              Skills ({skills.length})
            </TabsTrigger>
            <TabsTrigger value="technologies">
              <Cpu className="h-4 w-4" />
              Technologies ({technologies.length})
            </TabsTrigger>
            <TabsTrigger value="courses">
              <GraduationCap className="h-4 w-4" />
              Courses ({courses.length})
            </TabsTrigger>
            <TabsTrigger value="resources">
              <BookOpen className="h-4 w-4" />
              Resources ({resources.length})
            </TabsTrigger>
          </TabsList>

          {/* CAREERS */}
          <TabsContent value="careers" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Add Career Path + Skill Benchmarks</CardTitle>
                <CardDescription>
                  Inserts into `dbo.Career_Paths` and `dbo.Career_Skill_Requirements`
                  transactionally.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateCareer} className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-4">
                    <div className="space-y-1 sm:col-span-2">
                      <Label>Career Name</Label>
                      <Input
                        required
                        value={careerName}
                        onChange={(e) => setCareerName(e.target.value)}
                        placeholder="Platform Reliability Engineer"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Domain</Label>
                      <Input
                        required
                        value={careerDomain}
                        onChange={(e) => setCareerDomain(e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label>Salary USD</Label>
                        <Input
                          type="number"
                          required
                          value={careerSalary}
                          onChange={(e) => setCareerSalary(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Demand</Label>
                        <Select
                          value={careerDemand}
                          onChange={(e) =>
                            setCareerDemand(e.target.value as DemandLevel)
                          }
                        >
                          <option value="Very High">Very High</option>
                          <option value="High">High</option>
                          <option value="Moderate">Moderate</option>
                        </Select>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label>Description</Label>
                    <Textarea
                      required
                      value={careerDesc}
                      onChange={(e) => setCareerDesc(e.target.value)}
                      placeholder="Short role summary..."
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="grid grid-cols-4 gap-2 rounded-lg border border-[var(--border)] p-3">
                      <div className="col-span-2 space-y-1">
                        <Label>Skill #1</Label>
                        <Select
                          value={reqSkill1}
                          onChange={(e) => setReqSkill1(e.target.value)}
                        >
                          {skills.map((s) => (
                            <option key={s.skill_id} value={s.skill_id}>
                              {s.skill_name}
                            </option>
                          ))}
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label>Score</Label>
                        <Input
                          type="number"
                          step="0.5"
                          min="1"
                          max="10"
                          value={reqScore1}
                          onChange={(e) => setReqScore1(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Weight</Label>
                        <Input
                          type="number"
                          step="0.05"
                          min="0.05"
                          max="1"
                          value={reqWeight1}
                          onChange={(e) => setReqWeight1(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-2 rounded-lg border border-[var(--border)] p-3">
                      <div className="col-span-2 space-y-1">
                        <Label>Skill #2</Label>
                        <Select
                          value={reqSkill2}
                          onChange={(e) => setReqSkill2(e.target.value)}
                        >
                          {skills.map((s) => (
                            <option key={s.skill_id} value={s.skill_id}>
                              {s.skill_name}
                            </option>
                          ))}
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label>Score</Label>
                        <Input
                          type="number"
                          step="0.5"
                          min="1"
                          max="10"
                          value={reqScore2}
                          onChange={(e) => setReqScore2(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Weight</Label>
                        <Input
                          type="number"
                          step="0.05"
                          min="0.05"
                          max="1"
                          value={reqWeight2}
                          onChange={(e) => setReqWeight2(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                  <Button type="submit">
                    <Plus className="h-4 w-4" />
                    Create Career Path
                  </Button>
                </form>
              </CardContent>
            </Card>

            <div className="grid gap-3 md:grid-cols-2">
              {careers.map((c) => (
                <Card key={c.career_id}>
                  <CardContent className="flex items-start justify-between gap-3 p-4">
                    <div className="space-y-1">
                      <div className="font-semibold text-sm">{c.career_name}</div>
                      <div className="text-xs text-[var(--muted-foreground)]">
                        {c.domain} · {formatCurrency(c.avg_salary_usd)} · {c.demand_level}
                      </div>
                      <div className="text-[11px] text-[var(--muted-foreground)]">
                        {c.prediction_count} predictions · {c.requirements.length} skill
                        benchmarks
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        handleDelete(
                          `/api/admin/careers/${c.career_id}`,
                          c.career_name
                        )
                      }
                      aria-label={`Delete ${c.career_name}`}
                    >
                      <Trash2 className="h-4 w-4 text-rose-500" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* SKILLS */}
          <TabsContent value="skills" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Add Skill (`dbo.Skills`)</CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleCreateSkill}
                  className="grid gap-3 sm:grid-cols-4 sm:items-end"
                >
                  <div className="space-y-1">
                    <Label>Skill Name</Label>
                    <Input
                      required
                      value={skillName}
                      onChange={(e) => setSkillName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Category</Label>
                    <Input
                      required
                      value={skillCat}
                      onChange={(e) => setSkillCat(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2 flex gap-2">
                    <div className="flex-1 space-y-1">
                      <Label>Description</Label>
                      <Input
                        required
                        value={skillDesc}
                        onChange={(e) => setSkillDesc(e.target.value)}
                      />
                    </div>
                    <Button type="submit" className="self-end">
                      <Plus className="h-4 w-4" />
                      Add
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {skills.map((s) => (
                <Card key={s.skill_id}>
                  <CardContent className="flex items-start justify-between gap-2 p-4">
                    <div>
                      <div className="font-semibold text-sm">{s.skill_name}</div>
                      <Badge variant="outline" className="mt-1">
                        {s.category}
                      </Badge>
                      <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                        {s.description}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        handleDelete(`/api/admin/skills/${s.skill_id}`, s.skill_name)
                      }
                    >
                      <Trash2 className="h-4 w-4 text-rose-500" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* TECHNOLOGIES */}
          <TabsContent value="technologies" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Add Technology (`dbo.Technologies`)</CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleCreateTech}
                  className="grid gap-3 sm:grid-cols-3 sm:items-end"
                >
                  <div className="space-y-1">
                    <Label>Technology Name</Label>
                    <Input
                      required
                      value={techName}
                      onChange={(e) => setTechName(e.target.value)}
                      placeholder="Rust / Kubernetes"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Type</Label>
                    <Select
                      value={techType}
                      onChange={(e) => setTechType(e.target.value as TechType)}
                    >
                      <option value="Language">Language</option>
                      <option value="Framework">Framework</option>
                      <option value="Tool">Tool</option>
                      <option value="Database">Database</option>
                      <option value="Cloud">Cloud</option>
                    </Select>
                  </div>
                  <Button type="submit">
                    <Plus className="h-4 w-4" />
                    Add Technology
                  </Button>
                </form>
              </CardContent>
            </Card>
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {technologies.map((t) => (
                <Card key={t.tech_id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <div className="font-semibold text-sm">{t.tech_name}</div>
                      <Badge variant="outline" className="mt-1">
                        {t.tech_type}
                      </Badge>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        handleDelete(
                          `/api/admin/technologies/${t.tech_id}`,
                          t.tech_name
                        )
                      }
                    >
                      <Trash2 className="h-4 w-4 text-rose-500" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* COURSES */}
          <TabsContent value="courses" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Add Course (`dbo.Courses`)</CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleCreateCourse}
                  className="grid gap-3 sm:grid-cols-5 sm:items-end"
                >
                  <div className="space-y-1">
                    <Label>Code</Label>
                    <Input
                      required
                      value={courseCode}
                      onChange={(e) => setCourseCode(e.target.value)}
                      placeholder="CSE430"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <Label>Course Name</Label>
                    <Input
                      required
                      value={courseName}
                      onChange={(e) => setCourseName(e.target.value)}
                      placeholder="System Design & Scalability"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Category</Label>
                    <Input
                      required
                      value={courseCat}
                      onChange={(e) => setCourseCat(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2">
                    <div className="w-20 space-y-1">
                      <Label>Cr</Label>
                      <Input
                        type="number"
                        min="1"
                        max="6"
                        value={creditHours}
                        onChange={(e) => setCreditHours(e.target.value)}
                      />
                    </div>
                    <Button type="submit" className="self-end">
                      <Plus className="h-4 w-4" />
                      Add
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((c) => (
                <Card key={c.course_id}>
                  <CardContent className="flex items-start justify-between gap-2 p-4">
                    <div>
                      <div className="font-semibold text-sm">
                        {c.course_code} · {c.course_name}
                      </div>
                      <div className="mt-1 text-xs text-[var(--muted-foreground)]">
                        {c.category} · {c.credit_hours} credit hours
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        handleDelete(
                          `/api/admin/courses/${c.course_id}`,
                          c.course_code
                        )
                      }
                    >
                      <Trash2 className="h-4 w-4 text-rose-500" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* LEARNING RESOURCES */}
          <TabsContent value="resources" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Add Learning Resource (`dbo.Learning_Resources`)</CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={handleCreateResource}
                  className="grid gap-3 sm:grid-cols-5 sm:items-end"
                >
                  <div className="space-y-1">
                    <Label>Skill</Label>
                    <Select
                      value={resSkillId}
                      onChange={(e) => setResSkillId(e.target.value)}
                    >
                      {skills.map((s) => (
                        <option key={s.skill_id} value={s.skill_id}>
                          {s.skill_name}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label>Title</Label>
                    <Input
                      required
                      value={resTitle}
                      onChange={(e) => setResTitle(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Platform</Label>
                    <Input
                      required
                      value={resPlatform}
                      onChange={(e) => setResPlatform(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Difficulty</Label>
                    <Select
                      value={resDifficulty}
                      onChange={(e) =>
                        setResDifficulty(e.target.value as DifficultyLevel)
                      }
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </Select>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex-1 space-y-1">
                      <Label>URL</Label>
                      <Input
                        type="url"
                        required
                        value={resUrl}
                        onChange={(e) => setResUrl(e.target.value)}
                      />
                    </div>
                    <Button type="submit" className="self-end">
                      <Plus className="h-4 w-4" />
                      Add
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {resources.map((r) => (
                <Card key={r.resource_id}>
                  <CardContent className="flex items-start justify-between gap-2 p-4">
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-sm">{r.title}</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        <Badge variant="secondary">{r.skill_name}</Badge>
                        <Badge variant="outline">
                          {r.platform} · {r.difficulty}
                        </Badge>
                      </div>
                      <div className="mt-1 truncate text-[11px] text-[var(--muted-foreground)]">
                        {r.resource_url}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        handleDelete(
                          `/api/admin/resources/${r.resource_id}`,
                          r.title
                        )
                      }
                    >
                      <Trash2 className="h-4 w-4 text-rose-500" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
