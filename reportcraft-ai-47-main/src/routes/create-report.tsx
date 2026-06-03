import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import AppShell from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Upload, X, Image as ImageIcon, Wand2, Save, Copy,
  Download, Pencil, FileType, FileDown, Plus, Trash2, CheckCheck,
} from "lucide-react";
import { toast } from "sonner";
import type { EventType, ReportData, ReportLength, ReportSection, ReportTone } from "@/types/report";
import { generateReport } from "@/templates";
import { saveReport } from "@/utils/storage";
import { exportPdf } from "@/utils/exportPdf";
import { exportDocx } from "@/utils/exportDocx";

const DRAFT_KEY = "reportcraft_draft";

const eventTypes: EventType[] = [
  "Workshop", "Seminar", "Webinar", "Guest Lecture", "Symposium",
  "Hackathon", "Cultural Event", "Sports Event", "Project Report",
];

const initial: ReportData = {
  id: "", eventName: "", eventType: "Workshop", eventDate: "", venue: "", department: "",
  institutionName: "", organizedBy: "", chiefGuestName: "", chiefGuestDesignation: "",
  participants: "", facultyCoordinators: "", studentCoordinators: "", objective: "",
  activities: "", outcome: "", acknowledgement: "", conclusion: "", photos: [],
  logos: [], eventDates: [""],
  generated: { introduction: "", eventRecord: "", conclusion: "" },
  tone: "Formal", reportLength: "Medium", createdAt: Date.now(),
  problemStatement: "", technologiesUsed: "", developmentProcess: "",
  eventsConducted: "", technicalEvents: "", nonTechnicalEvents: "",
  topicsCovered: "", projectTheme: "",
};

export const Route = createFileRoute("/create-report")({
  head: () => ({ meta: [{ title: "Create Report — ReportGenius" }] }),
  validateSearch: (s: Record<string, unknown>): { template?: string } => ({ template: (s.template as string) || undefined }),
  component: CreateReport,
});

function CreateReport() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/create-report" });
  const [data, setData] = useState<ReportData>(initial);
  const [preview, setPreview] = useState<ReportData | null>(null);
  const [editing, setEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);
  const logoInput = useRef<HTMLInputElement>(null);

  // ── Restore draft on mount ──────────────────────────────────────────
  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const p = JSON.parse(raw) as ReportData;
        if (p?.id && p?.eventName) {
          setPreview(p);
          setData(p);
          toast.info("Draft restored", { description: p.eventName });
        }
      }
    } catch {}
  }, []);

  // ── Auto-save preview to localStorage (debounced 600 ms) ────────────
  useEffect(() => {
    if (!preview) return;
    const t = setTimeout(() => {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(preview)); } catch {}
    }, 600);
    return () => clearTimeout(t);
  }, [preview]);

  // ── Set event type from URL template param ──────────────────────────
  useEffect(() => {
    if (search.template) {
      const selected = eventTypes.includes(search.template as EventType)
        ? (search.template as EventType) : "Workshop";
      setData((d) => ({ ...d, eventType: selected }));
    }
  }, [search.template]);

  const set = <K extends keyof ReportData>(k: K, v: ReportData[K]) =>
    setData((d) => ({ ...d, [k]: v }));

  // ── Multi-date helpers ──────────────────────────────────────────────
  const activeDates = data.eventDates && data.eventDates.length > 0 ? data.eventDates : [data.eventDate || ""];
  const setDate = (i: number, val: string) => {
    const dates = [...activeDates]; dates[i] = val;
    setData((d) => ({ ...d, eventDates: dates, eventDate: dates[0] || "" }));
  };
  const addDate = () => setData((d) => ({ ...d, eventDates: [...activeDates, ""] }));
  const removeDate = (i: number) => {
    const dates = activeDates.filter((_, idx) => idx !== i);
    setData((d) => ({ ...d, eventDates: dates.length ? dates : [""], eventDate: dates[0] || "" }));
  };

  // ── File helpers ────────────────────────────────────────────────────
  const onFiles = async (files: FileList | null, kind: "logo" | "photos") => {
    if (!files) return;
    const arr = Array.from(files).filter((f) => /image\/(png|jpe?g)/i.test(f.type));
    if (arr.length === 0) { toast.error("Only JPG / PNG images allowed"); return; }
    const urls = await Promise.all(arr.map(toDataUrl));
    if (kind === "logo") setData((d) => ({ ...d, logos: [...(d.logos || []), ...urls] }));
    else setData((d) => ({ ...d, photos: [...d.photos, ...urls] }));
  };
  const onDrop = (e: React.DragEvent) => { e.preventDefault(); onFiles(e.dataTransfer.files, "photos"); };
  const removePhoto = (i: number) => setData((d) => ({ ...d, photos: d.photos.filter((_, idx) => idx !== i) }));
  const removeLogo = (i: number) => setData((d) => ({ ...d, logos: (d.logos || []).filter((_, idx) => idx !== i) }));

  // ── Generate ────────────────────────────────────────────────────────
  const handleGenerate = async () => {
    const missing: string[] = [];
    if (!data.institutionName.trim()) missing.push("Institution Name");
    if (!data.eventName.trim()) missing.push("Event Name");
    const filledDates = activeDates.filter((d) => d.trim());
    if (filledDates.length === 0) missing.push("Event Date");
    if (!data.venue.trim()) missing.push("Venue");
    if (data.eventType === "Project Report" && !data.projectTheme?.trim()) missing.push("Project Theme");
    if (missing.length) { toast.error(`Required: ${missing.join(", ")}`); return; }

    const sortedDates = filledDates.slice().sort();
    const built: ReportData = {
      ...data,
      eventDates: sortedDates,
      eventDate: sortedDates[0],
      id: data.id || crypto.randomUUID(),
      generated: generateReport({ ...data, eventDates: sortedDates, eventDate: sortedDates[0] }),
      createdAt: Date.now(),
    };
    setData(built);
    setPreview(built);
    setEditing(false);
    setIsSaving(true);
    const t = toast.loading("Saving report...");
    try {
      saveReport(built);
      toast.success("Report generated and saved");
    } catch {
      toast.error("Report generated but could not be saved");
    } finally {
      toast.dismiss(t);
      setIsSaving(false);
    }
    setTimeout(() => document.getElementById("preview")?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  // ── Editor helpers ──────────────────────────────────────────────────
  const getSections = (p: ReportData): ReportSection[] =>
    p.generated.sections && p.generated.sections.length > 0 ? p.generated.sections : defaultSections(p);

  const patchSection = (idx: number, patch: Partial<ReportSection>) => {
    if (!preview) return;
    const sections = getSections(preview).map((s, i) => i === idx ? { ...s, ...patch } : s);
    setPreview({ ...preview, generated: { ...preview.generated, sections } });
  };

  const addSection = () => {
    if (!preview) return;
    const sections = [...getSections(preview), { id: crypto.randomUUID(), heading: "New Section", body: "" }];
    setPreview({ ...preview, generated: { ...preview.generated, sections } });
  };

  const removeSection = (idx: number) => {
    if (!preview) return;
    const sections = getSections(preview).filter((_, i) => i !== idx);
    setPreview({ ...preview, generated: { ...preview.generated, sections } });
  };

  const handleSaveChanges = () => {
    if (!preview) return;
    saveReport(preview);
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(preview)); } catch {}
    toast.success("Changes saved");
  };

  const handleCopy = async () => {
    if (!preview) return;
    const sections = getSections(preview);
    const text = `${preview.institutionName.toUpperCase()}\n${preview.eventName.toUpperCase()}\n\n${sections
      .map((s) => `${s.heading.toUpperCase()}\n${s.body}`).join("\n\n")}`;
    await navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const activeLogos = data.logos && data.logos.length > 0 ? data.logos : (data.logo ? [data.logo] : []);

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create event report</h1>
          <p className="text-muted-foreground mt-1">Fill in the details — our AI will craft a polished institutional report for you.</p>
        </div>

        {/* ── Input form ─────────────────────────────────────────────── */}
        <Card className="p-6 md:p-8 space-y-6">
          <div className="grid md:grid-cols-2 gap-5">
            <Field label="Institution Name *">
              <Input value={data.institutionName} onChange={(e) => set("institutionName", e.target.value)} placeholder="e.g. ABC Institute of Technology" />
            </Field>
            <Field label="Event Name *">
              <Input value={data.eventName} onChange={(e) => set("eventName", e.target.value)} placeholder="e.g. AI for Educators Workshop" />
            </Field>
            <Field label="Event Type">
              <Select value={data.eventType} onValueChange={(v) => set("eventType", v as EventType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{eventTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </Field>

            {/* Multi-date */}
            <div className="space-y-1.5">
              <Label>Event Date(s) *</Label>
              <div className="space-y-2">
                {activeDates.map((d, i) => (
                  <div key={i} className="flex gap-2 items-center">
                    <Input type="date" value={d} onChange={(e) => setDate(i, e.target.value)} className="flex-1" />
                    {activeDates.length > 1 && (
                      <button type="button" onClick={() => removeDate(i)} className="text-muted-foreground hover:text-destructive transition">
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={addDate} className="w-full text-xs">
                  <Plus className="w-3 h-3 mr-1" /> Add another date
                </Button>
              </div>
            </div>

            <Field label="Venue *">
              <Input value={data.venue} onChange={(e) => set("venue", e.target.value)} placeholder="Seminar Hall, Block A" />
            </Field>
            <Field label="Department">
              <Input value={data.department} onChange={(e) => set("department", e.target.value)} placeholder="Computer Science & Engineering" />
            </Field>
            <Field label="Tone">
              <Select value={data.tone} onValueChange={(v) => set("tone", v as ReportTone)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Formal">Formal</SelectItem>
                  <SelectItem value="Professional">Professional</SelectItem>
                  <SelectItem value="Simple">Simple</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Report Length">
              <Select value={data.reportLength} onValueChange={(v) => set("reportLength", v as ReportLength)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Short">Short</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Detailed">Detailed</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Organized By">
              <Input value={data.organizedBy} onChange={(e) => set("organizedBy", e.target.value)} placeholder="ABC Institute of Technology" />
            </Field>
            <Field label="Chief Guest Name">
              <Input value={data.chiefGuestName} onChange={(e) => set("chiefGuestName", e.target.value)} />
            </Field>
            <Field label="Chief Guest Designation">
              <Input value={data.chiefGuestDesignation} onChange={(e) => set("chiefGuestDesignation", e.target.value)} />
            </Field>
            <Field label="Number of Participants">
              <Input value={data.participants} onChange={(e) => set("participants", e.target.value)} placeholder="120" />
            </Field>
            <Field label="Faculty Coordinators">
              <Input value={data.facultyCoordinators} onChange={(e) => set("facultyCoordinators", e.target.value)} />
            </Field>
            <Field label="Student Coordinators">
              <Input value={data.studentCoordinators} onChange={(e) => set("studentCoordinators", e.target.value)} />
            </Field>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <Field label="Objective of Event"><Textarea rows={3} value={data.objective} onChange={(e) => set("objective", e.target.value)} /></Field>
            <Field label="Activities Conducted"><Textarea rows={3} value={data.activities} onChange={(e) => set("activities", e.target.value)} /></Field>
            <Field label="Outcome of Event"><Textarea rows={3} value={data.outcome} onChange={(e) => set("outcome", e.target.value)} /></Field>
            <Field label="Acknowledgement"><Textarea rows={3} value={data.acknowledgement} onChange={(e) => set("acknowledgement", e.target.value)} /></Field>
            <Field label="Conclusion (optional notes)"><Textarea rows={3} value={data.conclusion} onChange={(e) => set("conclusion", e.target.value)} /></Field>
          </div>

          {/* Hackathon fields */}
          {data.eventType === "Hackathon" && (
            <div className="grid md:grid-cols-2 gap-5 animate-fade-in">
              <Field label="Problem Statement / Theme"><Textarea rows={3} value={data.problemStatement || ""} onChange={(e) => set("problemStatement", e.target.value)} placeholder="Describe the problem statement or hackathon theme..." /></Field>
              <Field label="Technologies Used"><Textarea rows={3} value={data.technologiesUsed || ""} onChange={(e) => set("technologiesUsed", e.target.value)} placeholder="List the technologies and tools used..." /></Field>
              <Field label="Development Process"><Textarea rows={3} value={data.developmentProcess || ""} onChange={(e) => set("developmentProcess", e.target.value)} placeholder="Describe the development process and methodology..." /></Field>
            </div>
          )}

          {/* Symposium fields */}
          {data.eventType === "Symposium" && (
            <div className="grid md:grid-cols-2 gap-5 animate-fade-in">
              <Field label="Events Conducted"><Textarea rows={3} value={data.eventsConducted || ""} onChange={(e) => set("eventsConducted", e.target.value)} placeholder="Describe the overall events conducted..." /></Field>
              <Field label="Technical Events"><Textarea rows={3} value={data.technicalEvents || ""} onChange={(e) => set("technicalEvents", e.target.value)} placeholder="List technical events and sessions..." /></Field>
              <Field label="Non-Technical Events"><Textarea rows={3} value={data.nonTechnicalEvents || ""} onChange={(e) => set("nonTechnicalEvents", e.target.value)} placeholder="List non-technical events and activities..." /></Field>
            </div>
          )}

          {/* Guest Lecture fields */}
          {data.eventType === "Guest Lecture" && (
            <div className="grid md:grid-cols-2 gap-5 animate-fade-in">
              <Field label="Topics Covered"><Textarea rows={3} value={data.topicsCovered || ""} onChange={(e) => set("topicsCovered", e.target.value)} placeholder="Describe the topics covered in the lecture..." /></Field>
            </div>
          )}

          {/* Project Report fields */}
          {data.eventType === "Project Report" && (
            <div className="grid md:grid-cols-2 gap-5 animate-fade-in">
              <Field label="Project Theme *">
                <Input
                  value={data.projectTheme || ""}
                  onChange={(e) => set("projectTheme", e.target.value)}
                  placeholder="e.g. Smart Campus Management System"
                />
              </Field>
            </div>
          )}

          {/* Uploads */}
          <div className="grid md:grid-cols-2 gap-5">
            <div>
              <Label className="mb-2 block">College Logo(s)</Label>
              <div
                role="button" tabIndex={0}
                onClick={() => logoInput.current?.click()}
                onKeyDown={(e) => e.key === "Enter" && logoInput.current?.click()}
                className="w-full border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-accent/50 transition min-h-[100px]"
              >
                {activeLogos.length > 0 ? (
                  <div className="flex flex-wrap gap-3 items-center justify-center">
                    {activeLogos.map((logo, i) => (
                      <div key={i} className="relative group" onClick={(e) => e.stopPropagation()}>
                        <img src={logo} alt={`logo-${i}`} className="h-16 object-contain" />
                        <button
                          onClick={(e) => { e.stopPropagation(); removeLogo(i); }}
                          className="absolute -top-1 -right-1 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                    <span className="text-xs text-muted-foreground mt-1 w-full text-center">Click to add more</span>
                  </div>
                ) : (
                  <>
                    <Upload className="w-6 h-6 text-muted-foreground mb-2" />
                    <span className="text-sm">Click to upload logo(s)</span>
                    <span className="text-xs text-muted-foreground mt-1">Optional — supports multiple logos</span>
                  </>
                )}
              </div>
              <input ref={logoInput} type="file" accept="image/png,image/jpeg" multiple hidden onChange={(e) => onFiles(e.target.files, "logo")} />
            </div>

            <div>
              <Label className="mb-2 block">Event Photos</Label>
              <div
                onDrop={onDrop} onDragOver={(e) => e.preventDefault()}
                onClick={() => photoInput.current?.click()}
                className="w-full border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-accent/50 transition"
              >
                <ImageIcon className="w-6 h-6 text-muted-foreground mb-2" />
                <span className="text-sm">Drag & drop or click to upload (JPG / PNG)</span>
              </div>
              <input ref={photoInput} type="file" multiple accept="image/png,image/jpeg" hidden onChange={(e) => onFiles(e.target.files, "photos")} />
              {data.photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-3">
                  {data.photos.map((p, i) => (
                    <div key={i} className="relative group rounded-lg overflow-hidden border">
                      <img src={p} className="w-full h-20 object-cover" alt="" />
                      <button onClick={() => removePhoto(i)} className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Button onClick={handleGenerate} className="gradient-primary text-primary-foreground shadow-glow" disabled={isSaving}>
              <Wand2 className="w-4 h-4 mr-2" /> {isSaving ? "Saving..." : "Generate Report"}
            </Button>
            <Button variant="outline" onClick={() => navigate({ to: "/recent-reports" })}>Cancel</Button>
          </div>
        </Card>

        {/* ── Report Preview + Editor ─────────────────────────────────── */}
        {preview && (
          <Card id="preview" className="p-6 md:p-10 animate-scale-in">

            {/* Action toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="font-semibold text-base">Report preview</h2>
                {editing && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Edit title, headings, and content — then save or export.
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={editing ? "default" : "outline"}
                  onClick={() => setEditing((v) => !v)}
                >
                  {editing
                    ? <><CheckCheck className="w-4 h-4 mr-1" /> Done Editing</>
                    : <><Pencil className="w-4 h-4 mr-1" /> Edit Report</>}
                </Button>
                <Button size="sm" variant="outline" onClick={handleSaveChanges} disabled={isSaving}>
                  <Save className="w-4 h-4 mr-1" /> Save Changes
                </Button>
                <Button size="sm" variant="outline" onClick={handleCopy}>
                  <Copy className="w-4 h-4 mr-1" /> Copy
                </Button>
                <Button size="sm" onClick={() => exportPdf(preview)}>
                  <Download className="w-4 h-4 mr-1" /> Download PDF
                </Button>
                <Button size="sm" variant="secondary" onClick={() => exportDocx(preview)}>
                  <FileType className="w-4 h-4 mr-1" /> Download Word
                </Button>
              </div>
            </div>

            {/* Report article */}
            <article className="max-w-3xl mx-auto bg-card rounded-xl p-8 md:p-12 border" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>

              {/* Logos */}
              {(() => {
                const logos = preview.logos && preview.logos.length > 0
                  ? preview.logos : preview.logo ? [preview.logo] : [];
                return logos.length > 0 ? (
                  <div className="flex flex-wrap items-center justify-center gap-6 mb-4">
                    {logos.map((logo, i) => <img key={i} src={logo} alt={`logo-${i}`} className="h-20 object-contain" />)}
                  </div>
                ) : null;
              })()}

              {/* Institution name */}
              <h1 className="text-center text-2xl md:text-3xl font-bold uppercase tracking-wider mb-1">
                {preview.institutionName}
              </h1>
              {preview.department && (
                <p className="text-center text-xs text-muted-foreground mb-4">
                  {[preview.department, preview.tone || "Formal", preview.reportLength || "Medium"].filter(Boolean).join(" • ")}
                </p>
              )}

              {/* Report title — editable */}
              {editing ? (
                <Input
                  value={preview.eventName}
                  onChange={(e) => setPreview({ ...preview, eventName: e.target.value })}
                  className="text-center text-xl font-bold uppercase tracking-wide mb-2 border-primary"
                  style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                />
              ) : (
                <h2 className="text-center text-xl md:text-2xl font-bold uppercase tracking-wide mb-2">
                  {preview.eventName}
                </h2>
              )}

              {/* Date(s) */}
              {(() => {
                const dates = preview.eventDates && preview.eventDates.filter(Boolean).length > 0
                  ? preview.eventDates.filter(Boolean)
                  : preview.eventDate ? [preview.eventDate] : [];
                if (dates.length === 0) return null;
                return (
                  <p className="text-center text-sm text-muted-foreground mb-2">
                    {dates.length === 1 ? formatDisplayDate(dates[0]) : dates.map(formatDisplayDate).join(" • ")}
                  </p>
                );
              })()}

              <div className="h-px bg-gradient-to-r from-transparent via-primary to-transparent mb-8" />

              {/* Sections */}
              {getSections(preview).map((section, idx) => (
                <div key={section.id || idx} className={editing ? "group relative mb-6 rounded-lg border border-dashed border-border/60 p-4 hover:border-primary/40 transition" : "mb-2"}>

                  {/* Heading */}
                  {editing ? (
                    <div className="flex items-center gap-2 mb-2">
                      <Input
                        value={section.heading}
                        onChange={(e) => patchSection(idx, { heading: e.target.value })}
                        className="font-bold uppercase tracking-wide text-sm border-primary/50"
                        style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                      />
                      <button
                        type="button"
                        title="Remove section"
                        onClick={() => removeSection(idx)}
                        className="shrink-0 text-muted-foreground hover:text-destructive transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <h2 className="font-bold uppercase tracking-wide mt-6 mb-3">{section.heading}</h2>
                  )}

                  {/* Body */}
                  {editing ? (
                    <Textarea
                      rows={6}
                      value={section.body}
                      onChange={(e) => patchSection(idx, { body: e.target.value })}
                      className="font-serif text-sm resize-y"
                      style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                    />
                  ) : (
                    <p className="leading-7 text-justify">{section.body}</p>
                  )}
                </div>
              ))}

              {/* Add section button */}
              {editing && (
                <button
                  type="button"
                  onClick={addSection}
                  className="w-full mt-2 mb-4 flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-primary/40 py-3 text-sm text-primary hover:bg-primary/5 transition"
                >
                  <Plus className="w-4 h-4" /> Add Section
                </button>
              )}

              {/* Photos */}
              <PhotoGrid photos={preview.photos} />
            </article>

            {/* Bottom export buttons */}
            <div className="flex flex-wrap justify-center gap-3 mt-6">
              <Button onClick={() => exportPdf(preview)} size="lg" className="gradient-primary text-primary-foreground shadow-glow">
                <FileDown className="w-4 h-4 mr-2" /> Download PDF
              </Button>
              <Button onClick={() => exportDocx(preview)} size="lg" variant="secondary">
                <FileType className="w-4 h-4 mr-2" /> Download Word (.docx)
              </Button>
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function PhotoGrid({ photos }: { photos: string[] }) {
  if (photos.length === 0) return null;
  if (photos.length === 1) {
    return (
      <div className="flex justify-center my-6">
        <img src={photos[0]} alt="event-0" className="rounded shadow object-contain max-h-72 max-w-full" />
      </div>
    );
  }
  if (photos.length === 2) {
    return (
      <div className="grid grid-cols-2 gap-4 my-6">
        {photos.map((p, i) => (
          <img key={i} src={p} alt={`event-${i}`} className="rounded shadow object-cover w-full aspect-[4/3]" />
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 my-6">
      {photos.map((p, i) => (
        <img key={i} src={p} alt={`event-${i}`} className="rounded shadow object-cover w-full aspect-[4/3]" />
      ))}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label>{label}</Label>{children}</div>;
}

function defaultSections(report: ReportData): ReportSection[] {
  return [
    { id: "introduction", heading: "Introduction", body: report.generated.introduction },
    { id: "event-record", heading: "Event Record", body: report.generated.eventRecord },
    { id: "conclusion", heading: "Conclusion", body: report.generated.conclusion },
  ];
}

function formatDisplayDate(iso: string): string {
  if (!iso) return "";
  try {
    return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  } catch { return iso; }
}

function toDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}
