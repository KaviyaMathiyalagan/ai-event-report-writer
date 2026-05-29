import type { ReportData } from "@/types/report";

const KEY = "reportgenius_reports";
const AUTH = "reportgenius_auth";
const THEME = "reportgenius_theme";
export const REPORTS_UPDATED_EVENT = "reportgenius:reports-updated";

function notifyReportsUpdated() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(REPORTS_UPDATED_EVENT));
}

export function getReports(): ReportData[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
export function saveReport(r: ReportData) {
  const all = getReports().filter((x) => x.id !== r.id);
  all.unshift(r);
  localStorage.setItem(KEY, JSON.stringify(all));
  notifyReportsUpdated();
}
export function deleteReport(id: string) {
  localStorage.setItem(KEY, JSON.stringify(getReports().filter((r) => r.id !== id)));
  notifyReportsUpdated();
}
export function clearReports() {
  localStorage.removeItem(KEY);
  notifyReportsUpdated();
}

export function setAuth(email: string) { localStorage.setItem(AUTH, email); }
export function getAuth() { if (typeof window === "undefined") return null; return localStorage.getItem(AUTH); }
export function clearAuth() { localStorage.removeItem(AUTH); }

export function getTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return (localStorage.getItem(THEME) as "light" | "dark") || "light";
}
export function setTheme(t: "light" | "dark") {
  localStorage.setItem(THEME, t);
  document.documentElement.classList.toggle("dark", t === "dark");
}
