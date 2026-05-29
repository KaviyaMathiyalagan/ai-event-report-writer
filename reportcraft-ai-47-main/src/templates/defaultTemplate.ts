import type { ReportData } from "@/types/report";
import { buildConclusion, buildEventRecord, buildIntroduction } from "./shared";

export function defaultTemplate(d: ReportData) {
  return {
    introduction: buildIntroduction(d),
    eventRecord: buildEventRecord(
      d,
      "The event was conducted in a well-organized manner reflecting the professional ethos of the institution."
    ),
    conclusion: buildConclusion(
      d,
      "The event concluded successfully, fulfilling its stated objectives and creating a meaningful impact on all attendees."
    ),
  };
}
