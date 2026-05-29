import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import AppShell from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Linkedin, Instagram, Youtube, Mic2, HeartHandshake, Award, Copy, Wand2 } from "lucide-react";
import { generateAiContent, type AiTool } from "@/utils/aiTools";
import { toast } from "sonner";

export const Route = createFileRoute("/ai-tools")({
  head: () => ({ meta: [{ title: "AI Tools — ReportGenius" }] }),
  component: AiTools,
});

const tools: { id: AiTool; label: string; icon: any; tint: string }[] = [
  { id: "linkedin", label: "LinkedIn Caption", icon: Linkedin, tint: "from-sky-500 to-blue-600" },
  { id: "instagram", label: "Instagram Caption", icon: Instagram, tint: "from-pink-500 to-rose-500" },
  { id: "youtube", label: "YouTube Description", icon: Youtube, tint: "from-red-500 to-rose-600" },
  { id: "welcome", label: "Welcome Speech", icon: Mic2, tint: "from-amber-500 to-orange-500" },
  { id: "thanks", label: "Vote of Thanks", icon: HeartHandshake, tint: "from-emerald-500 to-teal-500" },
  { id: "certificate", label: "Certificate Content", icon: Award, tint: "from-violet-500 to-fuchsia-500" },
];

function AiTools() {
  const [tool, setTool] = useState<AiTool>("linkedin");
  const [eventName, setEventName] = useState("");
  const [eventType, setEventType] = useState("Workshop");
  const [dept, setDept] = useState("");
  const [output, setOutput] = useState("");

  const generate = () => {
    if (!eventName) { toast.error("Enter event name"); return; }
    setOutput(generateAiContent(tool, eventName, eventType, dept));
    toast.success("Generated");
  };
  const copy = async () => { if (!output) return; await navigator.clipboard.writeText(output); toast.success("Copied"); };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Tools</h1>
          <p className="text-muted-foreground mt-1">Generate captions, speeches & certificate content in one click.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {tools.map((t) => {
            const Icon = t.icon;
            const active = tool === t.id;
            return (
              <button key={t.id} onClick={() => setTool(t.id)}
                className={`p-4 rounded-2xl border text-left hover-lift transition ${active ? "border-primary ring-2 ring-primary/30" : ""}`}>
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${t.tint} text-white flex items-center justify-center mb-3`}><Icon className="w-5 h-5" /></div>
                <div className="font-medium text-sm">{t.label}</div>
              </button>
            );
          })}
        </div>

        <Card className="p-6 grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div><Label>Event Name</Label><Input value={eventName} onChange={(e) => setEventName(e.target.value)} placeholder="e.g. AI for Educators" /></div>
            <div><Label>Event Type</Label><Input value={eventType} onChange={(e) => setEventType(e.target.value)} /></div>
            <div><Label>Department</Label><Input value={dept} onChange={(e) => setDept(e.target.value)} /></div>
            <Button onClick={generate} className="gradient-primary text-primary-foreground shadow-glow"><Wand2 className="w-4 h-4 mr-2" />Generate</Button>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between"><Label>Output</Label>
              <Button size="sm" variant="outline" onClick={copy} disabled={!output}><Copy className="w-4 h-4 mr-1" />Copy</Button>
            </div>
            <Textarea rows={14} value={output} onChange={(e) => setOutput(e.target.value)} placeholder="Generated content will appear here…" />
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
