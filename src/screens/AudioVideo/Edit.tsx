import { preacherOption } from "../../helpers/preacherOption";
import { inScheduleMonth, scheduleMonthLabel } from "../../i18n/scheduleLabels";
import ScheduleForm, { ScheduleFormSection, ScheduleFormSwitch } from "../../commonComponents/ScheduleForm";
import React, { useContext, useEffect, useState } from "react";
import { Context as AudioVideoContext } from "../../contexts/AudioVideoContext";
import { Context as MeetingContext } from "../../contexts/MeetingContext";
import { IAudioVideo, IMeeting } from "../../contexts/interfaces";
import ButtonC from "../../commonComponents/Button";
import OutlinedFormSelect from "../../commonComponents/OutlinedFormSelect";
import Meeting from "../Meetings/components/Meeting";
import Label from "../../commonComponents/Label";
import Attendant from "./components/Attendant";
import { defaultDropdownStyles } from "../defaultStyles";
import useLocaLization from "../../hooks/useLocalization";
import { audioVideoTranslations } from "./translations";
import { mainTranslations } from "../../../localization";
import { meetingAssignmentTranslations } from "../Meetings/Assignments/translations";
import { attendantTranslations } from "./Attendants/translations";
import { Context as SettingsContext } from "../../contexts/SettingsContext";
import { Context as PreacherContext } from "../../contexts/PreachersContext";

interface AudioVideoEditScreenProps {
    route: {
        params: {
            meeting: IMeeting,
            audioVideo: IAudioVideo
        }
    }
}

const AudioVideoEditScreen: React.FC<AudioVideoEditScreenProps> = ({ route }) => {
    const [videoOperatorValue, setVideoOperatorValue] = useState("");
    const [videoOperatorOpen, setVideoOperatorOpen] = useState(false);
    const [videoOperatorItems, setVideoOperatorItems] = useState([]);
    const [isAudioOperator, setIsAudioOperator] = useState<boolean>(false);
    const [audioOperatorValue, setAudioOperatorValue] = useState<string>('')
    const [audioOperatorOpen, setAudioOperatorOpen] = useState<boolean>(false);
    const [audioOperatorItems, setAudioOperatorItems] = useState([]);
    const [microphone1Value, setMicrophone1Value] = useState<string>('')
    const [microphone1Open, setMicrophone1Open] = useState<boolean>(false);
    const [microphone1Items, setMicrophone1Items] = useState([]);
    const [isMicrophone2, setIsMicrophone2] = useState(false)
    const [microphone2Value, setMicrophone2Value] = useState<string>('')
    const [microphone2Open, setMicrophone2Open] = useState<boolean>(false);
    const [microphone2Items, setMicrophone2Items] = useState([]);
    const audioVideoTranslate = useLocaLization(audioVideoTranslations);
    const mainTranslate = useLocaLization(mainTranslations);
    const meetingAssignmentsTranslate = useLocaLization(meetingAssignmentTranslations);
    const attendantTranslate = useLocaLization(attendantTranslations)
    const { state, editAudioVideo } = useContext(AudioVideoContext);
    const meetingContext = useContext(MeetingContext);
    const settingsContext = useContext(SettingsContext);
    const dropdownStyles = defaultDropdownStyles(settingsContext.state.fontIncrement, settingsContext.state.mainColor)
    const preachersContext = useContext(PreacherContext)

    const loadPreachers = async () => {
        const allPreachers = preachersContext.state.allPreachers!;
            const meetingDate = new Date(route.params.meeting.date)
            const currentMonth = scheduleMonthLabel(meetingDate);
            const currentMonthMeetings = meetingContext.state.allMeetings?.filter((meeting) => inScheduleMonth(meeting.date, meetingDate));
            const selectVideoItems = allPreachers.filter((preacher) => preacher.roles.includes("can_be_video")).map((preacher) => {
                let alreadyAssigned = currentMonthMeetings?.filter((meeting) => meeting.audioVideo?.videoOperator?.name === preacher.name).length

                return preacherOption(preacher, audioVideoTranslate.t("videoOperatorCounter", {name: "", currentMonth, alreadyAssigned})) as never
            })
            const selectAudioItems = allPreachers.filter((preacher) => preacher.roles.includes("can_be_audio")).map((preacher) => {
                let alreadyAssigned = currentMonthMeetings?.filter((meeting) => meeting.audioVideo?.audioOperator?.name === preacher.name).length

                return preacherOption(preacher, audioVideoTranslate.t("audioOperatorCounter", {name: "", currentMonth, alreadyAssigned})) as never
            })
            const selectMicItems = allPreachers.filter((preacher) => preacher.roles.includes("can_take_mic")).map((preacher) => {
                let alreadyAssigned = currentMonthMeetings?.filter((meeting) => meeting.audioVideo?.microphone1Operator?.name === preacher.name || meeting.audioVideo?.microphone2Operator?.name === preacher.name).length

                return preacherOption(preacher, audioVideoTranslate.t("micsCounter", {name: "", currentMonth, alreadyAssigned})) as never
            })
            setVideoOperatorItems(selectVideoItems)
            setMicrophone1Items(selectMicItems)
            setAudioOperatorItems(selectAudioItems)
            setMicrophone2Items(selectMicItems)
    }

    useEffect(() => {
        loadPreachers()
        setVideoOperatorValue(route.params.audioVideo.videoOperator?._id! || "")
        setMicrophone1Value(route.params.audioVideo.microphone1Operator?._id! || "")
        if(route.params.audioVideo.audioOperator){
            setIsAudioOperator(true);
            setAudioOperatorValue(route.params.audioVideo.audioOperator._id)
        }
        if(route.params.audioVideo.microphone2Operator){
            setIsMicrophone2(true);
            setMicrophone2Value(route.params.audioVideo.microphone2Operator._id)
        }
    }, [])

    return (
        <ScheduleForm>
            <ScheduleFormSection title={meetingAssignmentsTranslate.t("seeOtherAssignmentsLabel")} icon="calendar-text-outline" collapsible>
                <Meeting meeting={route.params.meeting} filter={mainTranslate.t("all")} shouldAutomaticallyExpand={false} />

                <Label text={attendantTranslate.t("sectionText")} />
                <Attendant meeting={route.params.meeting} attendant={route.params.meeting.ordinal} shouldAutomaticallyExpand={false} />
            </ScheduleFormSection>
            <ScheduleFormSection title={audioVideoTranslate.t("formOperators")} icon="video-outline">
                <OutlinedFormSelect
                    value={videoOperatorValue}
                    setValue={setVideoOperatorValue}
                    open={videoOperatorOpen}
                    setOpen={setVideoOperatorOpen}
                    items={videoOperatorItems}
                    modalTitleStyle={dropdownStyles.text}
                    style={dropdownStyles.container}
                    labelStyle={dropdownStyles.text}
                    placeholderStyle={dropdownStyles.placeholder}
                    listMode="MODAL"
                    modalTitle={audioVideoTranslate.t("videoOperatorLabel")}
                    placeholder={audioVideoTranslate.t("videoOperatorPlaceholder")}
                />
                <ScheduleFormSwitch
                    label={audioVideoTranslate.t("isAudioOperatorSwitchText")}
                    value={isAudioOperator}
                    onValueChange={setIsAudioOperator}
                />

                { isAudioOperator && <>
                    <OutlinedFormSelect
                        value={audioOperatorValue}
                        setValue={setAudioOperatorValue}
                        open={audioOperatorOpen}
                        setOpen={setAudioOperatorOpen}
                        items={audioOperatorItems}
                        modalTitleStyle={dropdownStyles.text}
                        style={dropdownStyles.container}
                        labelStyle={dropdownStyles.text}
                        placeholderStyle={dropdownStyles.placeholder}
                        listMode="MODAL"
                        modalTitle={audioVideoTranslate.t("audioOperatorLabel")}
                        placeholder={audioVideoTranslate.t("audioOperatorPlaceholder")}
                    />
                </>}
            </ScheduleFormSection>
            <ScheduleFormSection title={audioVideoTranslate.t("formMicrophones")} icon="microphone-outline">
                <OutlinedFormSelect
                    value={microphone1Value}
                    setValue={setMicrophone1Value}
                    open={microphone1Open}
                    setOpen={setMicrophone1Open}
                    items={microphone1Items}
                    modalTitleStyle={dropdownStyles.text}
                    style={dropdownStyles.container}
                    labelStyle={dropdownStyles.text}
                    placeholderStyle={dropdownStyles.placeholder}
                    listMode="MODAL"
                    modalTitle={audioVideoTranslate.t("mic1Label")}
                    placeholder={audioVideoTranslate.t("mic1Placeholder")}
                />

                <ScheduleFormSwitch
                    label={audioVideoTranslate.t("isMic2SwitchText")}
                    value={isMicrophone2}
                    onValueChange={setIsMicrophone2}
                />
                {isMicrophone2 && <>
                    <OutlinedFormSelect
                        value={microphone2Value}
                        setValue={setMicrophone2Value}
                        open={microphone2Open}
                        setOpen={setMicrophone2Open}
                        items={microphone2Items}
                        modalTitleStyle={dropdownStyles.text}
                        style={dropdownStyles.container}
                        labelStyle={dropdownStyles.text}
                        placeholderStyle={dropdownStyles.placeholder}
                        listMode="MODAL"
                        modalTitle={audioVideoTranslate.t("mic2Label")}
                        placeholder={audioVideoTranslate.t("mic2Placeholder")}
                    />

                </>}
            </ScheduleFormSection>
            <ButtonC
                title={audioVideoTranslate.t("editHeaderText")}
                isLoading={state.isLoading}
                onPress={() => editAudioVideo(route.params.meeting._id, route.params.audioVideo._id, audioOperatorValue, videoOperatorValue, microphone1Value, microphone2Value)}
            />
        </ScheduleForm>
    )
}

export default AudioVideoEditScreen;