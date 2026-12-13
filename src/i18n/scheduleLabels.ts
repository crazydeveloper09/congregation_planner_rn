import { ministryMeetingsTranslations } from "../screens/MinistryMeeting/translations";
import { isSameMonth } from "date-fns";
import { meetingsTranslations } from "../screens/Meetings/translations";
import { meetingAssignmentTranslations } from "../screens/Meetings/Assignments/translations";
import { catalogues } from "./catalogues";
import { appLanguage } from "./languages";

const normalize = (text: string) => text.trim().toLowerCase();

function labelsFor(key: string, translations: Record<"pl" | "en", Record<string, string>>) {
  const values = [translations.pl[key], translations.en[key]];
  for (const catalogue of Object.values(catalogues)) values.push(catalogue[translations.en[key]]);
  return values.filter(Boolean).map(normalize);
}

const meetingTypes = {
  weekend: labelsFor("weekend", meetingsTranslations),
  midWeek: labelsFor("midWeek", meetingsTranslations),
};
const topics = Object.keys(meetingAssignmentTranslations.en)
  .filter(key => /^(spiritualGems|bibleReading|startConversation|followingUp|makeDisciples|explainBeliefs|talk|congregationNeeds|orgAchievements|congregationStudy)$/.test(key))
  .map(key => ({ key, labels: labelsFor(key, meetingAssignmentTranslations) }));

export function meetingTypeKey(type: string) {
  const value = normalize(type);
  if (value === "weekend" || meetingTypes.weekend.includes(value)) return "weekend";
  if (value === "midweek" || value === "week" || meetingTypes.midWeek.includes(value)) return "midWeek";
  return undefined;
}

export function assignmentTopicKey(topic: string) {
  const value = normalize(topic);
  return topics.find(({ key, labels }) => normalize(key) === value || labels.includes(value))?.key;
}

export function scheduleMonthLabel(date: Date) {
  return date.toLocaleDateString(appLanguage(), { month: "long", year: "numeric" });
}

export function inScheduleMonth(value: string | Date, month: Date) {
  return isSameMonth(new Date(value), month);
}

const ministryPlaces = (["kingdomHall", "groupsLabel"] as const).map(key => ({
  key,
  labels: labelsFor(key, ministryMeetingsTranslations),
}));

export function ministryPlaceKey(place?: string | null) {
  return place ? ministryPlaces.find(({ key, labels }) => key === place || labels.includes(normalize(place)))?.key : undefined;
}

export function ministryPlaceLabel(place?: string | null) {
  if (!place) return "";
  const key = ministryPlaceKey(place);
  if (!key) return place;
  const language = appLanguage();
  const english = ministryMeetingsTranslations.en[key];
  return language === "pl" ? ministryMeetingsTranslations.pl[key] : catalogues[language]?.[english] ?? english;
}
