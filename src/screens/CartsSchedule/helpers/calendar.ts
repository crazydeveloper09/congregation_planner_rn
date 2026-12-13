import { scheduleDate } from '../../../contexts/ScheduleDateContext';
import { cartScheduleTranslations } from '../translations';
import { saveCalendarAssignment } from '../../../helpers/calendar';
import useLocaLization from '../../../hooks/useLocalization';

export const addCartAssignmentToCalendar = async (date: string, time: string, location: string) => {

    const [start, end] = time.split(' - ');
    const generateStartDate = new Date(scheduleDate(date));
    const generateEndDate = new Date(generateStartDate);
    const [startHour, startMinute] = (start ?? '').split(':').map(Number);
    const [endHour, endMinute] = (end ?? '').split(':').map(Number);
    generateStartDate.setHours(startHour, startMinute, 0, 0);
    generateEndDate.setHours(endHour, endMinute, 0, 0);

    await saveCalendarAssignment(generateStartDate, generateEndDate, useLocaLization(cartScheduleTranslations).t("navText"), location);
}
