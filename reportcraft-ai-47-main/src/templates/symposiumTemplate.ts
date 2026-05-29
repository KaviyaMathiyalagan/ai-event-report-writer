import type { ReportData } from "@/types/report";
import { buildConclusion, buildEventRecord, buildIntroduction } from "./shared";

export function symposiumTemplate(d: ReportData) {
  return {
    introduction: buildIntroduction(d),
    eventRecord: buildEventRecord(
      d,
      "The symposium offered a distinguished forum for technical presentations, research showcase and scholarly exchange amongst the academic community."
    ),
    conclusion: buildConclusion(
      d,
      "The symposium drew to a successful close, leaving behind a lasting impression of academic excellence and intellectual exchange."
    ),
  };
}
