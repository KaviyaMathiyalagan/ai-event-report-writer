import type { ReportData } from "@/types/report";
import { buildTemplateSections, getTemplateConfig } from "./templateConfigs";

export function generateReport(d: ReportData) {
  const config = getTemplateConfig(d.eventType);
  const sections = buildTemplateSections(d);
  return {
    introduction: sections[0]?.body || "",
    eventRecord: sections[2]?.body || sections[1]?.body || "",
    conclusion: sections[sections.length - 1]?.body || "",
    sections,
    promptUsed: config.prompt,
  };
}
