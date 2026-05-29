import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import AppShell from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { deleteReport, getReports, REPORTS_UPDATED_EVENT } from "@/utils/storage";
import type { ReportData } from "@/types/report";
import { Eye, Trash2, Download, Search, FileType } from "lucide-react";
import { exportPdf } from "@/utils/exportPdf";
import { exportDocx } from "@/utils/exportDocx";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/recent-reports")({
  head: () => ({ meta: [{ title: "Recent Reports — ReportGenius" }] }),
  component: RecentReports,
});

function RecentReports() {
  const [reports, setReports] = useState<ReportData[]>([]);
  const [q, setQ] = useState("");
  const [type, setType] = useState<string>("all");
  const [sort, setSort] = useState<"new" | "old">("new");
  const [open, setOpen] = useState<ReportData | null>(null);

  const refresh = () => setReports(getReports());
  useEffect(() => {
    refresh();
    window.addEventListener(REPORTS_UPDATED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(REPORTS_UPDATED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const filtered = useMemo(() => {
    let r = reports.filter(x =>
      x.eventName.toLowerCase().includes(q.toLowerCase()) ||
      x.department.toLowerCase().includes(q.toLowerCase())
    );
    if (type !== "all") r = r.filter(x => x.eventType === type);
    r.sort((a, b) => sort === "new" ? b.createdAt - a.createdAt : a.createdAt - b.createdAt);
    return r;
  }, [reports, q, type, sort]);

  const remove = (id: string) => { deleteReport(id); refresh(); toast.success("Report deleted"); };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Recent reports</h1>
          <p className="text-muted-foreground mt-1">All your saved reports in one place.</p>
        </div>

        <Card className="p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search by event or department…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="md:w-48"><SelectValue placeholder="All types" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {["Workshop", "Seminar", "Webinar", "Guest Lecture", "Symposium", "Hackathon", "Cultural Event", "Sports Event"].map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(v) => setSort(v as "new" | "old")}>
            <SelectTrigger className="md:w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="new">Newest first</SelectItem>
              <SelectItem value="old">Oldest first</SelectItem>
            </SelectContent>
          </Select>
        </Card>

        {filtered.length === 0 ? (
          <Card className="p-16 text-center text-muted-foreground">No reports found.</Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(r => (
              <Card key={r.id} className="p-5 hover-lift flex flex-col">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold leading-tight">{r.eventName}</h3>
                    <div className="text-xs text-muted-foreground mt-1">{r.eventType} • {new Date(r.eventDate || r.createdAt).toLocaleDateString()}</div>
                  </div>
                  <span className="text-[10px] px-2 py-1 rounded-full bg-accent text-accent-foreground">{r.department || "—"}</span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-3 flex-1">{r.generated.introduction}</p>
                <div className="flex flex-wrap gap-2 mt-4">
                  <Button size="sm" variant="outline" onClick={() => setOpen(r)}><Eye className="w-4 h-4 mr-1" />Preview</Button>
                  <Button size="sm" variant="outline" onClick={() => exportPdf(r)}><Download className="w-4 h-4 mr-1" />PDF</Button>
                  <Button size="sm" variant="outline" onClick={() => exportDocx(r)}><FileType className="w-4 h-4 mr-1" />DOCX</Button>
                  <Button size="sm" variant="ghost" className="text-destructive ml-auto" onClick={() => remove(r.id)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
          <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{open?.eventName}</DialogTitle></DialogHeader>
            {open && (
              <article className="space-y-4" style={{ fontFamily: "Georgia, serif" }}>
                <h2 className="font-bold uppercase">Introduction</h2>
                <p className="text-justify leading-7">{open.generated.introduction}</p>
                <h2 className="font-bold uppercase">Event Record</h2>
                {open.photos.length > 0 && (
                  <div className="flex flex-col items-center gap-3">
                    {open.photos.map((p, i) => <img key={i} src={p} className="rounded" style={{ width: "8cm", height: "6cm", objectFit: "cover" }} />)}
                  </div>
                )}
                <p className="text-justify leading-7">{open.generated.eventRecord}</p>
                <h2 className="font-bold uppercase">Conclusion</h2>
                <p className="text-justify leading-7">{open.generated.conclusion}</p>
              </article>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AppShell>
  );
}
