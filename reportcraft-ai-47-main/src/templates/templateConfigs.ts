import type { EventType, ReportData, ReportSection } from "@/types/report";
import { formatDate, lower } from "./shared";
import {
  generateExpandedIntroduction,
  generateExpandedObjectives,
  generateExpandedActivities,
  generateExpandedOutcomes,
  generateExpandedConclusion
} from "@/utils/contentExpansion";

type SectionBuilder = (d: ReportData) => string;

interface TemplateSectionConfig {
  id: string;
  heading: string;
  build: SectionBuilder;
}

interface TemplateConfig {
  eventType: EventType;
  prompt: string;
  sections: TemplateSectionConfig[];
}

function safe(text: string, fallback: string) {
  return text?.trim() || fallback;
}

function institutionLine(d: ReportData) {
  return `${safe(d.institutionName, "the institution")} through ${safe(d.department, "the organizing department")}`;
}

function tonePrefix(d: ReportData) {
  if (d.tone === "Simple") return "In simple terms, ";
  if (d.tone === "Professional") return "In a professional perspective, ";
  return "In a formal academic tone, ";
}

function lengthTail(d: ReportData) {
  if (d.reportLength === "Short") return "";
  if (d.reportLength === "Detailed") {
    return " The section also captured participant interaction, coordination quality, and broader institutional relevance in detail.";
  }
  return " The section highlighted practical observations and participant engagement clearly.";
}

const templateConfigs: Record<EventType, TemplateConfig> = {
  Workshop: {
    eventType: "Workshop",
    prompt: "Write in a practical training-focused style. Highlight hands-on tasks, facilitator guidance, and skills gained.",
    sections: [
      {
        id: "introduction",
        heading: "Introduction",
        build: (d) => generateExpandedIntroduction(d, "Workshop"),
      },
      {
        id: "workshop-objectives",
        heading: "Objectives of the Workshop",
        build: (d) => generateExpandedObjectives(d, "Workshop"),
      },
      {
        id: "activities-sessions",
        heading: "Activities / Sessions Conducted",
        build: (d) => generateExpandedActivities(d, "Workshop"),
      },
      {
        id: "skills-knowledge",
        heading: "Skills and Knowledge Gained",
        build: (d) => generateExpandedOutcomes(d, "Workshop"),
      },
      {
        id: "conclusion",
        heading: "Conclusion",
        build: (d) => generateExpandedConclusion(d, "Workshop"),
      },
    ],
  },
  Seminar: {
    eventType: "Seminar",
    prompt: "Write in an academic and formal style. Focus on scholarly knowledge exchange, structured discourse, and key takeaways.",
    sections: [
      {
        id: "introduction",
        heading: "Introduction",
        build: (d) => generateExpandedIntroduction(d, "Seminar"),
      },
      {
        id: "seminar-objectives",
        heading: "Objectives of the Seminar",
        build: (d) => generateExpandedObjectives(d, "Seminar"),
      },
      {
        id: "methodology",
        heading: "Working Principle / Methodology",
        build: (d) => generateExpandedActivities(d, "Seminar"),
      },
      {
        id: "advantages-applications",
        heading: "Advantages and Applications",
        build: (d) => generateExpandedOutcomes(d, "Seminar"),
      },
      {
        id: "conclusion",
        heading: "Conclusion",
        build: (d) => generateExpandedConclusion(d, "Seminar"),
      },
    ],
  },
  Webinar: {
    eventType: "Webinar",
    prompt: "Write in a concise digital-session style. Mention online engagement, virtual participation, and actionable learning points.",
    sections: [
      {
        id: "introduction",
        heading: "Introduction",
        build: (d) => generateExpandedIntroduction(d, "Webinar"),
      },
      {
        id: "about-webinar",
        heading: "About the Webinar",
        build: (d) => generateExpandedObjectives(d, "Webinar"),
      },
      {
        id: "key-learnings",
        heading: "Key Learnings / Topics Covered",
        build: (d) => generateExpandedActivities(d, "Webinar"),
      },
      {
        id: "benefits-outcomes",
        heading: "Benefits and Outcomes",
        build: (d) => generateExpandedOutcomes(d, "Webinar"),
      },
      {
        id: "conclusion",
        heading: "Conclusion",
        build: (d) => generateExpandedConclusion(d, "Webinar"),
      },
    ],
  },
  "Guest Lecture": {
    eventType: "Guest Lecture",
    prompt: "Write in a respectful and speaker-centric style. Emphasize expert insights, inspiration, and audience reflection.",
    sections: [
      {
        id: "introduction",
        heading: "Introduction",
        build: (d) => generateExpandedIntroduction(d, "Guest Lecture"),
      },
      {
        id: "about-speaker",
        heading: "About the Guest Speaker",
        build: (d) => generateExpandedObjectives(d, "Guest Lecture"),
      },
      {
        id: "topics-covered",
        heading: "Topics Covered in the Lecture",
        build: (d) => generateExpandedActivities(d, "Guest Lecture"),
      },
      {
        id: "takeaways-outcomes",
        heading: "Key Takeaways / Learning Outcomes",
        build: (d) => generateExpandedOutcomes(d, "Guest Lecture"),
      },
      {
        id: "conclusion",
        heading: "Conclusion",
        build: (d) => generateExpandedConclusion(d, "Guest Lecture"),
      },
    ],
  },
  Symposium: {
    eventType: "Symposium",
    prompt: "Write in a formal conference style with emphasis on tracks, presentations, and collaborative academic exchange.",
    sections: [
      {
        id: "introduction",
        heading: "Introduction",
        build: (d) => generateExpandedIntroduction(d, "Symposium"),
      },
      {
        id: "symposium-objectives",
        heading: "Objectives of the Symposium",
        build: (d) => generateExpandedObjectives(d, "Symposium"),
      },
      {
        id: "technical-sessions-events",
        heading: "Technical Sessions / Events Conducted",
        build: (d) => generateExpandedActivities(d, "Symposium"),
      },
      {
        id: "highlights-learning",
        heading: "Key Highlights and Learning Outcomes",
        build: (d) => generateExpandedOutcomes(d, "Symposium"),
      },
      {
        id: "conclusion",
        heading: "Conclusion",
        build: (d) => generateExpandedConclusion(d, "Symposium"),
      },
    ],
  },
  Hackathon: {
    eventType: "Hackathon",
    prompt: "Write in a dynamic innovation style. Highlight challenge statements, team collaboration, prototypes, and judging outcomes.",
    sections: [
      {
        id: "introduction",
        heading: "Introduction",
        build: (d) => generateExpandedIntroduction(d, "Hackathon"),
      },
      {
        id: "problem-theme",
        heading: "Problem Statement / Theme",
        build: (d) => generateExpandedObjectives(d, "Hackathon"),
      },
      {
        id: "project-process",
        heading: "Project Development Process",
        build: (d) => generateExpandedActivities(d, "Hackathon"),
      },
      {
        id: "technologies-outcomes",
        heading: "Technologies Used and Outcomes",
        build: (d) => generateExpandedOutcomes(d, "Hackathon"),
      },
      {
        id: "conclusion",
        heading: "Conclusion",
        build: (d) => generateExpandedConclusion(d, "Hackathon"),
      },
    ],
  },
  "Cultural Event": {
    eventType: "Cultural Event",
    prompt: "Write in a vivid and celebratory narrative style. Focus on performances, participation, audience response, and cultural spirit.",
    sections: [
      {
        id: "introduction",
        heading: "Introduction",
        build: (d) => generateExpandedIntroduction(d, "Cultural Event"),
      },
      {
        id: "cultural-objectives",
        heading: "Objectives of the Cultural Event",
        build: (d) => generateExpandedObjectives(d, "Cultural Event"),
      },
      {
        id: "events-performances",
        heading: "Events and Performances Conducted",
        build: (d) => generateExpandedActivities(d, "Cultural Event"),
      },
      {
        id: "highlights-participation",
        heading: "Highlights and Participation",
        build: (d) => generateExpandedOutcomes(d, "Cultural Event"),
      },
      {
        id: "conclusion",
        heading: "Conclusion",
        build: (d) => generateExpandedConclusion(d, "Cultural Event"),
      },
    ],
  },
  "Sports Event": {
    eventType: "Sports Event",
    prompt: "Write in a results-oriented and performance-driven style. Emphasize fixtures, discipline, winners, and achievements.",
    sections: [
      {
        id: "introduction",
        heading: "Introduction",
        build: (d) => generateExpandedIntroduction(d, "Sports Event"),
      },
      {
        id: "sports-objectives",
        heading: "Objectives of the Sports Event",
        build: (d) => generateExpandedObjectives(d, "Sports Event"),
      },
      {
        id: "games-competitions",
        heading: "Games and Competitions Conducted",
        build: (d) => generateExpandedActivities(d, "Sports Event"),
      },
      {
        id: "winners-highlights",
        heading: "Winners and Event Highlights",
        build: (d) => generateExpandedOutcomes(d, "Sports Event"),
      },
      {
        id: "conclusion",
        heading: "Conclusion",
        build: (d) => generateExpandedConclusion(d, "Sports Event"),
      },
    ],
  },
  "Project Report": {
    eventType: "Project Report",
    prompt: "Write in a precise technical documentation style. Focus on project theme, system architecture, implementation details, test outcomes, and forward-looking enhancements.",
    sections: [
      {
        id: "introduction",
        heading: "Introduction",
        build: (d) => {
          const base = generateExpandedIntroduction(d, "Project Report");
          const themePart = d.projectTheme?.trim()
            ? ` The project is built around the theme "${d.projectTheme}", with the primary objectives of ${lower(d.objective) || "developing an effective and robust solution"}. The project scope encompasses ${lower(d.activities) || "the complete development lifecycle from design to deployment"}.`
            : "";
          return base + themePart;
        },
      },
      {
        id: "system-design",
        heading: "System Design / Architecture",
        build: (d) => {
          const base = generateExpandedObjectives(d, "Project Report");
          const themePart = d.projectTheme?.trim()
            ? ` Guided by the theme "${d.projectTheme}", the architectural decisions were crafted to ensure ${lower(d.outcome) || "a scalable, maintainable, and performant system"}.`
            : "";
          return base + themePart;
        },
      },
      {
        id: "implementation",
        heading: "Implementation",
        build: (d) => generateExpandedActivities(d, "Project Report"),
      },
      {
        id: "testing-results",
        heading: "Testing and Results",
        build: (d) => generateExpandedOutcomes(d, "Project Report"),
      },
      {
        id: "conclusion-future",
        heading: "Conclusion and Future Enhancements",
        build: (d) => generateExpandedConclusion(d, "Project Report"),
      },
    ],
  },
};

export function getTemplateConfig(eventType: EventType): TemplateConfig {
  return templateConfigs[eventType] || templateConfigs.Workshop;
}

export function buildTemplateSections(d: ReportData): ReportSection[] {
  const config = getTemplateConfig(d.eventType);
  return config.sections.map((section) => ({
    id: section.id,
    heading: section.heading,
    body: section.build(d),
  }));
}
