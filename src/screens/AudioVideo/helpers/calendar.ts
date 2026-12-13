import { saveCalendarAssignment } from '../../../helpers/calendar';
import useLocaLization from '../../../hooks/useLocalization';
import { audioVideoTranslations } from '../translations';
import { attendantTranslations } from '../Attendants/translations';

export const addAudioVideoAssignmentToCalendar = async (date: Date, topic: string, location: string, isSecondOrdinal?: boolean) => {
    const audioVideoTranslate = useLocaLization(audioVideoTranslations)
    const attendantTranslate = useLocaLization(attendantTranslations)

    const generateStartDate = new Date(date);
    if(topic === audioVideoTranslate.t("videoOperatorLabel") || topic === audioVideoTranslate.t("audioOperatorLabel") || topic === attendantTranslate.t("hallwayLabel") || topic === attendantTranslate.t("parkingLabel")) {
        generateStartDate.setMinutes(generateStartDate.getMinutes() - 30)
    }
    if(topic === attendantTranslate.t("hallway2Label")) {
        generateStartDate.setMinutes(generateStartDate.getMinutes() + 45)
    }

    const generateEndDate = new Date(date);
    if(topic === attendantTranslate.t("hallwayLabel") && isSecondOrdinal){
        generateEndDate.setHours(generateStartDate.getHours() + 1)
        generateEndDate.setMinutes(generateStartDate.getMinutes() + 15)
    }
    generateEndDate.setHours(generateEndDate.getHours() + 2)

    await saveCalendarAssignment(generateStartDate, generateEndDate, topic, location);
}
