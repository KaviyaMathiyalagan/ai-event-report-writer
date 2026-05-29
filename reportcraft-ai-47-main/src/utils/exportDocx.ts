import {
  Document, Packer, Paragraph, TextRun, AlignmentType, ImageRun, HeadingLevel,
} from "docx";
import { saveAs } from "file-saver";
import type { ReportData } from "@/types/report";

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

export async function exportDocx(r: ReportData) {
  const children: Paragraph[] = [];

  if (r.logo) {
    try {
      children.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new ImageRun({
          type: imgType(r.logo),
          data: dataUrlToUint8(r.logo),
          transformation: { width: 90, height: 90 },
          altText: { title: "Institution Logo", description: "Institution Logo", name: "InstitutionLogo" },
        }) as never],
        spacing: { after: 160 },
      }));
    } catch {}
  }

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: (r.institutionName || "").toUpperCase(), bold: true, size: 40 })],
    spacing: { after: 180 },
  }));

  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    heading: HeadingLevel.TITLE,
    children: [new TextRun({ text: r.eventName.toUpperCase(), bold: true, size: 40 })],
    spacing: { after: 300 },
  }));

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
    if (includePhotos) {
      for (const photo of r.photos) {
        try {
          children.push(new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new ImageRun({
              type: imgType(photo),
              data: dataUrlToUint8(photo),
              transformation: { width: 300, height: 225 },
              altText: { title: "Event Photo", description: "Event Photo", name: "EventPhoto" },
            }) as never],
            spacing: { after: 200 },
          }));
        } catch {}
      }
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
