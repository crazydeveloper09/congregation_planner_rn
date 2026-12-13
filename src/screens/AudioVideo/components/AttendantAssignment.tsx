import AssignmentCard from "../../../commonComponents/AssignmentCard";
import { scheduleIcons } from "../../../helpers/scheduleIcons";
import { IAttendant, IPreacher } from "../../../contexts/interfaces";
import useLocaLization from "../../../hooks/useLocalization";
import { addAudioVideoAssignmentToCalendar } from "../helpers/calendar";
import { meetingsTranslations } from "../../Meetings/translations";
import { attendantTranslations } from "../Attendants/translations";

const roles = [
  ["hallway1", "hallwayLabel"],
  ["hallway2", "hallway2Label"],
  ["auditorium", "auditoriumLabel"],
  ["parking", "parkingLabel"],
  ["zoom", "zoomLabel"],
] as const;

export default function AttendantAssignment({ assignment, preacher }: {
  assignment: IAttendant;
  preacher?: IPreacher;
}) {
  const t = useLocaLization(attendantTranslations);
  const meeting = useLocaLization(meetingsTranslations);
  if (!preacher || !assignment.meeting?.date) return null;
  const date = assignment.meeting.date;

  return <>{roles.filter(([field]) => assignment[field]?._id === preacher._id).map(([field, key]) => {
    const title = t.t(key);
    return <AssignmentCard key={field} date={date} title={title} icon={scheduleIcons.attendants}
      onCalendar={() => addAudioVideoAssignmentToCalendar(new Date(date), title, meeting.t("kingdomHallText"))} />;
  })}</>;
}
