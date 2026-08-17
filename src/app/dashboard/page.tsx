import Link from "next/link";
import { cn, formatCurrency, formatNumber } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowUpRight,
  Code2,
  Copy,
  FileCode2,
  Key,
  LayoutDashboard,
  Plus,
  Store,
} from "lucide-react";

// ─── Mock Data ───────────────────────────────────────────────────────────────

const stats = [
  {
    label: "Total Compiles",
    value: formatNumber(12480),
    change: "+12%",
    changeType: "positive" as const,
    icon: Code2,
  },
  {
    label: "Compute Used",
    value: formatNumber(2_400_000),
    suffix: "tokens",
    progress: 68,
    icon: LayoutDashboard,
  },
  {
    label: "Revenue (MTD)",
    value: formatCurrency(4280),
    change: "+8%",
    changeType: "positive" as const,
    icon: LayoutDashboard,
  },
  {
    label: "Active Projects",
    value: "7",
    icon: FileCode2,
  },
];

const recentProjects = [
  {
    name: "Kernel Engine v2",
    status: "active",
    lastModified: "2 hours ago",
    compiles: 1240,
  },
  {
    name: "Compute Pipeline",
    status: "building",
    lastModified: "5 hours ago",
    compiles: 890,
  },
  {
    name: "UI Component Lib",
    status: "completed",
    lastModified: "1 day ago",
    compiles: 3120,
  },
  {
    name: "WASM Runtime",
    status: "failed",
    lastModified: "3 days ago",
    compiles: 450,
  },
  {
    name: "API Middleware",
    status: "active",
    lastModified: "1 week ago",
    compiles: 2890,
  },
] as const;

const usageData = [
  { day: "Mon", value: 340 },
  { day: "Tue", value: 520 },
  { day: "Wed", value: 410 },
  { day: "Thu", value: 680 },
  { day: "Fri", value: 590 },
  { day: "Sat", value: 220 },
  { day: "Sun", value: 180 },
];

const apiKeys = [
  { id: 1, key: "vk_****1234", created: "2025-01-15" },
  { id: 2, key: "vk_****5678", created: "2025-02-28" },
];

const quickActions = [
  {
    title: "Open Editor",
    description: "Launch the visual node editor to build compiler pipelines.",
    href: "/editor",
    icon: Code2,
  },
  {
    title: "View Store",
    description: "Browse and manage your published devtools products.",
    href: "/store",
    icon: Store,
  },
  {
    title: "API Docs",
    description: "Read the full API reference and integration guides.",
    href: "https://docs.valoric.dev",
    icon: FileCode2,
    external: true,
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const maxUsage = Math.max(...usageData.map((d) => d.value));

// ─── Page ────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* ── Header ─────────────────────────────────────────────── */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Welcome back, developer
            </p>
          </div>
          <Button size="md">
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </div>

        {/* ── Stats Row ──────────────────────────────────────────── */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-muted-foreground">
                      {stat.label}
                    </span>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-3xl font-bold tracking-tight font-mono">
                      {stat.value}
                    </span>
                    {stat.suffix && (
                      <span className="text-sm text-muted-foreground">
                        {stat.suffix}
                      </span>
                    )}
                  </div>
                  <div className="mt-3">
                    {"progress" in stat && stat.progress !== undefined ? (
                      <div className="space-y-1.5">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${stat.progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {stat.progress}% of quota
                        </span>
                      </div>
                    ) : stat.change ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                        <ArrowUpRight className="h-3 w-3" />
                        {stat.change} from last month
                      </span>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* ── Main Grid: Projects + Usage ────────────────────────── */}
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {/* Recent Projects Table */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Projects</CardTitle>
              <CardDescription>
                Your latest compiler projects and their status.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="px-6 pb-3 text-left font-medium text-muted-foreground">
                        Name
                      </th>
                      <th className="px-6 pb-3 text-left font-medium text-muted-foreground">
                        Status
                      </th>
                      <th className="hidden px-6 pb-3 text-left font-medium text-muted-foreground sm:table-cell">
                        Last Modified
                      </th>
                      <th className="hidden px-6 pb-3 text-right font-medium text-muted-foreground md:table-cell">
                        Compiles
                      </th>
                      <th className="px-6 pb-3 text-right font-medium text-muted-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentProjects.map((project) => (
                      <tr
                        key={project.name}
                        className="border-b border-border/50 last:border-0 transition-colors hover:bg-muted/30"
                      >
                        <td className="px-6 py-4 font-medium text-foreground">
                          {project.name}
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={project.status} />
                        </td>
                        <td className="hidden px-6 py-4 text-muted-foreground sm:table-cell">
                          {project.lastModified}
                        </td>
                        <td className="hidden px-6 py-4 text-right font-mono text-muted-foreground md:table-cell">
                          {formatNumber(project.compiles)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Button variant="ghost" size="sm">
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Usage Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Compute Usage</CardTitle>
              <CardDescription>Last 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-3" style={{ height: "180px" }}>
                {usageData.map((day) => {
                  const heightPercent = (day.value / maxUsage) * 100;
                  return (
                    <div
                      key={day.day}
                      className="flex flex-1 flex-col items-center gap-2"
                    >
                      <div className="relative w-full flex-1 flex items-end">
                        <div
                          className={cn(
                            "w-full rounded-t-md bg-primary/80 transition-all duration-300 hover:bg-primary",
                            "min-h-[8px]",
                          )}
                          style={{ height: `${heightPercent}%` }}
                          title={`${day.value}k tokens`}
                        />
                      </div>
                      <span className="text-[10px] font-medium text-muted-foreground">
                        {day.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Bottom Grid: API Keys + Quick Actions ──────────────── */}
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          {/* API Keys */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Key className="h-4 w-4 text-muted-foreground" />
                <CardTitle>API Keys</CardTitle>
              </div>
              <CardDescription>
                Manage your API keys for programmatic access.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {apiKeys.map((apiKey) => (
                <div
                  key={apiKey.id}
                  className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2.5"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-mono text-sm text-foreground">
                      {apiKey.key}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Created {apiKey.created}
                    </span>
                  </div>
                  <Button variant="ghost" size="sm" className="shrink-0">
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" size="sm" className="w-full">
                Generate New Key
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="lg:col-span-2">
            <h2 className="mb-4 text-lg font-semibold tracking-tight text-foreground">
              Quick Actions
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {quickActions.map((action) => {
                const Icon = action.icon;
                const isExternal = "external" in action && action.external;
                const Wrapper = isExternal ? "a" : Link;
                const wrapperProps = isExternal
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {};

                return (
                  <Wrapper
                    key={action.title}
                    href={action.href}
                    {...wrapperProps}
                    className={cn(
                      "group flex flex-col rounded-xl border border-border bg-card p-5 transition-all duration-200",
                      "hover:border-primary/50 hover:bg-muted/30",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-foreground">
                      {action.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {action.description}
                    </p>
                  </Wrapper>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Status Badge Helper ─────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const variantMap: Record<
    string,
    "success" | "warning" | "destructive" | "default"
  > = {
    active: "success",
    completed: "success",
    building: "warning",
    failed: "destructive",
  };

  return <Badge variant={variantMap[status] ?? "default"}>{status}</Badge>;
}
