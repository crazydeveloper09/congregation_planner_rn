import * as Calendar from "expo-calendar/legacy";
import { Platform } from "react-native";
import { showMessage } from "react-native-flash-message";
import { mainTranslations } from "../../localization";
import useLocaLization from "../hooks/useLocalization";

const calendarMessages = {
  pl: { unavailable: "Kalendarz urządzenia jest niedostępny.", permission: "Zezwól aplikacji na dostęp do kalendarza.", noCalendar: "Brak kalendarza z możliwością zapisu.", invalidDate: "Nieprawidłowa data lub godzina przydziału." },
  en: { unavailable: "The device calendar is unavailable.", permission: "Allow this app to access the calendar.", noCalendar: "No writable calendar is available.", invalidDate: "The assignment date or time is invalid." },
};

export async function saveCalendarAssignment(startDate: Date, endDate: Date, title: string, location: string) {
  const messages = useLocaLization(calendarMessages);
  const main = useLocaLization(mainTranslations);
  try {
    if (Platform.OS === "web" || !(await Calendar.isAvailableAsync())) {
      throw new Error(messages.t("unavailable"));
    }
    if (!(startDate < endDate)) throw new Error(messages.t("invalidDate"));
    const { granted } = await Calendar.requestCalendarPermissionsAsync();
    if (!granted) throw new Error(messages.t("permission"));

    const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
    const calendar = calendars.find(item => item.allowsModifications);
    if (!calendar) throw new Error(messages.t("noCalendar"));

    const events = await Calendar.getEventsAsync([calendar.id], startDate, endDate);
    if (events.some(event => event.title === title && (event.location ?? "") === (location ?? "") &&
      new Date(event.startDate).getTime() === startDate.getTime() &&
      new Date(event.endDate).getTime() === endDate.getTime())) {
      showMessage({ type: "danger", message: main.t("alreadyAddedEvent") });
      return;
    }

    await Calendar.createEventAsync(calendar.id, { startDate, endDate, location, title });
    showMessage({ type: "success", message: main.t("successfullyAddedEventMessage") });
  } catch (error) {
    showMessage({ type: "danger", message: error instanceof Error ? error.message : String(error) });
  }
}
