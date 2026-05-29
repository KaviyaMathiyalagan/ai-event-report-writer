import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import AppShell from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getReports, REPORTS_UPDATED_EVENT } from "@/utils/storage";
import {
  FileText, Sparkles, Download, CalendarDays, LayoutTemplate, Plus, ArrowRight,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid,
} from "recharts";
import type { ReportData } from "@/types/report";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — ReportGenius" }] }),
  component: Dashboard,
});

function Dashboard() {
  const [reports, setReports] = useState<ReportData[]>([]);
  useEffect(() => {
    const refreshReports = () => setReports(getReports());
    refreshReports();
    window.addEventListener(REPORTS_UPDATED_EVENT, refreshReports);
    window.addEventListener("storage", refreshReports);
    return () => {
      window.removeEventListener(REPORTS_UPDATED_EVENT, refreshReports);
      window.removeEventListener("storage", refreshReports);
    };
  }, []);

  const total = reports.length;
  const aiCount = reports.length;
  const recentEvents = reports.slice(0, 5);

  const trend = last7Days().map((d) => ({
    day: d.label,
    reports: reports.filter(r => sameDay(r.createdAt, d.ts)).length,
  }));
  const byType = Object.entries(reports.reduce<Record<string, number>>((acc, r) => {
    acc[r.eventType] = (acc[r.eventType] || 0) + 1; return acc;
  }, {})).map(([type, count]) => ({ type, count }));

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-3xl p-8 md:p-10 gradient-hero text-primary-foreground shadow-glow">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, white 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs bg-white/15 backdrop-blur px-3 py-1 rounded-full mb-3">
                <Sparkles className="w-3.5 h-3.5" /> AI-powered report generation
              </div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Welcome back 👋</h1>
              <p className="opacity-90 mt-1 max-w-xl">Generate beautifully formatted, institutional-grade event reports in seconds.</p>
            </div>
            <Link to="/create-report">
              <Button size="lg" className="bg-white text-primary hover:bg-white/90 shadow-lg">
                <Plus className="w-4 h-4 mr-2" /> Create new report
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <StatCard icon={FileText} label="Total Reports" value={total} tint="from-violet-500 to-fuchsia-500" />
          <StatCard icon={Sparkles} label="AI Generated" value={aiCount} tint="from-sky-500 to-violet-500" />
          <StatCard icon={Download} label="Downloads" value={total * 2} tint="from-emerald-500 to-teal-500" />
          <StatCard icon={CalendarDays} label="Recent Events" value={recentEvents.length} tint="from-amber-500 to-rose-500" />
          <StatCard icon={LayoutTemplate} label="Templates" value={8} tint="from-indigo-500 to-purple-500" />
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-6 hover-lift">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold">Reports activity</h3>
                <p className="text-xs text-muted-foreground">Last 7 days</p>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend}>
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.65 0.21 285)" stopOpacity={0.6} />
                      <stop offset="100%" stopColor="oklch(0.65 0.21 285)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="day" stroke="currentColor" fontSize={12} />
                  <YAxis stroke="currentColor" fontSize={12} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                  <Area type="monotone" dataKey="reports" stroke="oklch(0.6 0.21 285)" fill="url(#g1)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-6 hover-lift">
            <h3 className="font-semibold mb-1">By event type</h3>
            <p className="text-xs text-muted-foreground mb-4">Distribution</p>
            <div className="h-64">
              {byType.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-muted-foreground">No data yet — create your first report</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byType}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                    <XAxis dataKey="type" stroke="currentColor" fontSize={11} />
                    <YAxis stroke="currentColor" fontSize={12} allowDecimals={false} />
                    <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                    <Bar dataKey="count" fill="oklch(0.65 0.21 285)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>
        </div>

        {/* Quick actions + recent */}
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="p-6 hover-lift">
            <h3 className="font-semibold mb-4">Quick actions</h3>
            <div className="space-y-2">
              <QuickAction to="/create-report" label="Create Report" />
              <QuickAction to="/ai-tools" label="Generate AI Content" />
              <QuickAction to="/templates" label="Browse Templates" />
              <QuickAction to="/recent-reports" label="Recent Reports" />
            </div>
          </Card>

          <Card className="lg:col-span-2 p-6 hover-lift">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Recent reports</h3>
              <Link to="/recent-reports" className="text-xs text-primary hover:underline">View all</Link>
            </div>
            {recentEvents.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">No reports yet — get started by creating one.</div>
            ) : (
              <ul className="divide-y">
                {recentEvents.map((r) => (
                  <li key={r.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium">{r.eventName}</div>
                      <div className="text-xs text-muted-foreground">
                        {r.eventType} • {new Date(r.createdAt).toLocaleString()}
                        {r.tone ? ` • ${r.tone}` : ""}
                        {r.reportLength ? ` • ${r.reportLength}` : ""}
                      </div>
                    </div>
                    <Link to="/recent-reports" className="text-xs text-primary">Open</Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

function StatCard({ icon: Icon, label, value, tint }: { icon: any; label: string; value: number; tint: string }) {
  return (
    <Card className="p-5 hover-lift relative overflow-hidden">
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full bg-gradient-to-br ${tint} opacity-20 blur-2xl`} />
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${tint} flex items-center justify-center text-white mb-3`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-2xl font-bold tracking-tight">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </Card>
  );
}

function QuickAction({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="flex items-center justify-between px-4 py-3 rounded-xl border hover:border-primary hover:bg-accent transition group">
      <span className="text-sm font-medium">{label}</span>
      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
    </Link>
  );
}

function last7Days() {
  const out: { label: string; ts: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    out.push({ label: d.toLocaleDateString("en", { weekday: "short" }), ts: d.setHours(0, 0, 0, 0) });
  }
  return out;
}
function sameDay(a: number, b: number) {
  const da = new Date(a), db = new Date(b);
  return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate();
}
