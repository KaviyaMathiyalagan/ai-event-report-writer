import jsPDF from "jspdf";
import type { ReportData } from "@/types/report";
import { formatDate } from "@/templates/shared";

export async function exportPdf(r: ReportData) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 22;
  const maxW = pageW - margin * 2;
  let y = margin;

  const ensureSpace = (h: number) => {
    if (y + h > pageH - margin) { doc.addPage(); y = margin; }
  };

  // Resolve logos: prefer logos[] array, fall back to single logo
  const logos = r.logos && r.logos.length > 0
    ? r.logos
    : r.logo ? [r.logo] : [];

  // Institution header: logos arranged in a row
  if (logos.length > 0) {
    const logoH = 28;
    const logoW = 28;
    const gap = 8;
    const totalW = logos.length * logoW + (logos.length - 1) * gap;
    let startX = (pageW - totalW) / 2;
    ensureSpace(logoH + 6);
    for (const logo of logos) {
      try {
        const fmt = logo.startsWith("data:image/png") ? "PNG" : "JPEG";
        doc.addImage(logo, fmt, startX, y, logoW, logoH);
        startX += logoW + gap;
      } catch {}
    }
    y += logoH + 6;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  const instLines = doc.splitTextToSize((r.institutionName || "").toUpperCase(), maxW);
  instLines.forEach((line: string) => {
    ensureSpace(9);
    doc.text(line, pageW / 2, y, { align: "center" });
    y += 8;
  });

  // Department (optional)
  if (r.department && r.department.trim()) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    ensureSpace(7);
    doc.text(r.department, pageW / 2, y, { align: "center" });
    y += 6;
  }
  y += 2;

  // Event title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  const title = r.eventName.toUpperCase();
  const titleLines = doc.splitTextToSize(title, maxW);
  titleLines.forEach((line: string) => {
    ensureSpace(8);
    doc.text(line, pageW / 2, y, { align: "center" });
    y += 7;
  });
  y += 4;
  doc.setDrawColor(140, 100, 220);
  doc.setLineWidth(0.6);
  doc.line(margin, y, pageW - margin, y);
  y += 8;

  const writeSection = (heading: string, body: string) => {
    ensureSpace(14);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(heading, margin, y);
    y += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    const lines = doc.splitTextToSize(body, maxW);
    lines.forEach((ln: string) => {
      ensureSpace(6);
      doc.text(ln, margin, y, { maxWidth: maxW });
      y += 6;
    });
    y += 4;
  };

  const sections = r.generated.sections?.length
    ? r.generated.sections
    : [
      { id: "intro", heading: "INTRODUCTION", body: r.generated.introduction },
      { id: "event", heading: "EVENT RECORD", body: r.generated.eventRecord },
      { id: "conclusion", heading: "CONCLUSION", body: r.generated.conclusion },
    ];

  sections.forEach((section) => {
    writeSection(section.heading, section.body);
    const heading = section.heading.toLowerCase();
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
        const w = 80; const h = 60;
        ensureSpace(h + 6);
        try {
          const fmt = photo.startsWith("data:image/png") ? "PNG" : "JPEG";
          doc.addImage(photo, fmt, (pageW - w) / 2, y, w, h);
        } catch {}
        y += h + 6;
      }
    }
  });

  // Footer
  const pages = doc.getNumberOfPages();
  const footerParts = [r.department?.trim(), formatDate(r.eventDate)].filter(Boolean);
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(120);
    if (footerParts.length > 0) {
      doc.text(footerParts.join(" • "), margin, pageH - 10);
    }
    doc.text(`Page ${i} of ${pages}`, pageW - margin, pageH - 10, { align: "right" });
  }

  doc.save(`${r.eventName.replace(/\s+/g, "_")}_Report.pdf`);
}
