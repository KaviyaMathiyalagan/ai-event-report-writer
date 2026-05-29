import type { ReportData } from "@/types/report";
import { buildConclusion, buildEventRecord, buildIntroduction } from "./shared";

export function hackathonTemplate(d: ReportData) {
  return {
    introduction: buildIntroduction(d),
    eventRecord: buildEventRecord(
      d,
      "The hackathon was a vibrant celebration of innovation, teamwork and rapid problem solving, bringing together passionate minds to build creative solutions."
    ),
    conclusion: buildConclusion(
      d,
      "The hackathon concluded on a remarkable note, celebrating innovation, collaboration and the indomitable spirit of the participating teams."
    ),
  };
}
