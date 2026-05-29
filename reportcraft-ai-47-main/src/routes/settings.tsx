import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { clearReports, getTheme, setTheme } from "@/utils/storage";
import { toast } from "sonner";
import { Moon, Sun, Trash2, Sparkles } from "lucide-react";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — ReportGenius" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const [dark, setDark] = useState(false);
  const [pref, setPref] = useState({ pdf: true, docx: true });

  useEffect(() => { setDark(getTheme() === "dark"); }, []);

  const onToggle = (v: boolean) => { setDark(v); setTheme(v ? "dark" : "light"); };

  return (
    <AppShell>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">Personalize your ReportGenius experience.</p>
        </div>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {dark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              <div>
                <Label className="text-base">Dark mode</Label>
                <p className="text-sm text-muted-foreground">Toggle between light and dark themes</p>
              </div>
            </div>
            <Switch checked={dark} onCheckedChange={onToggle} />
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div>
            <Label className="text-base">Export preferences</Label>
            <p className="text-sm text-muted-foreground">Choose default export formats</p>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Enable PDF export</span>
            <Switch checked={pref.pdf} onCheckedChange={(v) => setPref({ ...pref, pdf: v })} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Enable DOCX export</span>
            <Switch checked={pref.docx} onCheckedChange={(v) => setPref({ ...pref, docx: v })} />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-base">Clear saved reports</Label>
              <p className="text-sm text-muted-foreground">Permanently remove all locally saved reports</p>
            </div>
            <Button variant="destructive" onClick={() => { clearReports(); toast.success("All reports cleared"); }}>
              <Trash2 className="w-4 h-4 mr-2" /> Clear all
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shrink-0"><Sparkles className="w-5 h-5 text-primary-foreground" /></div>
            <div>
              <Label className="text-base">About ReportGenius</Label>
              <p className="text-sm text-muted-foreground mt-1">
                ReportGenius is a premium AI-assisted event report generator for colleges, clubs and institutions.
                Built with React, TanStack Router, Tailwind CSS & love. v1.0
              </p>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
