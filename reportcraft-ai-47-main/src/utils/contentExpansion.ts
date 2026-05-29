import type { ReportData, EventType, ReportLength } from "@/types/report";

/**
 * Content Expansion Utilities
 * Generates detailed, professional paragraphs for event reports
 */

function safe(text: string, fallback: string) {
  return text?.trim() || fallback;
}

function lower(s: string) {
  return s?.trim()?.replace(/^./, (c) => c.toLowerCase());
}

function formatDate(d: string) {
  if (!d) return "the scheduled date";
  try {
    return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return d;
  }
}

function institutionLine(d: ReportData) {
  return `${safe(d.institutionName, "the institution")} through ${safe(d.department, "the organizing department")}`;
}

/**
 * Generate expanded introduction paragraph
 */
export function generateExpandedIntroduction(d: ReportData, eventType: EventType): string {
  const intro = `${tonePrefix(d)}${institutionLine(d)} successfully organized the ${eventType.toLowerCase()} "${d.eventName}" on ${formatDate(d.eventDate)} at ${safe(d.venue, "the campus venue")}. `;
  
  const context = generateContextParagraph(d, eventType);
  const participation = generateParticipationParagraph(d, eventType);
  const significance = generateSignificanceParagraph(d, eventType);
  
  return intro + "\n\n" + context + "\n\n" + participation + "\n\n" + significance + lengthExpansion(d);
}

/**
 * Generate context paragraph based on event type
 */
function generateContextParagraph(d: ReportData, eventType: EventType): string {
  const contexts: Record<EventType, string> = {
    Workshop: `The workshop was designed to provide participants with hands-on practical experience and industry-relevant skills. Through carefully structured sessions, attendees were exposed to real-world applications and best practices in the field. The learning environment fostered active engagement and collaborative problem-solving among participants.`,
    Seminar: `The seminar served as an academic platform for scholarly discourse and knowledge exchange in the chosen domain. It brought together experts, faculty, and students to explore contemporary developments and theoretical foundations. The event emphasized conceptual clarity and analytical thinking through structured presentations and interactive discussions.`,
    Webinar: `The webinar was conducted in a digital format to enable widespread participation and flexible learning. The online platform facilitated seamless interaction between the resource person and attendees across different locations. The session was designed to deliver focused content with practical insights and actionable takeaways.`,
    "Guest Lecture": `The guest lecture provided an opportunity for students to gain insights from industry experts and experienced professionals. The session bridged the gap between academic curriculum and industry practices, offering valuable perspectives on current trends and future directions. The interactive format encouraged questions and meaningful dialogue.`,
    Symposium: `The symposium established a technical-academic forum for presenting ideas and exchanging expertise among peers. It encouraged participants to showcase their understanding through presentations and technical discussions. The event promoted collaborative learning and critical appreciation of innovative approaches.`,
    Hackathon: `The hackathon was organized to foster innovation, teamwork, and rapid problem-solving skills among participants. Teams worked intensively on developing practical solutions to real-world challenges within a constrained timeframe. The environment encouraged creative thinking and technical excellence.`,
    "Cultural Event": `The cultural event was organized to celebrate artistic expression and creative talent within the institution. It provided a platform for students to showcase their skills in various performing arts and creative endeavors. The event promoted cultural appreciation and community spirit through diverse performances.`,
    "Sports Event": `The sports event was organized to promote physical fitness, teamwork, and healthy competition among students. It provided opportunities for athletes to demonstrate their skills and sportsmanship in a competitive environment. The event emphasized the importance of discipline, dedication, and fair play.`
  };
  
  return contexts[eventType] + " ";
}

/**
 * Generate participation paragraph
 */
function generateParticipationParagraph(d: ReportData, eventType: EventType): string {
  const chiefGuest = d.chiefGuestName 
    ? `The event was graced by ${d.chiefGuestName}${d.chiefGuestDesignation ? `, ${d.chiefGuestDesignation}` : ""} as the chief guest, who shared valuable insights and expertise with the audience. `
    : `The event featured distinguished resource persons who shared their expertise and experiences with the participants. `;
  
  const attendees = d.participants
    ? `The program witnessed enthusiastic participation from ${d.participants}, reflecting strong interest and engagement in the subject matter. `
    : `The program attracted a diverse audience of students, faculty members, and professionals, creating an enriching learning environment. `;
  
  return chiefGuest + attendees;
}

/**
 * Generate significance paragraph
 */
function generateSignificanceParagraph(d: ReportData, eventType: EventType): string {
  const significance: Record<EventType, string> = {
    Workshop: `Such practical training initiatives are essential for bridging the gap between theoretical knowledge and industry requirements. The skills acquired during the workshop directly contribute to enhancing employability and professional readiness of the participants.`,
    Seminar: `Academic seminars play a crucial role in keeping students and faculty updated with the latest developments in their field. The knowledge gained during such events informs research, curriculum development, and professional practice.`,
    Webinar: `Digital learning platforms have become increasingly important for accessible and flexible education. Webinars enable institutions to reach wider audiences and facilitate knowledge sharing without geographical constraints.`,
    "Guest Lecture": `Expert interactions through guest lectures provide students with exposure to real-world scenarios and industry expectations. These sessions complement classroom learning and help students make informed career decisions.`,
    Symposium: `Technical symposiums contribute to the academic ecosystem by promoting research culture and technical communication. They provide a platform for emerging ideas and collaborative knowledge building.`,
    Hackathon: `Hackathons cultivate innovation mindset and practical problem-solving abilities among students. The experience of working under time constraints prepares participants for similar challenges in professional environments.`,
    "Cultural Event": `Cultural activities are integral to holistic education, fostering creativity, confidence, and social skills among students. They contribute to the vibrant campus life and promote appreciation for diverse art forms.`,
    "Sports Event": `Sports and athletic activities are essential for physical well-being and character development. They instill values of teamwork, perseverance, and healthy competition that benefit students throughout their lives.`
  };
  
  return significance[eventType] + " ";
}

/**
 * Generate expanded objectives section
 */
export function generateExpandedObjectives(d: ReportData, eventType: EventType): string {
  const primaryObjective = safe(d.objective, getDefaultObjective(eventType));
  
  const objectives: Record<EventType, string[]> = {
    Workshop: [
      `The primary objective of this workshop was to ${lower(primaryObjective)}. Through carefully designed modules, participants aimed to develop practical skills that are directly applicable in professional settings.`,
      `The workshop sought to bridge the gap between theoretical concepts and hands-on implementation. By engaging in guided exercises and real-world scenarios, attendees developed confidence in applying their knowledge to solve practical problems.`,
      `Another key objective was to foster collaborative learning and peer-to-peer knowledge sharing. The interactive format encouraged participants to learn from each other's experiences and perspectives.`,
      `The program also aimed to expose participants to industry best practices and current trends in the field. This exposure helps in aligning their skills with market requirements and professional standards.`
    ],
    Seminar: [
      `The seminar aimed to ${lower(primaryObjective)}. It provided a platform for exploring theoretical foundations and contemporary developments in the chosen domain of study.`,
      `A key objective was to strengthen conceptual understanding among participants through structured discourse and expert presentations. The seminar facilitated deep engagement with the subject matter beyond regular curriculum.`,
      `The event sought to promote analytical thinking and academic inquiry among students and faculty. By examining different perspectives and approaches, participants developed a more nuanced understanding of the topic.`,
      `Another important objective was to create awareness about recent advancements and research directions in the field. This knowledge informs future academic pursuits and research initiatives.`
    ],
    Webinar: [
      `The webinar was designed to ${lower(primaryObjective)}. The digital format enabled efficient delivery of focused content to a geographically distributed audience.`,
      `A primary objective was to make specialized knowledge accessible to participants regardless of their location. The online platform removed geographical barriers and facilitated inclusive participation.`,
      `The session aimed to provide practical insights and actionable takeaways that participants could immediately apply in their academic or professional work. The focused format ensured concentrated learning outcomes.`,
      `Another objective was to demonstrate the effectiveness of digital learning platforms for knowledge dissemination. The successful conduct of the webinar showcased the potential of online education initiatives.`
    ],
    "Guest Lecture": [
      `The guest lecture aimed to ${lower(primaryObjective)}. It provided students with exposure to industry expertise and practical insights that complement classroom learning.`,
      `A key objective was to bridge the gap between academic curriculum and industry practices. The speaker's experience provided valuable context about real-world applications and professional expectations.`,
      `The lecture sought to inspire and motivate students by showcasing successful career paths and industry trends. This exposure helps students make informed decisions about their future academic and professional directions.`,
      `Another objective was to facilitate interaction between students and industry professionals. The Q&A session enabled participants to clarify doubts and gain personalized advice from the expert.`
    ],
    Symposium: [
      `The symposium aimed to ${lower(primaryObjective)}. It established a forum for technical presentations and scholarly exchange among peers and experts.`,
      `A primary objective was to promote research culture and technical communication skills among participants. Presenting their work helped students develop confidence in sharing their knowledge and receiving constructive feedback.`,
      `The event sought to foster collaborative learning by bringing together individuals with diverse expertise and perspectives. The interactions facilitated cross-pollination of ideas and innovative thinking.`,
      `Another objective was to showcase emerging trends and innovations in the field. The symposium provided a snapshot of current research directions and technological developments.`
    ],
    Hackathon: [
      d.problemStatement ? `The hackathon aimed to address ${lower(d.problemStatement)}. This specific problem statement provided a clear focus for participants to channel their technical skills and creative thinking toward developing practical solutions.` 
        : `The hackathon aimed to ${lower(primaryObjective)}. It challenged participants to apply their technical skills and creativity to solve real-world problems within a constrained timeframe.`,
      d.technologiesUsed ? `Participants were encouraged to leverage ${lower(d.technologiesUsed)} in building their solutions. This technical focus ensured that teams developed expertise with relevant tools and frameworks that are widely used in industry.` 
        : `A key objective was to foster innovation and entrepreneurial thinking among students. The competitive environment encouraged participants to think beyond conventional approaches and develop novel solutions.`,
      d.developmentProcess ? `The hackathon followed ${lower(d.developmentProcess)} to guide teams from ideation to final implementation. This structured approach helped participants learn effective development methodologies and project management skills.` 
        : `The event sought to develop teamwork and collaboration skills by requiring participants to work in teams. The experience of coordinating efforts and leveraging individual strengths is valuable for professional growth.`,
      `Another objective was to provide hands-on experience with rapid prototyping and development methodologies. Participants learned to prioritize features, manage time effectively, and deliver working solutions under pressure.`
    ],
    "Cultural Event": [
      `The cultural event aimed to ${lower(primaryObjective)}. It provided a platform for students to showcase their artistic talents and creative expressions in a supportive environment.`,
      `A key objective was to promote cultural appreciation and diversity within the institution. The event celebrated various art forms and traditions, fostering understanding and respect for different cultural expressions.`,
      `The program sought to build confidence and stage presence among participants. Performing in front of an audience helps students overcome stage fright and develop presentation skills that are valuable in all walks of life.`,
      `Another objective was to strengthen community spirit and social bonding through shared cultural experiences. The event brought together students, faculty, and staff in a celebration of creativity and artistic achievement.`
    ],
    "Sports Event": [
      `The sports event aimed to ${lower(primaryObjective)}. It promoted physical fitness, healthy competition, and the development of athletic skills among students.`,
      `A key objective was to instill values of sportsmanship, discipline, and fair play. The competitive environment taught participants to win with grace and lose with dignity.`,
      `The event sought to foster teamwork and collaboration through team-based competitions. Working together towards common goals helped participants develop communication and coordination skills.`,
      `Another objective was to promote a healthy and active lifestyle among students. Regular participation in sports contributes to physical well-being and mental health, which are essential for academic success.`
    ]
  };
  
  const paragraphs = objectives[eventType];
  return paragraphs.join("\n\n") + lengthExpansion(d);
}

/**
 * Generate expanded activities section
 */
export function generateExpandedActivities(d: ReportData, eventType: EventType): string {
  const customActivities = d.activities?.trim();
  
  const activities: Record<EventType, string[]> = {
    Workshop: [
      customActivities ? `The workshop commenced with an inaugural session where the resource persons introduced the topic and outlined the learning objectives. Major workshop sessions included ${lower(customActivities)}. The sessions were designed to progressively build skills from basic concepts to advanced applications.` 
        : `The workshop commenced with an inaugural session where the resource persons introduced the topic and outlined the learning objectives. The sessions were designed to progressively build skills from basic concepts to advanced applications.`,
      `Following the introduction, participants engaged in hands-on practical exercises under the guidance of the instructors. These exercises provided direct experience with tools and techniques relevant to the subject matter.`,
      `The workshop included interactive demonstrations where the facilitators showcased best practices and industry-standard approaches. Participants had the opportunity to observe and then replicate these techniques in guided practice sessions.`,
      `Collaborative group activities formed an integral part of the workshop, where participants worked in teams to solve practical problems. This approach fostered peer learning and exposed participants to different problem-solving strategies.`,
      `The workshop concluded with a comprehensive review session where participants presented their work and received feedback. This consolidation phase helped reinforce learning and identify areas for further improvement.`
    ],
    Seminar: [
      customActivities ? `The seminar followed a structured agenda beginning with a welcome address and introduction of the theme. Major seminar sessions included ${lower(customActivities)}. Each session was designed to provide in-depth coverage of specific aspects of the topic.`
        : `The seminar followed a structured agenda beginning with a welcome address and introduction of the theme. Each session was designed to provide in-depth coverage of specific aspects of the topic.`,
      `Expert presentations formed the core of the seminar, with speakers delivering comprehensive talks on various sub-topics. These presentations provided theoretical foundations and contemporary perspectives on the subject matter.`,
      `Interactive discussion sessions allowed participants to engage with the speakers and clarify their doubts. The Q&A format facilitated deeper understanding and exploration of concepts raised during the presentations.`,
      `The seminar included panel discussions where multiple experts shared their views on specific themes. These discussions provided diverse perspectives and stimulated critical thinking among the audience.`,
      `Case studies and real-world examples were presented to illustrate practical applications of the concepts discussed. This approach helped participants connect theoretical knowledge with actual implementations and scenarios.`
    ],
    Webinar: [
      customActivities ? `The webinar began with a brief introduction to the topic and the resource person. Major webinar topics included ${lower(customActivities)}. The session was structured to maintain engagement and ensure effective knowledge transfer in the digital format.`
        : `The webinar began with a brief introduction to the topic and the resource person. The session was structured to maintain engagement and ensure effective knowledge transfer in the digital format.`,
      `The core presentation covered the main themes and concepts in a clear and organized manner. Visual aids and screen sharing were used effectively to enhance understanding and maintain participant attention.`,
      `Interactive polls and Q&A sessions were integrated throughout the webinar to encourage active participation. These interactive elements helped gauge understanding and address specific queries from participants.`,
      `The webinar included practical demonstrations and examples to illustrate key concepts. The resource person shared relevant case studies and real-world applications to make the content more relatable and actionable.`,
      `The session concluded with a summary of key takeaways and resources for further learning. Participants were provided with reference materials and contact information for follow-up questions.`
    ],
    "Guest Lecture": [
      d.topicsCovered ? `The guest lecture commenced with a formal introduction of the speaker and an overview of the lecture theme. The lecture covered ${lower(d.topicsCovered)}. The speaker structured the content to build from foundational concepts to advanced insights.`
        : customActivities ? `The guest lecture commenced with a formal introduction of the speaker and an overview of the lecture theme. The lecture covered ${lower(customActivities)}. The speaker structured the content to build from foundational concepts to advanced insights.`
        : `The guest lecture commenced with a formal introduction of the speaker and an overview of the lecture theme. The speaker structured the content to build from foundational concepts to advanced insights.`,
      `The speaker shared personal experiences and industry anecdotes to illustrate key concepts. These real-world examples provided valuable context and made the content more engaging and relatable for the audience.`,
      `The lecture included visual presentations and demonstrations to support the verbal content. Charts, diagrams, and multimedia elements were used effectively to enhance understanding and retention of information.`,
      `An interactive Q&A session allowed students to seek clarification and engage in deeper discussion with the speaker. This interaction provided personalized insights and addressed specific concerns of the participants.`,
      `The lecture concluded with the speaker sharing career advice and industry trends. Students gained valuable guidance on professional development and future opportunities in the field.`
    ],
    Symposium: [
      d.eventsConducted ? `The symposium began with an inaugural ceremony and introduction of the technical tracks. ${d.eventsConducted}. Each session was allocated specific time slots for presentations and discussions.`
        : customActivities ? `The symposium began with an inaugural ceremony and introduction of the technical tracks. Major technical sessions included ${lower(customActivities)}. Each session was allocated specific time slots for presentations and discussions.`
        : `The symposium began with an inaugural ceremony and introduction of the technical tracks. Each session was allocated specific time slots for presentations and discussions.`,
      d.technicalEvents ? `Technical presentations formed the backbone of the symposium. ${d.technicalEvents}. These presentations were followed by expert feedback and peer review, providing valuable insights for improvement.`
        : `Technical presentations formed the backbone of the symposium, with participants presenting their work on various topics. These presentations were followed by expert feedback and peer review, providing valuable insights for improvement.`,
      d.nonTechnicalEvents ? `The symposium also featured ${lower(d.nonTechnicalEvents)}. These non-technical sessions provided a balanced experience and fostered holistic development among participants.`
        : `Panel discussions on emerging trends brought together experts to share their perspectives on current developments. These discussions provided foresight into future directions and stimulated innovative thinking among participants.`,
      `Poster sessions allowed for more informal interactions and detailed discussions about specific projects. Participants presented their work visually and engaged in one-on-one conversations with attendees and experts.`,
      `The symposium included networking sessions where participants could connect with peers and experts. These interactions facilitated collaboration and laid the groundwork for future academic and professional partnerships.`
    ],
    Hackathon: [
      d.problemStatement ? `The hackathon commenced with an orientation session where the problem statement was introduced: ${d.problemStatement}. Teams then moved into the ideation phase to brainstorm potential solutions.`
        : customActivities ? `The hackathon commenced with an orientation session where the problem statements were introduced and teams were formed. The development flow covered ${lower(customActivities)}. Teams then moved into the ideation phase to brainstorm potential solutions.`
        : `The hackathon commenced with an orientation session where the problem statements were introduced and teams were formed. Teams then moved into the ideation phase to brainstorm potential solutions.`,
      d.technologiesUsed ? `Following ideation, teams engaged in rapid prototyping using ${lower(d.technologiesUsed)}. This phase involved quick decision-making and prioritization of features to create minimum viable products.`
        : `Following ideation, teams engaged in rapid prototyping to develop initial versions of their solutions. This phase involved quick decision-making and prioritization of features to create minimum viable products.`,
      d.developmentProcess ? `Teams followed ${lower(d.developmentProcess)} throughout the development phase. Mentorship sessions were conducted throughout the hackathon, with experts providing guidance and feedback to teams. These interactions helped teams refine their approaches and overcome technical challenges.`
        : `Mentorship sessions were conducted throughout the hackathon, with experts providing guidance and feedback to teams. These interactions helped teams refine their approaches and overcome technical challenges.`,
      `The development phase involved intensive coding and implementation work. Teams collaborated effectively, dividing tasks based on individual strengths and working towards a cohesive solution.`,
      `The hackathon concluded with team presentations where each group demonstrated their solution and answered questions from judges. This final evaluation assessed innovation, technical quality, and practical relevance of the projects.`
    ],
    "Cultural Event": [
      customActivities ? `The cultural event began with a grand inauguration featuring traditional performances and welcome ceremonies. The program featured ${lower(customActivities)}. Each performance was carefully choreographed and rehearsed to ensure high quality.`
        : `The cultural event began with a grand inauguration featuring traditional performances and welcome ceremonies. Each performance was carefully choreographed and rehearsed to ensure high quality.`,
      `The event included diverse performances spanning various art forms including dance, music, drama, and visual arts. This variety showcased the multifaceted talents of the student community and celebrated cultural diversity.`,
      `Group performances emphasized teamwork and coordination, with participants working together to create cohesive presentations. These collaborative efforts demonstrated the importance of synchronization and collective effort in artistic endeavors.`,
      `Solo performances provided a platform for individual artists to showcase their specific talents and skills. These performances highlighted the depth of artistic ability and personal dedication of the participants.`,
      `The event included interactive segments where audience members participated in cultural activities. This engagement created a lively atmosphere and fostered a sense of community involvement and shared celebration.`
    ],
    "Sports Event": [
      customActivities ? `The sports event commenced with an opening ceremony featuring a march past and oath-taking by participants. The competitions included ${lower(customActivities)}. The event was structured with multiple heats and qualifying rounds leading to finals.`
        : `The sports event commenced with an opening ceremony featuring a march past and oath-taking by participants. The event was structured with multiple heats and qualifying rounds leading to finals.`,
      `Individual events tested the personal skills and abilities of athletes in various disciplines. Participants competed against each other to demonstrate their excellence in specific sports and athletic activities.`,
      `Team events emphasized collaboration and strategic coordination among team members. These competitions required effective communication and collective effort to achieve common goals and secure victories.`,
      `The event included exhibition matches and demonstration sports to introduce participants to new activities. These sessions provided exposure to diverse sports and encouraged exploration of different athletic pursuits.`,
      `The sports event concluded with an award ceremony recognizing outstanding performances and achievements. Medals, certificates, and trophies were presented to winners in various categories, celebrating their dedication and success.`
    ]
  };
  
  const paragraphs = activities[eventType];
  return paragraphs.join("\n\n") + lengthExpansion(d);
}

/**
 * Generate expanded outcomes section
 */
export function generateExpandedOutcomes(d: ReportData, eventType: EventType): string {
  const customOutcome = safe(d.outcome, getDefaultOutcome(eventType));
  
  const outcomes: Record<EventType, string[]> = {
    Workshop: [
      `${customOutcome}. Participants demonstrated significant improvement in their practical skills and technical confidence by the end of the workshop.`,
      `The hands-on approach ensured that learners could immediately apply the concepts they learned. Post-workshop assessments showed enhanced understanding and ability to implement solutions independently.`,
      `Participants reported increased readiness for industry challenges and real-world applications. The workshop effectively bridged the gap between academic knowledge and professional requirements.`,
      `The collaborative learning environment fostered networking among participants. Many attendees established connections that could lead to future collaborations and knowledge sharing opportunities.`
    ],
    Seminar: [
      `${customOutcome}. The seminar enhanced participants' conceptual understanding and provided updated perspectives on the subject matter.`,
      `Attendees gained exposure to current research trends and theoretical developments in the field. This knowledge informs their academic pursuits and research initiatives.`,
      `The interactive discussions improved participants' ability to articulate ideas and engage in scholarly discourse. These communication skills are valuable for academic and professional growth.`,
      `The seminar created awareness about advanced topics and specialization areas. Many participants expressed interest in exploring these areas further through independent study or research projects.`
    ],
    Webinar: [
      `${customOutcome}. Participants reported high satisfaction with the clarity and relevance of the content delivered in the webinar format.`,
      `The digital platform proved effective for knowledge dissemination, with participants appreciating the flexibility and accessibility of online learning. The session reached a wider audience than traditional in-person events.`,
      `Attendees gained actionable insights that they could immediately apply in their work or studies. The focused format ensured concentrated learning without unnecessary time commitment.`,
      `The webinar demonstrated the potential of digital education initiatives for institutional outreach. Its success provides a model for future online learning programs and knowledge-sharing initiatives.`
    ],
    "Guest Lecture": [
      d.topicsCovered ? `${customOutcome}. Students gained valuable insights on ${lower(d.topicsCovered)} that complemented their classroom learning and provided practical context to theoretical concepts.`
        : `${customOutcome}. Students gained valuable industry insights that complemented their classroom learning and provided practical context to theoretical concepts.`,
      `The lecture inspired participants to explore career paths and opportunities they may not have previously considered. Many students expressed increased motivation and clarity about their professional goals.`,
      `The interaction with an industry expert provided networking opportunities and potential mentorship connections. Participants gained contacts and insights that could benefit their future career development.`,
      `The lecture enhanced students' understanding of industry expectations and current trends. This knowledge helps them align their academic preparation with professional requirements and market demands.`
    ],
    Symposium: [
      `${customOutcome}. The symposium strengthened technical communication skills and confidence among participants who presented their work.`,
      d.technicalEvents ? `The technical sessions provided deep insights into ${lower(d.technicalEvents)}. Attendees gained exposure to diverse approaches and innovative solutions in the field. The cross-pollination of ideas stimulated new thinking and potential research directions.`
        : `Attendees gained exposure to diverse approaches and innovative solutions in the field. The cross-pollination of ideas stimulated new thinking and potential research directions.`,
      d.nonTechnicalEvents ? `The non-technical events fostered holistic development and provided a well-rounded experience. The feedback received from experts and peers helped participants identify areas for improvement in their work. This constructive criticism is invaluable for academic and professional development.`
        : `The feedback received from experts and peers helped participants identify areas for improvement in their work. This constructive criticism is invaluable for academic and professional development.`,
      `The symposium fostered a culture of research and innovation within the institution. Many participants expressed increased interest in pursuing research projects and technical exploration.`
    ],
    Hackathon: [
      d.technologiesUsed ? `${customOutcome}. Teams demonstrated innovative thinking and technical capability using ${lower(d.technologiesUsed)} through their working solutions and prototypes.`
        : `${customOutcome}. Teams demonstrated innovative thinking and technical capability through their working solutions and prototypes.`,
      `Participants developed critical skills in rapid prototyping, time management, and collaborative problem-solving. These skills are directly transferable to professional environments and entrepreneurial ventures.`,
      d.developmentProcess ? `The experience of following ${lower(d.developmentProcess)} enhanced participants' confidence in their ability to tackle complex challenges. Many teams expressed interest in further developing their solutions beyond the event.`
        : `The hackathon experience enhanced participants' confidence in their ability to tackle complex challenges. Many teams expressed interest in further developing their solutions beyond the event.`,
      `The competitive environment pushed participants to deliver their best work under pressure. This experience prepares them for similar high-stakes scenarios in their academic and professional careers.`
    ],
    "Cultural Event": [
      `${customOutcome}. The event showcased the artistic talents and creative abilities of students across various performance categories.`,
      `Participants gained confidence and stage presence through their performances. The experience of performing in front of an audience helps overcome stage fright and builds presentation skills.`,
      `The event fostered cultural appreciation and understanding among the campus community. Exposure to diverse art forms and traditions promoted respect for cultural diversity.`,
      `The collaborative nature of group performances strengthened teamwork and coordination skills. Participants learned the importance of synchronization and collective effort in achieving artistic excellence.`
    ],
    "Sports Event": [
      `${customOutcome}. Outstanding athletes and teams were recognized for their performance, dedication, and sportsmanship throughout the competition.`,
      `Participants improved their physical fitness and athletic skills through regular preparation and competition. The event motivated students to maintain active lifestyles and pursue athletic excellence.`,
      `The competitive environment instilled values of discipline, perseverance, and fair play. These character traits benefit participants in all aspects of their academic and personal lives.`,
      `The event strengthened community spirit and campus pride through collective participation and support. The sense of belonging and school spirit contributes to a positive institutional culture.`
    ]
  };
  
  const paragraphs = outcomes[eventType];
  return paragraphs.join("\n\n") + lengthExpansion(d);
}

/**
 * Generate expanded conclusion section
 */
export function generateExpandedConclusion(d: ReportData, eventType: EventType): string {
  const customConclusion = safe(d.conclusion, getDefaultConclusion(eventType));
  const acknowledgement = d.acknowledgement?.trim()
    ? `Sincere appreciation is extended to ${d.acknowledgement} for their unwavering support and valuable contributions to the success of this event. `
    : `The department extends its heartfelt gratitude to the institution management, faculty members, and students whose collective efforts made this event a memorable success. `;
  
  const conclusions: Record<EventType, string[]> = {
    Workshop: [
      `${customConclusion}. The workshop achieved its stated objectives and delivered tangible learning outcomes for all participants.`,
      `The practical training approach proved highly effective in skill development and knowledge retention. Participants left the workshop with enhanced capabilities and confidence in applying their learning.`,
      `The success of this workshop demonstrates the value of hands-on learning initiatives in the academic curriculum. Such programs should be continued and expanded to benefit more students.`,
      acknowledgement + `The organizing committee appreciates the enthusiasm and active participation of all attendees, which contributed significantly to the workshop's success.`
    ],
    Seminar: [
      `${customConclusion}. The seminar successfully achieved its academic objectives and provided valuable learning opportunities for all participants.`,
      `The scholarly discourse and knowledge exchange enriched the academic environment of the institution. Such events contribute significantly to the intellectual growth of students and faculty alike.`,
      `The positive feedback received from participants indicates the relevance and quality of the seminar content. This encourages the organization of similar academic events in the future.`,
      acknowledgement + `The institution acknowledges the contribution of all speakers, participants, and organizers in making this seminar a productive and enriching experience.`
    ],
    Webinar: [
      `${customConclusion}. The webinar successfully delivered focused content to an engaged audience, demonstrating the effectiveness of digital learning platforms.`,
      `The positive participant feedback and high engagement levels indicate the success of the online format. This provides a strong foundation for future digital education initiatives.`,
      `The webinar achieved its objectives of making specialized knowledge accessible and providing actionable insights to participants. The digital delivery model proved both efficient and effective.`,
      acknowledgement + `The technical team and organizers are appreciated for ensuring smooth execution of the digital platform and creating a seamless learning experience for all participants.`
    ],
    "Guest Lecture": [
      `${customConclusion}. The guest lecture successfully bridged the gap between academic learning and industry practice, providing valuable insights to all attendees.`,
      `The speaker's expertise and engaging delivery style contributed to an enriching learning experience. Such interactions with industry professionals are essential for comprehensive education.`,
      `The positive response from students indicates the value they place on expert lectures and industry exposure. This encourages the continuation of such programs in the future.`,
      acknowledgement + `The institution expresses sincere gratitude to the guest speaker for sharing their time, expertise, and experiences with our students. Their contribution has made a lasting impact.`
    ],
    Symposium: [
      `${customConclusion}. The symposium achieved its objectives of promoting technical exchange and fostering research culture within the institution.`,
      `The quality of presentations and depth of discussions reflected the academic rigor and technical competence of participants. Such events are crucial for maintaining high academic standards.`,
      `The symposium successfully created a platform for knowledge sharing and collaborative learning. The interactions and connections established during the event will have lasting benefits for participants.`,
      acknowledgement + `All presenters, reviewers, and organizers are acknowledged for their dedication and contribution to the success of this technical symposium.`
    ],
    Hackathon: [
      `${customConclusion}. The hackathon successfully fostered innovation, teamwork, and practical problem-solving skills among all participants.`,
      `The quality of solutions developed and the enthusiasm displayed by teams reflect the strong technical capabilities and creative potential of the student community.`,
      `The hackathon experience has prepared participants for similar challenges in their academic and professional careers. The skills developed during this event are invaluable for future success.`,
      acknowledgement + `The mentors, judges, and organizers are appreciated for their guidance and support throughout the event. Their contribution was instrumental in making the hackathon a meaningful experience.`
    ],
    "Cultural Event": [
      `${customConclusion}. The cultural event successfully celebrated artistic expression and creative talent, leaving a positive impact on the entire institution.`,
      `The quality of performances and the enthusiasm of participants reflected the vibrant cultural spirit of the student community. Such events are essential for holistic education and personality development.`,
      `The event strengthened community bonds and created lasting memories for all participants. Cultural activities contribute significantly to the overall development and well-being of students.`,
      acknowledgement + `All performers, organizers, and supporters are appreciated for their contribution to making this cultural celebration a grand success. Their efforts have enriched our institutional culture.`
    ],
    "Sports Event": [
      `${customConclusion}. The sports event successfully promoted physical fitness, healthy competition, and sportsmanship among all participants.`,
      `The dedication and performance of athletes reflected the strong sporting culture of the institution. Such events are essential for physical well-being and character development.`,
      `The event fostered team spirit and campus pride through collective participation and achievement. The values of discipline and fair play demonstrated during the competition are commendable.`,
      acknowledgement + `The officials, coaches, and organizers are acknowledged for their efforts in conducting the event smoothly. Their contribution has promoted sports culture and healthy competition within the institution.`
    ]
  };
  
  const paragraphs = conclusions[eventType];
  return paragraphs.join("\n\n");
}

/**
 * Helper functions for default content
 */
function getDefaultObjective(eventType: EventType): string {
  const defaults: Record<EventType, string> = {
    Workshop: "provide hands-on practical training and skill development",
    Seminar: "facilitate academic discourse and knowledge exchange",
    Webinar: "deliver focused digital learning on specialized topics",
    "Guest Lecture": "provide industry insights and practical perspectives",
    Symposium: "promote technical exchange and scholarly presentation",
    Hackathon: "foster innovation and practical problem-solving",
    "Cultural Event": "celebrate artistic expression and cultural diversity",
    "Sports Event": "promote physical fitness and healthy competition"
  };
  return defaults[eventType];
}

function getDefaultOutcome(eventType: EventType): string {
  const defaults: Record<EventType, string> = {
    Workshop: "Participants gained practical skills and improved their technical confidence",
    Seminar: "Participants enhanced their conceptual understanding and academic perspective",
    Webinar: "Participants gained valuable insights and actionable knowledge",
    "Guest Lecture": "Students gained industry insights and career guidance",
    Symposium: "Participants strengthened their technical communication and research awareness",
    Hackathon: "Teams demonstrated innovation and developed practical solutions",
    "Cultural Event": "The event showcased artistic talent and fostered cultural appreciation",
    "Sports Event": "Athletes demonstrated excellence and sportsmanship"
  };
  return defaults[eventType];
}

function getDefaultConclusion(eventType: EventType): string {
  const defaults: Record<EventType, string> = {
    Workshop: "The workshop concluded successfully with clear evidence of practical learning outcomes",
    Seminar: "The seminar concluded with meaningful academic outcomes and improved conceptual depth",
    Webinar: "The webinar concluded on a productive note with clear learning outcomes",
    "Guest Lecture": "The guest lecture concluded successfully with valuable expert guidance",
    Symposium: "The symposium concluded with significant academic value and strong technical engagement",
    Hackathon: "The hackathon concluded on a high-impact note recognizing innovation and teamwork",
    "Cultural Event": "The cultural event concluded successfully, leaving a positive and celebratory impact",
    "Sports Event": "The sports event concluded with strong participation and celebrated achievements"
  };
  return defaults[eventType];
}

/**
 * Tone prefix generator
 */
function tonePrefix(d: ReportData): string {
  if (d.tone === "Simple") return "In simple terms, ";
  if (d.tone === "Professional") return "From a professional perspective, ";
  return "In a formal academic tone, ";
}

/**
 * Length expansion based on report length setting
 */
function lengthExpansion(d: ReportData): string {
  if (d.reportLength === "Short") return "";
  
  if (d.reportLength === "Detailed") {
    return " The comprehensive nature of this section ensured that all relevant aspects were thoroughly examined and documented. Detailed observations captured the nuances of participant engagement, the quality of coordination, and the broader institutional relevance of the initiative. This level of documentation provides valuable insights for future planning and continuous improvement of similar programs.";
  }
  
  // Medium length
  return " The section highlighted practical observations and participant engagement clearly. The documented outcomes reflect the effectiveness of the initiative and provide a foundation for future enhancements.";
}
