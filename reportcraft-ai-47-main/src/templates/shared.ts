import type { ReportData } from "@/types/report";

const intros = [
  (d: ReportData) =>
    `The ${d.department} department of ${d.organizedBy} successfully organized a ${d.eventType.toLowerCase()} titled "${d.eventName}" on ${formatDate(d.eventDate)} at ${d.venue}. The event witnessed enthusiastic participation from ${d.participants || "numerous"} attendees and was graced by ${d.chiefGuestName || "the chief guest"}${d.chiefGuestDesignation ? `, ${d.chiefGuestDesignation}` : ""}.`,
  (d: ReportData) =>
    `On ${formatDate(d.eventDate)}, the ${d.department} department hosted "${d.eventName}", a ${d.eventType.toLowerCase()} held at ${d.venue}. The session was inaugurated by ${d.chiefGuestName || "the chief guest"}${d.chiefGuestDesignation ? ` (${d.chiefGuestDesignation})` : ""} and attended by ${d.participants || "a wide audience of"} participants. The primary aim of the program was ${lower(d.objective) || "to enrich participants with valuable knowledge"}.`,
];

export function buildIntroduction(d: ReportData) {
  return pick(intros)(d);
}

export function buildEventRecord(d: ReportData, style: string) {
  const activities = d.activities?.trim()
    ? `The event commenced with the introduction of the resource persons, followed by ${lower(d.activities)}.`
    : `The event followed a well-structured agenda comprising of interactive sessions, technical discussions and engaging activities.`;
  const coord = d.facultyCoordinators || d.studentCoordinators
    ? `The program was meticulously coordinated by ${d.facultyCoordinators ? `the faculty coordinators ${d.facultyCoordinators}` : ""}${d.facultyCoordinators && d.studentCoordinators ? " along with " : ""}${d.studentCoordinators ? `student coordinators ${d.studentCoordinators}` : ""}, whose seamless efforts ensured a smooth execution.`
    : `The program was executed under the able guidance of the organizing committee.`;
  const outcome = d.outcome?.trim()
    ? `As a key outcome, ${lower(d.outcome)}.`
    : `Participants gained meaningful insights and walked away with enhanced understanding of the subject domain.`;
  return `${style} ${activities} ${coord} ${outcome} The active participation and engagement of attendees reflected the success and relevance of the program.`;
}

export function buildConclusion(d: ReportData, closing: string) {
  const ack = d.acknowledgement?.trim()
    ? ` Sincere appreciation is extended to ${d.acknowledgement} for their unwavering support.`
    : ` The department extends its gratitude to the management, faculty and students for making the event a memorable success.`;
  const own = d.conclusion?.trim() ? ` ${d.conclusion}` : "";
  return `${closing}${own}${ack}`;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
export function lower(s: string) {
  return s?.trim()?.replace(/^./, (c) => c.toLowerCase());
}
export function formatDate(d: string) {
  if (!d) return "the scheduled date";
  try {
    return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return d;
  }
}
