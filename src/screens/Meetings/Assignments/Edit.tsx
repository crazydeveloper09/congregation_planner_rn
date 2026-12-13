import { preacherOption } from "../../../helpers/preacherOption";
import { assignmentTopicKey, inScheduleMonth, meetingTypeKey, scheduleMonthLabel } from "../../../i18n/scheduleLabels";
import ScheduleForm, { ScheduleFormSection, ScheduleFormSwitch } from "../../../commonComponents/ScheduleForm";
import React, { useContext, useEffect, useState } from "react";
import ButtonC from "../../../commonComponents/Button";
import OutlinedFormSelect from "../../../commonComponents/OutlinedFormSelect";
import { Context as MeetingContext } from "../../../contexts/MeetingContext";
import {
  IMeeting,
  IMeetingAssignment,
} from "../../../contexts/interfaces";
import Meeting from "../components/Meeting";
import AudioVideo from "../../AudioVideo/components/AudioVideo";
import Attendant from "../../AudioVideo/components/Attendant";
import OutlinedFormInput from "../../../commonComponents/OutlinedFormInput";
import Label from "../../../commonComponents/Label";
import {
  defaultDropdownStyles,
} from "../../defaultStyles";
import useLocaLization from "../../../hooks/useLocalization";
import { meetingAssignmentTranslations } from "./translations";
import { mainTranslations } from "../../../../localization";
import { attendantTranslations } from "../../AudioVideo/Attendants/translations";
import { Context as SettingsContext } from "../../../contexts/SettingsContext";
import { Context as PreacherContext } from "../../../contexts/PreachersContext";
import { chooseFontColorAndIcon } from "./helpers/types";
import { isWeb } from "../../../helpers/devices";

interface MeetingAssignmentEditScreenProps {
  route: {
    params: {
      meeting: IMeeting;
      assignment: IMeetingAssignment;
    };
  };
}

const MeetingAssignmentEditScreen: React.FC<
  MeetingAssignmentEditScreenProps
> = ({ route }) => {
  const meetingAssignmentsTranslate = useLocaLization(
    meetingAssignmentTranslations
  );
  const mainTranslate = useLocaLization(mainTranslations);
  const attendantTranslate = useLocaLization(attendantTranslations);
  const [participantValue, setParticipantValue] = useState("");
  const [participantOpen, setParticipantOpen] = useState(false);
  const [participantItems, setParticipantItems] = useState([
    {
      label: meetingAssignmentsTranslate.t("otherCongPreacherChoose"),
      value: "",
    },
  ]);
  const [typeValue, setTypeValue] = useState<string>("");
  const [typeOpen, setTypeOpen] = useState<boolean>(false);
  const [typeItems, setTypeItems] = useState(
    meetingTypeKey(route.params.meeting.type) === "weekend"
      ? [
          {
            label: meetingAssignmentsTranslate.t("bibleTalk"),
            value: "bibleTalk",
          },
          {
            label: meetingAssignmentsTranslate.t("watchtowerStudy"),
            value: "watchtowerStudy",
          },
        ]
      : [
          {
            label: meetingAssignmentsTranslate.t("treasuresFromGodsWord"),
            value: "treasuresFromGodsWord",
          },
          {
            label: meetingAssignmentsTranslate.t("applyYourselfToMinistry"),
            value: "applyYourselfToMinistry",
          },
          {
            label: meetingAssignmentsTranslate.t("livingAsChristians"),
            value: "livingAsChristians",
          },
        ]
  );
  const [defaultTopicValue, setDefaultTopicValue] = useState<string>("");
  const [defaultTopicOpen, setDefaultTopicOpen] = useState<boolean>(false);
  const [defaultTopicItems, setDefaultTopicItems] = useState([
    {
      label: meetingAssignmentsTranslate.t("chooseTopicByYourself"),
      value: "",
    },
    {
      label: meetingAssignmentsTranslate.t("spiritualGems"),
      value: meetingAssignmentsTranslate.t("spiritualGems"),
    },
    {
      label: meetingAssignmentsTranslate.t("bibleReading"),
      value: meetingAssignmentsTranslate.t("bibleReading"),
    },
    {
      label: meetingAssignmentsTranslate.t("startConversation"),
      value: meetingAssignmentsTranslate.t("startConversation"),
    },
    {
      label: meetingAssignmentsTranslate.t("followingUp"),
      value: meetingAssignmentsTranslate.t("followingUp"),
    },
    {
      label: meetingAssignmentsTranslate.t("makeDisciples"),
      value: meetingAssignmentsTranslate.t("makeDisciples"),
    },
    {
      label: meetingAssignmentsTranslate.t("explainBeliefs"),
      value: meetingAssignmentsTranslate.t("explainBeliefs"),
    },
    {
      label: meetingAssignmentsTranslate.t("talk"),
      value: meetingAssignmentsTranslate.t("talk"),
    },
    {
      label: meetingAssignmentsTranslate.t("congregationNeeds"),
      value: meetingAssignmentsTranslate.t("congregationNeeds"),
    },
    {
      label: meetingAssignmentsTranslate.t("orgAchievements"),
      value: meetingAssignmentsTranslate.t("orgAchievements"),
    },
    {
      label: meetingAssignmentsTranslate.t("congregationStudy"),
      value: meetingAssignmentsTranslate.t("congregationStudy"),
    },
  ]);
  const [isHelper, setIsHelper] = useState(false);
  const [helperValue, setHelperValue] = useState("");
  const [helperOpen, setHelperOpen] = useState(false);
  const [helperItems, setHelperItems] = useState([]);
  const [readerValue, setReaderValue] = useState<string>("");
  const [readerOpen, setReaderOpen] = useState<boolean>(false);
  const [readerItems, setReaderItems] = useState([]);
  const [topic, setTopic] = useState<string>("");
  const [isOtherParticipant, setIsOtherParticipant] = useState<boolean>(false);
  const [otherParticipant, setOtherParticipant] = useState<string>("");
  const { state, editAssignment } = useContext(MeetingContext);
  const settingsContext = useContext(SettingsContext);
  const dropdownStyles = defaultDropdownStyles(
    settingsContext.state.fontIncrement
  );
  const preachersContext = useContext(PreacherContext);

  const loadPreachers = async (type: string) => {
    const { role } = chooseFontColorAndIcon(type);
    const allPreachers = preachersContext.state.allPreachers;

    const meetingDate = new Date(route.params.meeting.date);
    const currentMonth = scheduleMonthLabel(meetingDate);
    const currentMonthMeetings = state.allMeetings?.filter(
      (meeting) => inScheduleMonth(meeting.date, meetingDate)
    );
    const selectParticipantItems = allPreachers!
      .filter(
        (preacher) =>
          preacher.roles.includes("can_have_assignment") &&
          preacher.roles.includes(role)
      )
      .map((preacher) => {
        let alreadyAssigned = 0;
        currentMonthMeetings?.forEach((meeting) => {
          alreadyAssigned += meeting.assignments?.filter(
            (assignment) => assignment.participant?.name === preacher.name
          ).length;
        });
        return preacherOption(preacher, meetingAssignmentsTranslate.t("assignmentsCounter", {
            name: "",
            currentMonth,
            alreadyAssigned,
          })) as never;
      });
    const readerItems = allPreachers!
      .filter((preacher) => preacher.roles.includes("can_be_reader"))
      .map((preacher) => {
        let alreadyRead = 0;
        currentMonthMeetings?.forEach((meeting) => {
          alreadyRead += meeting.assignments?.filter(
            (assignment) => assignment.reader?.name === preacher.name
          ).length;
        });
        return preacherOption(preacher, meetingAssignmentsTranslate.t("readingCounter", {
            name: "",
            currentMonth,
            alreadyRead,
          })) as never;
      });
    const helperItems = allPreachers!
      .filter((preacher) => preacher.roles.includes("can_do_exercise"))
      .map((preacher) => {
        return { label: preacher.name, value: preacher._id } as never;
      });
    setParticipantItems([
      {
        label: meetingAssignmentsTranslate.t("otherCongPreacherChoose"),
        value: "",
      },
      ...selectParticipantItems,
    ]);
    setReaderItems(readerItems);
    setHelperItems(helperItems);
  };

  useEffect(() => {
      loadPreachers(typeValue);
      setTypeValue(typeValue);
  }, [typeValue])

  useEffect(() => {
    setParticipantValue(route.params.assignment.participant?._id);
    setTypeValue(route.params.assignment.type);
    const defaultTopic = route.params.assignment?.defaultTopic || "";
    const topicKey = assignmentTopicKey(defaultTopic);
    setDefaultTopicValue(topicKey ? meetingAssignmentsTranslate.t(topicKey) : defaultTopic);
    setTopic(route.params.assignment.topic);
    if (route.params.assignment.reader) {
      setReaderValue(route.params.assignment.reader._id);
    }
    if (route.params.assignment.helper) {
      setIsHelper(true);
      setHelperValue(route.params.assignment.helper._id);
    }
    if (route.params.assignment.otherParticipant) {
      setIsOtherParticipant(true);
      setOtherParticipant(route.params.assignment.otherParticipant);
    }
  }, [route.params.assignment]);

  return (
    <ScheduleForm>
      <ScheduleFormSection title={meetingAssignmentsTranslate.t("seeOtherAssignmentsLabel")} icon="calendar-text-outline" collapsible>
        <Meeting
          meeting={route.params.meeting}
          filter={mainTranslate.t("all")}
          shouldAutomaticallyExpand={false}
        />
        <Label text="Audio-video" />
        <AudioVideo
          meeting={route.params.meeting}
          audioVideo={route.params.meeting.audioVideo}
          shouldAutomaticallyExpand={false}
        />
        <Label text={attendantTranslate.t("sectionText")} />
        <Attendant
          meeting={route.params.meeting}
          attendant={route.params.meeting.ordinal}
          shouldAutomaticallyExpand={false}
        />
      </ScheduleFormSection>
      <ScheduleFormSection title={meetingAssignmentsTranslate.t("formAssignment")} icon="clipboard-text-outline">
        <OutlinedFormSelect
          value={typeValue}
          setValue={setTypeValue}
          open={typeOpen}
          setOpen={setTypeOpen}
          items={typeItems}
          modalTitleStyle={dropdownStyles.text}
          style={dropdownStyles.container}
          labelStyle={dropdownStyles.text}
          placeholderStyle={dropdownStyles.placeholder}
          listMode="MODAL"
          modalTitle={meetingAssignmentsTranslate.t("typeLabel")}
          placeholder={meetingAssignmentsTranslate.t("typePlaceholder")}
        />

        {meetingTypeKey(route.params.meeting.type) === "midWeek" &&
          defaultTopicValue && (
            <>
              <OutlinedFormSelect
                value={defaultTopicValue}
                setValue={setDefaultTopicValue}
                open={defaultTopicOpen}
                setOpen={setDefaultTopicOpen}
                items={defaultTopicItems}
                modalTitleStyle={dropdownStyles.text}
                style={dropdownStyles.container}
                labelStyle={dropdownStyles.text}
                placeholderStyle={dropdownStyles.placeholder}
                listMode="MODAL"
                modalTitle={meetingAssignmentsTranslate.t("defaultTopicLabel")}
                placeholder={meetingAssignmentsTranslate.t(
                  "defaultTopicPlaceholder"
                )}
              />
            </>
          )}

        {defaultTopicValue === "" && (
          <OutlinedFormInput
            icon="text-box-outline"
            value={topic}
            onChangeText={setTopic}
            label={meetingAssignmentsTranslate.t("topicLabel")}
            placeholder={meetingAssignmentsTranslate.t("topicPlaceholder")}
          />
        )}
      </ScheduleFormSection>
      <ScheduleFormSection title={meetingAssignmentsTranslate.t("formPeople")} icon="account-group-outline">
        <OutlinedFormSelect
          value={participantValue}
          setValue={setParticipantValue}
          open={participantOpen}
          setOpen={setParticipantOpen}
          items={participantItems}
          modalTitleStyle={dropdownStyles.text}
          style={dropdownStyles.container}
          labelStyle={dropdownStyles.text}
          placeholderStyle={dropdownStyles.placeholder}
          listMode="MODAL"
          searchable
          modalTitle={meetingAssignmentsTranslate.t("participantLabel")}
          placeholder={meetingAssignmentsTranslate.t("participantPlaceholder")}
          modalContentContainerStyle={{
            maxHeight: '100%',
          }}
          scrollViewProps={{
            nestedScrollEnabled: true,
          }}
        />

        {(typeValue === "watchtowerStudy" ||
          defaultTopicValue ===
            meetingAssignmentsTranslate.t("congregationStudy")) && (
          <>
            <OutlinedFormSelect
              value={readerValue}
              setValue={setReaderValue}
              open={readerOpen}
              setOpen={setReaderOpen}
              items={readerItems}
              modalTitleStyle={dropdownStyles.text}
              style={dropdownStyles.container}
              labelStyle={dropdownStyles.text}
              placeholderStyle={dropdownStyles.placeholder}
              listMode="MODAL"
              modalTitle={meetingAssignmentsTranslate.t("readerLabel")}
              placeholder={meetingAssignmentsTranslate.t("readerPlaceholder")}
            />
          </>
        )}
        {typeValue === "applyYourselfToMinistry" && (
          <>
            <ScheduleFormSwitch
              label={meetingAssignmentsTranslate.t("isHelperSwitchLabel")}
              value={isHelper}
              onValueChange={(value) => {
                setIsHelper(value);
              }}
            />
            {isHelper && (
              <>
                <OutlinedFormSelect
                  value={helperValue}
                  setValue={setHelperValue}
                  open={helperOpen}
                  setOpen={setHelperOpen}
                  items={helperItems}
                  modalTitleStyle={dropdownStyles.text}
                  style={dropdownStyles.container}
                  labelStyle={dropdownStyles.text}
                  placeholderStyle={dropdownStyles.placeholder}
                  listMode="MODAL"
                  modalTitle={meetingAssignmentsTranslate.t("helperLabel")}
                  placeholder={meetingAssignmentsTranslate.t("helperPlaceholder")}
                  searchable={true}
                />
              </>
            )}
          </>
        )}
        {typeValue === "bibleTalk" && (
          <>
            <ScheduleFormSwitch
              label={meetingAssignmentsTranslate.t("isOtherParticipantSwitchLabel")}
              value={isOtherParticipant}
              onValueChange={(value) => {
                setIsOtherParticipant(value);
                value === true && setOtherParticipant("");
              }}
            />
            {isOtherParticipant && (
              <>
                <OutlinedFormInput
                  icon="account-outline"
                  value={otherParticipant}
                  onChangeText={setOtherParticipant}
                  label={meetingAssignmentsTranslate.t("otherParticipantLabel")}
                  placeholder={meetingAssignmentsTranslate.t(
                    "otherParticipantPlaceholder"
                  )}
                />
              </>
            )}
          </>
        )}
      </ScheduleFormSection>
      <ButtonC
        title={meetingAssignmentsTranslate.t("editText")}
        isLoading={state.isLoading}
        onPress={() =>
          editAssignment(
            route.params.meeting?._id,
            route.params.assignment?._id,
            topic,
            typeValue,
            participantValue,
            readerValue,
            otherParticipant,
            defaultTopicValue,
            helperValue
          )
        }
      />
    </ScheduleForm>
  );
};

export default MeetingAssignmentEditScreen;
