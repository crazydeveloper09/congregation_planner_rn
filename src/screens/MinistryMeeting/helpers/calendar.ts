import { saveCalendarAssignment } from '../../../helpers/calendar';
import useLocaLization from '../../../hooks/useLocalization';
import { ministryMeetingsTranslations } from '../translations';

export const addMinistryMeetingAssignmentToCalendar = async (date: Date, location: string, topic: string) => {
    const ministryMeetingTranslate = useLocaLization(ministryMeetingsTranslations)
    
    const generateEndDate = new Date(date);
    generateEndDate.setMinutes(generateEndDate.getMinutes() + 15)

    const title = [ministryMeetingTranslate.t("calendarEventTitle"), topic].filter(Boolean).join(" ");
    await saveCalendarAssignment(date, generateEndDate, title, location);
}
