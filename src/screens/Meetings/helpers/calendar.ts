import { saveCalendarAssignment } from '../../../helpers/calendar';

export const addMeetingAssignmentToCalendar = async (date: Date, topic: string, location: string) => {
    
    const generateEndDate = new Date(date);
    generateEndDate.setHours(generateEndDate.getHours() + 2)

    await saveCalendarAssignment(date, generateEndDate, topic, location);
}
