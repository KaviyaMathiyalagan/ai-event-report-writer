import {
  Document, Packer, Paragraph, TextRun, AlignmentType, ImageRun, HeadingLevel,
} from "docx";
import type { ReportData } from "@/types/report";
import { formatDate } from "@/templates/shared";

function saveAs(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1000);
}

function dataUrlToUint8(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(",")[1] || "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
function imgType(dataUrl: string): "png" | "jpg" {
  return dataUrl.startsWith("data:image/png") ? "png" : "jpg";
}

/** Build image paragraphs based on photo count */
function buildPhotoParagraphs(photos: string[]): Paragraph[] {
  if (photos.length === 0) return [];
  const out: Paragraph[] = [];

  if (photos.length === 1) {
    // Single centered photo — larger
    try {
      out.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new ImageRun({
          type: imgType(photos[0]),
          data: dataUrlToUint8(photos[0]),
          transformation: { width: 380, height: 285 },
          altText: { title: "Event Photo", description: "Event Photo", name: "EventPhoto" },
        }) as never],
        spacing: { before: 160, after: 160 },
      }));
    } catch {}
  } else if (photos.length === 2) {
    // Two side by side in one paragraph
    const runs: ImageRun[] = [];
    for (const photo of photos) {
      try {
        runs.push(new ImageRun({
          type: imgType(photo),
          data: dataUrlToUint8(photo),
          transformation: { width: 220, height: 165 },
          altText: { title: "Event Photo", description: "Event Photo", name: "EventPhoto" },
        }) as never);
      } catch {}
    }
    if (runs.length > 0) {
      out.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        children: runs as never[],
        spacing: { before: 160, after: 160 },
      }));
    }
  } else {
    // 3+: pairs per row
    for (let i = 0; i < photos.length; i += 2) {
      const pair = photos.slice(i, i + 2);
      const runs: ImageRun[] = [];
      for (const photo of pair) {
        try {
          runs.push(new ImageRun({
            type: imgType(photo),
            data: dataUrlToUint8(photo),
            transformation: { width: 220, height: 165 },
            altText: { title: "Event Photo", description: "Event Photo", name: "EventPhoto" },
          }) as never);
        } catch {}
      }
      if (runs.length > 0) {
        out.push(new Paragraph({
          alignment: AlignmentType.CENTER,
          children: runs as never[],
          spacing: { before: 100, after: 100 },
        }));
      }
    }
  }

  return out;
}

export async function exportDocx(r: ReportData) {
  const children: Paragraph[] = [];

  // Logos row
  const logos = r.logos && r.logos.length > 0
    ? r.logos
    : r.logo ? [r.logo] : [];

  if (logos.length > 0) {
    const logoRuns: ImageRun[] = [];
    for (const logo of logos) {
      try {
        logoRuns.push(new ImageRun({
          type: imgType(logo),
          data: dataUrlToUint8(logo),
          transformation: { width: 80, height: 80 },
          altText: { title: "Institution Logo", description: "Institution Logo", name: "InstitutionLogo" },
        }) as never);
      } catch {}
    }
    if (logoRuns.length > 0) {
      children.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        children: logoRuns as never[],
        spacing: { after: 160 },
      }));
    }
  }

  // Institution name
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: (r.institutionName || "").toUpperCase(), bold: true, size: 40 })],
    spacing: { after: r.department?.trim() ? 80 : 120 },
  }));

  // Department (optional)
  if (r.department && r.department.trim()) {
    children.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: r.department, size: 24, italics: true })],
      spacing: { after: 120 },
    }));
  }

  // Event title
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    heading: HeadingLevel.TITLE,
    children: [new TextRun({ text: r.eventName.toUpperCase(), bold: true, size: 40 })],
    spacing: { after: 120 },
  }));

  // Date(s)
  const dates = r.eventDates && r.eventDates.filter(Boolean).length > 0
    ? r.eventDates.filter(Boolean)
    : r.eventDate ? [r.eventDate] : [];
  if (dates.length > 0) {
    const dateStr = dates.map(formatDate).join("  •  ");
    children.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: dateStr, size: 22, italics: true })],
      spacing: { after: 300 },
    }));
  }

  const section = (heading: string, body: string) => {
    children.push(new Paragraph({
      children: [new TextRun({ text: heading, bold: true, size: 28 })],
      spacing: { before: 200, after: 120 },
    }));
    children.push(new Paragraph({
      children: [new TextRun({ text: body, size: 24 })],
      spacing: { after: 200 },
    }));
  };

  const sections = r.generated.sections?.length
    ? r.generated.sections
    : [
      { id: "intro", heading: "INTRODUCTION", body: r.generated.introduction },
      { id: "event", heading: "EVENT RECORD", body: r.generated.eventRecord },
      { id: "conclusion", heading: "CONCLUSION", body: r.generated.conclusion },
    ];

  sections.forEach((block) => {
    section(block.heading, block.body);
    const heading = block.heading.toLowerCase();
    const includePhotos = [
      "activities",
      "sessions",
      "events and performances",
      "games and competitions",
      "project development process",
      "technical sessions",
      "topics covered",
    ].some((keyword) => heading.includes(keyword));
    if (includePhotos && r.photos.length > 0) {
      children.push(...buildPhotoParagraphs(r.photos));
    }
  });

  const doc = new Document({
    sections: [{
      properties: { page: { margin: { top: 1247, bottom: 1247, left: 1247, right: 1247 } } },
      children,
    }],
  });
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${r.eventName.replace(/\s+/g, "_")}_Report.docx`);
}
