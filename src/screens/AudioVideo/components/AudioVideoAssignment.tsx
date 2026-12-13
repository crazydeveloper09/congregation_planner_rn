import AssignmentCard from "../../../commonComponents/AssignmentCard";
import { scheduleIcons } from "../../../helpers/scheduleIcons";
import { IAudioVideo, IPreacher } from "../../../contexts/interfaces";
import useLocaLization from "../../../hooks/useLocalization";
import { addAudioVideoAssignmentToCalendar } from "../helpers/calendar";
import { meetingsTranslations } from "../../Meetings/translations";
import { audioVideoTranslations } from "../translations";

const roles = [
  ["videoOperator", "videoOperatorLabel"],
  ["audioOperator", "audioOperatorLabel"],
  ["microphone1Operator", "mic1Label"],
  ["microphone2Operator", "mic2Label"],
] as const;

export default function AudioVideoAssignment({ assignment, preacher }: {
  assignment: IAudioVideo;
  preacher?: IPreacher;
}) {
  const t = useLocaLization(audioVideoTranslations);
  const meeting = useLocaLization(meetingsTranslations);
  if (!preacher || !assignment.meeting?.date) return null;
  const date = assignment.meeting.date;

  return <>{roles.filter(([field]) => assignment[field]?._id === preacher._id).map(([field, key]) => {
    const title = t.t(key);
    return <AssignmentCard key={field} date={date} title={title} icon={scheduleIcons.audio}
      onCalendar={() => addAudioVideoAssignmentToCalendar(new Date(date), title, meeting.t("kingdomHallText"))} />;
  })}</>;
}
