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

  // Resolve logos
  const logos = r.logos && r.logos.length > 0
    ? r.logos
    : r.logo ? [r.logo] : [];

  // Logos in a row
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

  // Institution name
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
  const titleLines = doc.splitTextToSize(r.eventName.toUpperCase(), maxW);
  titleLines.forEach((line: string) => {
    ensureSpace(8);
    doc.text(line, pageW / 2, y, { align: "center" });
    y += 7;
  });

  // Date(s)
  const dates = r.eventDates && r.eventDates.filter(Boolean).length > 0
    ? r.eventDates.filter(Boolean)
    : r.eventDate ? [r.eventDate] : [];
  if (dates.length > 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    ensureSpace(7);
    const dateStr = dates.map(formatDate).join("  •  ");
    doc.text(dateStr, pageW / 2, y, { align: "center" });
    y += 6;
  }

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

    if (includePhotos && r.photos.length > 0) {
      addPhotosToPdf(doc, r.photos, pageW, pageH, margin, maxW, y, ensureSpace, (newY) => { y = newY; });
    }
  });

  // Footer
  const pages = doc.getNumberOfPages();
  const footerParts = [r.department?.trim(), dates.map(formatDate).join(", ")].filter(Boolean);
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

function addPhotosToPdf(
  doc: jsPDF,
  photos: string[],
  pageW: number,
  pageH: number,
  margin: number,
  maxW: number,
  startY: number,
  ensureSpace: (h: number) => void,
  setY: (y: number) => void,
) {
  let y = startY;
  const count = photos.length;

  if (count === 1) {
    // Centered, larger
    const w = 100; const h = 75;
    ensureSpace(h + 8);
    try {
      const fmt = photos[0].startsWith("data:image/png") ? "PNG" : "JPEG";
      doc.addImage(photos[0], fmt, (pageW - w) / 2, y, w, h);
    } catch {}
    y += h + 8;
  } else if (count === 2) {
    // Side by side
    const w = (maxW - 8) / 2; const h = w * 0.75;
    ensureSpace(h + 8);
    for (let i = 0; i < 2; i++) {
      try {
        const fmt = photos[i].startsWith("data:image/png") ? "PNG" : "JPEG";
        doc.addImage(photos[i], fmt, margin + i * (w + 8), y, w, h);
      } catch {}
    }
    y += h + 8;
  } else {
    // 2-column grid
    const w = (maxW - 8) / 2; const h = w * 0.75;
    for (let i = 0; i < photos.length; i += 2) {
      ensureSpace(h + 8);
      const row = photos.slice(i, i + 2);
      row.forEach((photo, col) => {
        try {
          const fmt = photo.startsWith("data:image/png") ? "PNG" : "JPEG";
          doc.addImage(photo, fmt, margin + col * (w + 8), y, w, h);
        } catch {}
      });
      y += h + 8;
    }
  }

  setY(y);
}
