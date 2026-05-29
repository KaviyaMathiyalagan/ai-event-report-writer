import { createFileRoute, useNavigate } from "@tanstack/react-router";
import AppShell from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  GraduationCap, Mic, Code2, Users, Trophy, Palette, Video, UserRound,
} from "lucide-react";

export const Route = createFileRoute("/templates")({
  head: () => ({ meta: [{ title: "Templates — ReportGenius" }] }),
  component: Templates,
});

const templates = [
  { type: "Workshop", icon: GraduationCap, desc: "Hands-on practical learning sessions", tint: "from-violet-500 to-fuchsia-500" },
  { type: "Seminar", icon: Mic, desc: "Academic discussion and knowledge sharing", tint: "from-sky-500 to-blue-500" },
  { type: "Webinar", icon: Video, desc: "Virtual interactive learning session", tint: "from-cyan-500 to-sky-500" },
  { type: "Guest Lecture", icon: UserRound, desc: "Expert speaker-led knowledge session", tint: "from-amber-500 to-orange-500" },
  { type: "Symposium", icon: Users, desc: "Technical presentations and showcases", tint: "from-rose-500 to-pink-500" },
  { type: "Hackathon", icon: Code2, desc: "Innovation-driven competitive coding event", tint: "from-emerald-500 to-teal-500" },
  { type: "Cultural Event", icon: Palette, desc: "Celebration-focused creative event format", tint: "from-indigo-500 to-purple-500" },
  { type: "Sports Event", icon: Trophy, desc: "Results and performance-driven event format", tint: "from-stone-500 to-zinc-500" },
];

function Templates() {
  const navigate = useNavigate();
  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Templates</h1>
          <p className="text-muted-foreground mt-1">Pick a starting point — the AI will tune the tone automatically.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {templates.map((t) => {
            const Icon = t.icon;
            return (
              <Card key={t.type} className="p-6 hover-lift relative overflow-hidden group">
                <div className={`absolute -right-8 -top-8 w-32 h-32 rounded-full bg-gradient-to-br ${t.tint} opacity-15 blur-2xl group-hover:opacity-30 transition`} />
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${t.tint} text-white flex items-center justify-center mb-4 shadow`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold">{t.type}</h3>
                <p className="text-sm text-muted-foreground mt-1 mb-5">{t.desc}</p>
                <Button size="sm" className="w-full" onClick={() => navigate({ to: "/create-report", search: { template: t.type } })}>
                  Use template
                </Button>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
