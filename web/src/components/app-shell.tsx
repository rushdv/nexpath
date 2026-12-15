"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Compass,
  Database,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { DbStatus, PublicStudent } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const studentNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profile", label: "Profile & Skills", icon: UserCog },
  { href: "/predict", label: "Career Predictor", icon: Sparkles },
  { href: "/roadmap", label: "Skill Gap Roadmap", icon: Compass },
  { href: "/careers", label: "Career Explorer", icon: Briefcase },
  { href: "/report", label: "Career Report", icon: FileText },
];

const adminNav: NavItem[] = [
  { href: "/admin", label: "Admin Analytics", icon: BarChart3 },
  { href: "/admin/students", label: "Students Manager", icon: Users },
  { href: "/admin/catalog", label: "Catalog & CRUD", icon: BookOpen },
];

export function AppShell({
  user,
  dbStatus,
  title,
  subtitle,
  actions,
  children,
}: {
  user: PublicStudent | null;
  dbStatus: DbStatus | null;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const dark = useSyncExternalStore(
    (cb) => {
      window.addEventListener("nexpath-theme-change", cb);
      return () => window.removeEventListener("nexpath-theme-change", cb);
    },
    () => document.documentElement.classList.contains("dark"),
    () => false
  );

  const toggleTheme = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("nexpath-theme", next ? "dark" : "light");
    } catch {
      // ignore storage failure
    }
    window.dispatchEvent(new Event("nexpath-theme-change"));
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const renderLinks = (items: NavItem[]) =>
    items.map((item) => {
      const Icon = item.icon;
      const active =
        pathname === item.href ||
        (item.href !== "/admin" &&
          item.href !== "/" &&
          pathname.startsWith(item.href + "/"));
      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setMobileOpen(false)}
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            active
              ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-xs"
              : "text-[var(--muted-foreground)] hover:bg-[var(--accent)] hover:text-[var(--foreground)]"
          )}
        >
          <Icon className="h-4 w-4 shrink-0" />
          <span>{item.label}</span>
        </Link>
      );
    });

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <Link href="/" className="flex items-center gap-2.5 px-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)] text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight">NexPath</div>
            <div className="text-[11px] font-medium text-[var(--muted-foreground)]">
              v3.0 · 3NF Career Analytics
            </div>
          </div>
        </Link>

        {user ? (
          <>
            <div className="space-y-1">
              <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                Student Workspace
              </div>
              <nav className="space-y-1">{renderLinks(studentNav)}</nav>
            </div>

            {user.role === "admin" && (
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[var(--primary)]" />
                  <span>Administration</span>
                </div>
                <nav className="space-y-1">{renderLinks(adminNav)}</nav>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-1">
            <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
              Explore
            </div>
            <nav className="space-y-1">
              {renderLinks([
                { href: "/careers", label: "Career Explorer", icon: Briefcase },
              ])}
            </nav>
          </div>
        )}
      </div>

      <div className="space-y-3 border-t border-[var(--border)] pt-4">
        {dbStatus && (
          <div className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/50 p-2.5 text-xs">
            <div className="flex items-center gap-1.5 font-medium">
              <Database className="h-3.5 w-3.5 text-[var(--primary)]" />
              <span>
                {dbStatus.connected
                  ? "MS SQL Server · Live"
                  : "Demo Mode · 12-Table Seed"}
              </span>
            </div>
            <div className="mt-0.5 truncate text-[11px] text-[var(--muted-foreground)]">
              {dbStatus.database} ({dbStatus.server})
            </div>
          </div>
        )}

        {user ? (
          <div className="space-y-2 rounded-lg border border-[var(--border)] p-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">
                  {user.full_name}
                </div>
                <div className="truncate text-xs text-[var(--muted-foreground)]">
                  {user.student_code} · {user.dept_code}
                </div>
              </div>
              <Badge variant={user.role === "admin" ? "indigo" : "emerald"}>
                {user.role}
              </Badge>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={handleLogout}
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Link href="/login">
              <Button className="w-full" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" className="w-full" size="sm">
                Create Account
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 border-r border-[var(--border)] bg-[var(--card)] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 bg-[var(--card)] border-r border-[var(--border)]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1.5 hover:bg-[var(--accent)]"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--card)]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <Button
                variant="outline"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </Button>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold tracking-tight sm:text-xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-xs text-[var(--muted-foreground)] sm:text-sm">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {actions}
              <Button
                variant="outline"
                size="icon"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                title={dark ? "Switch to light mode" : "Switch to dark mode"}
              >
                {dark ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}
