import { inScheduleMonth, scheduleMonthLabel } from "../../../i18n/scheduleLabels";
import ScheduleForm, { ScheduleFormSection, ScheduleFormSwitch } from "../../../commonComponents/ScheduleForm";
import React, { useContext, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Context as AttendantContext } from "../../../contexts/AttendantsContext";
import { Context as MeetingContext } from "../../../contexts/MeetingContext";
import { IMeeting } from "../../../contexts/interfaces";
import ButtonC from "../../../commonComponents/Button";
import OutlinedFormSelect from "../../../commonComponents/OutlinedFormSelect";
import Meeting from "../../Meetings/components/Meeting";
import Label from "../../../commonComponents/Label";
import AudioVideo from "../components/AudioVideo";
import { defaultDropdownStyles } from "../../defaultStyles";
import useLocaLization from "../../../hooks/useLocalization";
import { mainTranslations } from "../../../../localization";
import { meetingAssignmentTranslations } from "../../Meetings/Assignments/translations";
import { attendantTranslations } from "./translations";
import { Context as SettingsContext } from "../../../contexts/SettingsContext";
import { Context as PreacherContext } from "../../../contexts/PreachersContext";

interface AttendantNewScreenProps {
    route: {
        params: {
            meeting: IMeeting,
        }
    }
}

const AttendantNewScreen: React.FC<AttendantNewScreenProps> = ({ route }) => {
    const [hallway1Value, setHallway1Value] = useState("");
    const [hallway1Open, setHallway1Open] = useState(false);
    const [hallway1Items, setHallway1Items] = useState([]);
    const [isHallway2, setIsHallway2] = useState<boolean>(false);
    const [hallway2Value, setHallway2Value] = useState<string>('')
    const [hallway2Open, setHallway2Open] = useState<boolean>(false);
    const [hallway2Items, setHallway2Items] = useState([]);
    const [auditoriumValue, setAuditoriumValue] = useState<string>('')
    const [auditoriumOpen, setAuditoriumOpen] = useState<boolean>(false);
    const [auditoriumItems, setAuditoriumItems] = useState([]);
    const [isParking, setIsParking] = useState(false)
    const [parkingValue, setParkingValue] = useState<string>('')
    const [parkingOpen, setParkingOpen] = useState<boolean>(false);
    const [parkingItems, setParkingItems] = useState([]);
    const [isZoom, setIsZoom] = useState(false)
    const [zoomValue, setZoomValue] = useState<string>('')
    const [zoomOpen, setZoomOpen] = useState<boolean>(false);
    const [zoomItems, setZoomItems] = useState([]);
    const mainTranslate = useLocaLization(mainTranslations);
    const meetingAssignmentsTranslate = useLocaLization(meetingAssignmentTranslations);
    const attendantTranslate = useLocaLization(attendantTranslations)
    const { state, addAttendant } = useContext(AttendantContext);
    const meetingContext = useContext(MeetingContext)
    const settingsContext = useContext(SettingsContext);
    const dropdownStyles = defaultDropdownStyles(settingsContext.state.fontIncrement, settingsContext.state.mainColor)
    const preachersContext = useContext(PreacherContext)

    const loadPreachers = async () => {
        const allPreachers = preachersContext.state.allPreachers!;

            const meetingDate = new Date(route.params.meeting.date)
            const currentMonth = scheduleMonthLabel(meetingDate);
            const currentMonthMeetings = meetingContext.state.allMeetings?.filter((meeting) => inScheduleMonth(meeting.date, meetingDate));
            const selectItems = allPreachers.filter((preacher) => preacher.roles.includes("can_be_ordinal")).map((preacher) => {
                let alreadyAssigned = currentMonthMeetings?.filter((meeting) => meeting.ordinal?.hallway1?.name === preacher.name || meeting.ordinal?.hallway2?.name === preacher.name || meeting.ordinal?.auditorium?.name === preacher.name || meeting.ordinal?.parking?.name === preacher.name).length

                return { label: attendantTranslate.t("counter", { name: preacher.name, currentMonth, alreadyAssigned }), value: preacher._id } as never
            })
            setHallway1Items(selectItems)
            setAuditoriumItems(selectItems)
            setHallway2Items(selectItems)
            setParkingItems(selectItems)
            setZoomItems(selectItems);
    }

    useEffect(() => {
        loadPreachers()
    }, [])

    return (
        <ScheduleForm>
            <ScheduleFormSection title={meetingAssignmentsTranslate.t("seeOtherAssignmentsLabel")} icon="calendar-text-outline" collapsible>
                <Meeting meeting={route.params.meeting} filter={mainTranslate.t("all")} shouldAutomaticallyExpand={false} />

                <Label text="Audio-video" />
                <AudioVideo meeting={route.params.meeting} audioVideo={route.params.meeting.audioVideo} shouldAutomaticallyExpand={false} />

            </ScheduleFormSection>
            <ScheduleFormSection title={attendantTranslate.t("sectionText")} icon="account-group-outline">
                <OutlinedFormSelect
                    value={hallway1Value}
                    setValue={setHallway1Value}
                    open={hallway1Open}
                    setOpen={setHallway1Open}
                    items={hallway1Items}
                    modalTitleStyle={dropdownStyles.text}
                    style={dropdownStyles.container}
                    labelStyle={dropdownStyles.text}
                    placeholderStyle={dropdownStyles.placeholder}
                    listMode="MODAL"
                    modalTitle={attendantTranslate.t("hallwayLabel")}
                    placeholder={attendantTranslate.t("hallwayPlaceholder")}
                />
                <ScheduleFormSwitch
                    label={attendantTranslate.t("isHallway2SwitchText")}
                    value={isHallway2}
                    onValueChange={setIsHallway2}
                />

                { isHallway2 && <>
                    <OutlinedFormSelect
                        value={hallway2Value}
                        setValue={setHallway2Value}
                        open={hallway2Open}
                        setOpen={setHallway2Open}
                        items={hallway2Items}
                        modalTitleStyle={dropdownStyles.text}
                        style={dropdownStyles.container}
                        labelStyle={dropdownStyles.text}
                        placeholderStyle={dropdownStyles.placeholder}
                        listMode="MODAL"
                        modalTitle={attendantTranslate.t("hallway2Label")}
                        placeholder={attendantTranslate.t("hallway2Placeholder")}
                    />
                </>}
                <OutlinedFormSelect
                    value={auditoriumValue}
                    setValue={setAuditoriumValue}
                    open={auditoriumOpen}
                    setOpen={setAuditoriumOpen}
                    items={auditoriumItems}
                    modalTitleStyle={dropdownStyles.text}
                    style={dropdownStyles.container}
                    labelStyle={dropdownStyles.text}
                    placeholderStyle={dropdownStyles.placeholder}
                    listMode="MODAL"
                    modalTitle={attendantTranslate.t("auditoriumLabel")}
                    placeholder={attendantTranslate.t("auditoriumPlaceholder")}
                />
            </ScheduleFormSection>
            <ScheduleFormSection title={attendantTranslate.t("formAdditionalPosts")} icon="account-plus-outline">
                <ScheduleFormSwitch
                    label={attendantTranslate.t("isParkingSwitchText")}
                    value={isParking}
                    onValueChange={setIsParking}
                />
                {isParking && <>
                    <OutlinedFormSelect
                        value={parkingValue}
                        setValue={setParkingValue}
                        open={parkingOpen}
                        setOpen={setParkingOpen}
                        items={parkingItems}
                        modalTitleStyle={dropdownStyles.text}
                        style={dropdownStyles.container}
                        labelStyle={dropdownStyles.text}
                        placeholderStyle={dropdownStyles.placeholder}
                        listMode="MODAL"
                        modalTitle={attendantTranslate.t("parkingLabel")}
                        placeholder={attendantTranslate.t("parkingPlaceholder")}
                    />

                </>}

                <ScheduleFormSwitch
                    label={attendantTranslate.t("isZoomSwitchText")}
                    value={isZoom}
                    onValueChange={setIsZoom}
                />
                {isZoom && <>
                    <OutlinedFormSelect
                        value={zoomValue}
                        setValue={setZoomValue}
                        open={zoomOpen}
                        setOpen={setZoomOpen}
                        items={zoomItems}
                        modalTitleStyle={dropdownStyles.text}
                        style={dropdownStyles.container}
                        labelStyle={dropdownStyles.text}
                        placeholderStyle={dropdownStyles.placeholder}
                        listMode="MODAL"
                        modalTitle={attendantTranslate.t("zoomLabel")}
                        placeholder={attendantTranslate.t("zoomPlaceholder")}
                    />

                </>}
            </ScheduleFormSection>
            <ButtonC
                title={attendantTranslate.t("addHeaderText")}
                isLoading={state.isLoading}
                onPress={() => addAttendant(route.params.meeting._id, hallway1Value, hallway2Value, auditoriumValue, parkingValue, zoomValue, route.params.meeting.date)}
            />
        </ScheduleForm>
    )
}

export default AttendantNewScreen;