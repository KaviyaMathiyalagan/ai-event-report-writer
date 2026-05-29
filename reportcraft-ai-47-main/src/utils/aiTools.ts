export type AiTool = "linkedin" | "instagram" | "youtube" | "welcome" | "thanks" | "certificate";

export function generateAiContent(tool: AiTool, eventName: string, eventType: string, dept: string) {
  const e = eventName || "the event";
  const t = (eventType || "event").toLowerCase();
  const d = dept || "the department";
  switch (tool) {
    case "linkedin":
      return `Glad to share that ${d} successfully hosted "${e}" — a ${t} that brought together passionate minds for an enriching experience.\n\nA heartfelt thanks to our speakers, organizers and participants whose collective spirit made it memorable. Looking forward to many more such impactful initiatives!\n\n#${(eventType||"Event").replace(/\s+/g,'')} #Learning #Community #LifeAtCampus`;
    case "instagram":
      return `✨ "${e}" — done & dusted! ✨\n\nAn unforgettable ${t} powered by curiosity, collaboration and a whole lot of energy ⚡\n\nKudos to the team that made it happen 💜\n\n#${(eventType||"Event").replace(/\s+/g,'')} #CampusVibes #MakingMemories`;
    case "youtube":
      return `In this video, we bring you highlights from "${e}", a ${t} organized by ${d}. From key sessions to participant engagement, the event reflected strong learning outcomes and collaborative spirit.\n\nWatch till the end for major takeaways, outcomes, and memorable moments from the program.\n\n#${(eventType||"Event").replace(/\s+/g,"")} #CampusEvents #LearningJourney`;
    case "welcome":
      return `A very good morning to our honourable chief guest, respected faculty members, dear coordinators and all the enthusiastic participants. On behalf of ${d}, it is my absolute privilege to welcome you all to "${e}". We are confident that today's ${t} will be both insightful and inspiring. Thank you for being here.`;
    case "thanks":
      return `As we draw "${e}" to a close, I extend our heartfelt gratitude — to our chief guest for the invaluable insights, to the faculty of ${d} for their guidance, to the coordinators for their tireless efforts, and to every participant whose enthusiasm gave life to this ${t}. Thank you all for making this day truly memorable.`;
    case "certificate":
      return `This is to certify that ___________________ has actively participated in "${e}", a ${t} organised by ${d} on ____________. We appreciate their enthusiasm and contribution towards the success of the event.`;
  }
}
