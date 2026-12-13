import { storage } from "../helpers/storage";
import territories from "./territories";

export type ScheduleKind = "meetings" | "ministry" | "carts";
export type ScheduleRule = { kind: ScheduleKind; weekday: number; start: string; end?: string; place?: string; meetingType?: "midweek" | "weekend" };

async function config() {
  const token = await storage.getItem("token", "session");
  return { headers: { Authorization: `Bearer ${token}` } };
}

export async function getScheduleRules() {
  const { data } = await territories.get<ScheduleRule[]>("/congregations/weekly-plan", await config());
  return data;
}

export async function saveScheduleRules(rules: ScheduleRule[]) {
  await territories.put("/congregations/weekly-plan", { rules: canonicalScheduleRules(rules) }, await config());
}

export type PublicationAvailability = { available: number; missing: number; unchecked: number };
export type MeetingMonthPreview = { week: PublicationAvailability; weekend: PublicationAvailability };

export async function previewMeetingMonth(month: string, signal?: AbortSignal) {
  const { data } = await territories.get<MeetingMonthPreview>(
    `/congregations/monthly-plan/meetings/${month}/preview`, { ...await config(), signal }
  );
  return data;
}

export async function changeMonthlyPlan(kind: ScheduleKind, month: string, operation: "generate" | "delete", allowMissingPrograms = false) {
  const path = `/congregations/monthly-plan/${kind}/${month}`;
  if (operation === "generate") await territories.post(path, { allowMissingPrograms }, await config());
  else await territories.delete(path, await config());
}

export async function fillMeetingProgram(meetingId: string) {
  await territories.post(`/congregations/meeting-program/${meetingId}`, {}, await config());
}

export function normalizeScheduleTime(value = "") {
  const match = /^(\d{1,2})(?:\s*[:.]\s*(\d{2}))?$/.exec(value.trim());
  if (!match) return undefined;
  const hour = Number(match[1]);
  const minute = Number(match[2] ?? "0");
  if (hour > 23 || minute > 59) return undefined;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export function validScheduleRules(rules: ScheduleRule[]) {
  return rules.every(rule => {
    const start = normalizeScheduleTime(rule.start);
    const end = normalizeScheduleTime(rule.end);
    return Boolean(start && (rule.kind === "meetings" || rule.place?.trim()) &&
      (rule.kind !== "carts" || (end && start < end)));
  });
}


export function canonicalScheduleRules(rules: ScheduleRule[]) {
  return rules.map(rule => ({
    ...rule,
    start: normalizeScheduleTime(rule.start) ?? rule.start,
    ...(rule.kind === "carts" && { end: normalizeScheduleTime(rule.end) ?? rule.end }),
    ...(rule.kind !== "meetings" && { place: rule.place?.trim() }),
  }));
}
