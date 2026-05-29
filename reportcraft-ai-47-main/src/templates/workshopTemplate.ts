import type { ReportData } from "@/types/report";
import { buildConclusion, buildEventRecord, buildIntroduction } from "./shared";

export function workshopTemplate(d: ReportData) {
  return {
    introduction: buildIntroduction(d),
    eventRecord: buildEventRecord(
      d,
      "The hands-on workshop was designed to bridge the gap between theoretical understanding and practical implementation."
    ),
    conclusion: buildConclusion(
      d,
      "The workshop concluded on a highly enriching note, equipping participants with practical skills and an applied understanding of the subject."
    ),
  };
}
