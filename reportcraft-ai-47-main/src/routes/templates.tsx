import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import AppShell from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

export const Route = createFileRoute("/templates")({
  head: () => ({ meta: [{ title: "Templates — ReportGenius" }] }),
  component: Templates,
});

export interface TemplateCard {
  id: string;
  name: string;
  icon: string;
  description: string;
  headings: string[];
}

export const TEMPLATE_CARDS: TemplateCard[] = [
  {
    id: "Seminar",
    name: "Seminar",
    icon: "📖",
    description: "Technical presentation or knowledge sharing session",
    headings: [
      "Introduction",
      "Objectives of the Seminar",
      "Working Principle / Methodology",
      "Advantages and Applications",
      "Conclusion",
    ],
  },
  {
    id: "Webinar",
    name: "Webinar",
    icon: "💻",
    description: "Online learning and interaction session",
    headings: [
      "Introduction",
      "About the Webinar",
      "Key Learnings / Topics Covered",
      "Benefits and Outcomes",
      "Conclusion",
    ],
  },
  {
    id: "Workshop",
    name: "Workshop",
    icon: "🛠️",
    description: "Hands-on practical learning experience",
    headings: [
      "Introduction",
      "Objectives of the Workshop",
      "Activities / Sessions Conducted",
      "Skills and Knowledge Gained",
      "Conclusion",
    ],
  },
  {
    id: "Guest Lecture",
    name: "Guest Lecture",
    icon: "🎤",
    description: "Expert knowledge sharing session",
    headings: [
      "Introduction",
      "About the Guest Speaker",
      "Topics Covered in the Lecture",
      "Key Takeaways / Learning Outcomes",
      "Conclusion",
    ],
  },
  {
    id: "Symposium",
    name: "Symposium",
    icon: "🎓",
    description: "Academic and technical event",
    headings: [
      "Introduction",
      "Objectives of the Symposium",
      "Technical Sessions / Events Conducted",
      "Key Highlights and Learning Outcomes",
      "Conclusion",
    ],
  },
  {
    id: "Hackathon",
    name: "Hackathon",
    icon: "🏆",
    description: "Innovation and problem-solving competition",
    headings: [
      "Introduction",
      "Problem Statement / Theme",
      "Project Development Process",
      "Technologies Used and Outcomes",
      "Conclusion",
    ],
  },
  {
    id: "Cultural Event",
    name: "Cultural Event",
    icon: "🎭",
    description: "Arts, cultural activities and performances",
    headings: [
      "Introduction",
      "Objectives of the Cultural Event",
      "Events and Performances Conducted",
      "Highlights and Participation",
      "Conclusion",
    ],
  },
  {
    id: "Sports Event",
    name: "Sports Event",
    icon: "🏅",
    description: "Sports competitions and athletic activities",
    headings: [
      "Introduction",
      "Objectives of the Sports Event",
      "Games and Competitions Conducted",
      "Winners and Event Highlights",
      "Conclusion",
    ],
  },
  {
    id: "Project Report",
    name: "Project Report",
    icon: "📁",
    description: "Academic or technical project documentation",
    headings: [
      "Introduction",
      "System Design / Architecture",
      "Implementation",
      "Testing and Results",
      "Conclusion and Future Enhancements",
    ],
  },
];

function Templates() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (id: string) => {
    setSelected((prev) => (prev === id ? null : id));
  };

  const handleCreate = () => {
    if (!selected) return;
    navigate({ to: "/create-report", search: { template: selected } });
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Templates</h1>
          <p className="text-muted-foreground mt-1">
            Pick a template — the AI will tune the tone and structure automatically.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TEMPLATE_CARDS.map((t) => {
            const isSelected = selected === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelect(t.id)}
                className={[
                  "group relative text-left rounded-2xl border-2 p-6 transition-all duration-200 bg-card",
                  "hover:shadow-lg hover:-translate-y-0.5",
                  isSelected
                    ? "border-primary shadow-lg shadow-primary/20 ring-1 ring-primary/30"
                    : "border-border hover:border-primary/50",
                ].join(" ")}
              >
                {isSelected && (
                  <span className="absolute top-3 right-3 flex items-center gap-1 text-xs font-semibold text-primary bg-primary/10 rounded-full px-2.5 py-1">
                    <Check className="w-3 h-3" /> Selected
                  </span>
                )}

                <div className="text-4xl mb-4 leading-none">{t.icon}</div>
                <h3 className="font-bold text-base mb-1">{t.name}</h3>
                <p className="text-sm text-muted-foreground">{t.description}</p>

                <ul className="mt-4 space-y-1">
                  {t.headings.map((h) => (
                    <li key={h} className="text-xs text-muted-foreground flex items-start gap-1.5">
                      <span className="mt-0.5 w-1 h-1 rounded-full bg-muted-foreground/50 shrink-0 inline-block" />
                      {h}
                    </li>
                  ))}
                </ul>
              </button>
            );
          })}
        </div>

        <div className="flex justify-end pt-2">
          <Button
            size="lg"
            disabled={!selected}
            onClick={handleCreate}
            className="gradient-primary text-primary-foreground shadow-glow min-w-40"
          >
            {selected
              ? `Create ${TEMPLATE_CARDS.find((t) => t.id === selected)?.name} Report`
              : "Select a template"}
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
