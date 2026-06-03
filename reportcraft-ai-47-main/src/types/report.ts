export type EventType =
  | "Workshop"
  | "Seminar"
  | "Webinar"
  | "Guest Lecture"
  | "Symposium"
  | "Hackathon"
  | "Cultural Event"
  | "Sports Event"
  | "Project Report";

export interface ReportSection {
  id: string;
  heading: string;
  body: string;
}

export interface GeneratedReport {
  introduction: string;
  eventRecord: string;
  conclusion: string;
  sections?: ReportSection[];
  promptUsed?: string;
}

export type ReportTone = "Formal" | "Professional" | "Simple";
export type ReportLength = "Short" | "Medium" | "Detailed";

export interface ReportData {
  id: string;
  eventName: string;
  eventType: EventType;
  eventDate: string; // legacy single date
  eventDates?: string[]; // multi-date support
  venue: string;
  department: string;
  institutionName: string;
  organizedBy: string;
  chiefGuestName: string;
  chiefGuestDesignation: string;
  participants: string;
  facultyCoordinators: string;
  studentCoordinators: string;
  objective: string;
  activities: string;
  outcome: string;
  acknowledgement: string;
  conclusion: string;
  logo?: string; // dataURL (legacy single logo)
  logos?: string[]; // dataURLs (multi-logo support)
  photos: string[]; // dataURLs
  generated: GeneratedReport;
  tone?: ReportTone;
  reportLength?: ReportLength;
  createdAt: number;
  // Template-specific fields
  problemStatement?: string; // Hackathon
  technologiesUsed?: string; // Hackathon
  developmentProcess?: string; // Hackathon
  eventsConducted?: string; // Symposium
  technicalEvents?: string; // Symposium
  nonTechnicalEvents?: string; // Symposium
  topicsCovered?: string; // Guest Lecture
  projectTheme?: string; // Project Report
}
