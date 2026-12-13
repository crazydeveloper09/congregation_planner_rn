import AssignmentCard from "../../../commonComponents/AssignmentCard";
import useLocaLization from "../../../hooks/useLocalization";
import { addMeetingAssignmentToCalendar } from "../helpers/calendar";
import { meetingsTranslations } from "../translations";

export default function CleaningAssignment({ meetingDate }: { meetingDate: Date }) {
  const t = useLocaLization(meetingsTranslations);
  const title = t.t("cleaningTitle");
  return <AssignmentCard date={meetingDate} title={title} icon="broom"
    onCalendar={() => addMeetingAssignmentToCalendar(meetingDate, title, t.t("kingdomHallText"))} />;
}
