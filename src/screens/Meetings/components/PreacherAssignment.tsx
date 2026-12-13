import AssignmentCard from "../../../commonComponents/AssignmentCard";
import { readableAccent, usePalette } from "../../../helpers/appearance";
import { scheduleIcons } from "../../../helpers/scheduleIcons";
import { assignmentTopicKey } from "../../../i18n/scheduleLabels";
import { IMeetingAssignment, IPreacher } from "../../../contexts/interfaces";
import useLocaLization from "../../../hooks/useLocalization";
import { addMeetingAssignmentToCalendar } from "../helpers/calendar";
import { chooseFontColorAndIcon } from "../Assignments/helpers/types";
import { meetingAssignmentTranslations } from "../Assignments/translations";
import { meetingsTranslations } from "../translations";

export default function PreacherAssignment({ type, assignment, preacher }: {
  type: string;
  assignment: IMeetingAssignment;
  preacher?: IPreacher;
}) {
  const { dark } = usePalette();
  const { fontColor } = chooseFontColorAndIcon(type, 0, dark);
  const t = useLocaLization(meetingAssignmentTranslations);
  const meeting = useLocaLization(meetingsTranslations);
  if (!assignment.meeting?.date) return null;
  const date = assignment.meeting.date;
  const topicKey = assignmentTopicKey(assignment.defaultTopic ?? "");
  const taskType = t.t(type, { defaultValue: type }) || type;
  const title = assignment.topic || (topicKey ? t.t(topicKey) : assignment.defaultTopic) || taskType;
  const role = preacher?._id && [
    preacher._id === assignment.reader?._id ? t.t("readerLabel") : "",
    preacher._id === assignment.helper?._id ? t.t("helperLabel") : "",
  ].filter(Boolean).join(" · ");

  return <AssignmentCard date={date} category={title !== taskType ? taskType : undefined}
    title={title} detail={role || undefined} icon={scheduleIcons.meetings}
    accent={dark && fontColor ? readableAccent(fontColor) : fontColor}
    onCalendar={() => addMeetingAssignmentToCalendar(new Date(date), [title, role].filter(Boolean).join(" · "), meeting.t("kingdomHallText"))} />;
}
