import type { ReportData } from "@/types/report";
import { buildConclusion, buildEventRecord, buildIntroduction } from "./shared";

export function seminarTemplate(d: ReportData) {
  return {
    introduction: buildIntroduction(d),
    eventRecord: buildEventRecord(
      d,
      "The seminar served as an academic platform fostering insightful discussions and knowledge exchange among attendees."
    ),
    conclusion: buildConclusion(
      d,
      "The seminar concluded with a thought-provoking discussion that broadened the academic perspective of all participants."
    ),
  };
}
