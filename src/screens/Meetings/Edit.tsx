import { preacherOption } from "../../helpers/preacherOption";
import { inScheduleMonth, scheduleMonthLabel } from "../../i18n/scheduleLabels";
import ScheduleForm, { ScheduleFormSection, ScheduleFormSwitch } from "../../commonComponents/ScheduleForm";
import React, { useContext, useEffect, useState } from "react";
import OutlinedFormSelect from "../../commonComponents/OutlinedFormSelect";
import ButtonC from "../../commonComponents/Button";
import { Context as MeetingContext } from "../../contexts/MeetingContext";
import { IMeeting, IMinistryGroup } from "../../contexts/interfaces";
import territories from "../../api/territories";
import OutlinedFormInput from "../../commonComponents/OutlinedFormInput";
import ChooseDate from "../../commonComponents/ChooseDate";
import { defaultDropdownStyles } from "../defaultStyles";
import useLocaLization from "../../hooks/useLocalization";
import { meetingsTranslations } from "./translations";
import { meetingAssignmentTranslations } from "./Assignments/translations";
import { Context as SettingsContext } from "../../contexts/SettingsContext";
import { Context as PreacherContext } from "../../contexts/PreachersContext";
import { storage } from "../../helpers/storage";

interface MeetingEditScreenProps {
    route: {
        params: {
            meeting: IMeeting
        }
    }
}

const MeetingEditScreen: React.FC<MeetingEditScreenProps> = ({ route }) => {
    const meetingTranslate = useLocaLization(meetingsTranslations);
    const meetingAssignmentsTranslate = useLocaLization(meetingAssignmentTranslations);
    const [date, setDate] = useState<Date>(new Date(route.params.meeting.date))
    const [dateOpen, setDateOpen] = useState<boolean>(false)
    const [beginPrayerValue, setBeginPrayerValue] = useState<string>('')
    const [beginPrayerOpen, setBeginPrayerOpen] = useState<boolean>(false);
    const [beginPrayerItems, setBeginPrayerItems] = useState([]);
    const [cleaningGroupValue, setCleaningGroupValue] = useState<string>('')
    const [cleaningGroupOpen, setCleaningGroupOpen] = useState<boolean>(false);
    const [cleaningGroupItems, setCleaningGroupItems] = useState([]);
    const [typeValue, setTypeValue] = useState<string>('')
    const [beginSong, setBeginSong] = useState<string>('')
    const [midSong, setMidSong] = useState<string>('')
    const [endSong, setEndSong] = useState<string>('')
    const [leadValue, setLeadValue] = useState("");
    const [leadOpen, setLeadOpen] = useState(false);
    const [leadItems, setLeadItems] = useState([]);
    const [endPrayerValue, setEndPrayerValue] = useState<string>('')
    const [endPrayerOpen, setEndPrayerOpen] = useState<boolean>(false);
    const [endPrayerItems, setEndPrayerItems] = useState([
        {label: meetingAssignmentsTranslate.t("otherCongPreacherChoose"), value: ''}
    ]);
    const [isOtherEndPrayer, setIsOtherEndPrayer] = useState<boolean>(false);
    const [otherEndPrayer, setOtherEndPrayer] = useState<string>('')
    const { state, editMeeting } = useContext(MeetingContext);
    const settingsContext = useContext(SettingsContext);
    const dropdownStyles = defaultDropdownStyles(settingsContext.state.fontIncrement, settingsContext.state.mainColor);
    const preachersContext = useContext(PreacherContext)

    const loadPreachers = async (date: Date) => {
        const allPreachers = preachersContext.state.allPreachers!;

            const meetingDate = new Date(date)
            const currentMonth = scheduleMonthLabel(meetingDate);
            const currentMonthMeetings = state.allMeetings?.filter((meeting) => inScheduleMonth(meeting.date, meetingDate));
            const selectPrayerItems = allPreachers.filter((preacher) => preacher.roles.includes("can_say_prayer")).map((preacher) => {
                let alreadyAssigned = currentMonthMeetings?.filter((meeting) => meeting.beginPrayer?.name === preacher.name || meeting.endPrayer?.name === preacher.name).length

                return preacherOption(preacher, meetingTranslate.t("prayerCounter", {name: "", currentMonth, alreadyAssigned})) as never
            })
            const selectLeadItems = allPreachers.filter((preacher) => preacher.roles.includes("can_lead_meetings")).map((preacher) => {
                let alreadyAssigned = currentMonthMeetings?.filter((meeting) => meeting.lead?.name === preacher.name).length

                return preacherOption(preacher, meetingTranslate.t("leadCounter", {name: "", currentMonth, alreadyAssigned})) as never
            })
            setLeadItems(selectLeadItems)
            setBeginPrayerItems(selectPrayerItems)
            setEndPrayerItems([{ label: meetingAssignmentsTranslate.t("otherCongPreacherChoose"), value: ''}, ...selectPrayerItems])

    }

    const loadMinistryGroups = async () => {
        const token = await storage.getItem('token', "session")
        const congregationID = await storage.getItem('congregationID')
        territories.get<IMinistryGroup[]>(`/congregations/${congregationID}/ministryGroups`, {
            headers: {
                'Authorization': `bearer ${token}`
            }
        })
        .then((response) => {
            const cleaningItems = response.data?.map((group: IMinistryGroup) => {
                return { label: group.name, value: group._id }
            })
            setCleaningGroupItems(cleaningItems!)
        })
        .catch((err) => console.log(err))
    }

    useEffect(() => {
        loadPreachers(date)
        loadMinistryGroups()
        setBeginPrayerValue(route.params.meeting.beginPrayer?._id || '')
        setTypeValue(date.getDay() === 0 || date.getDay() === 6 ? meetingTranslate.t("weekend") : meetingTranslate.t("midWeek"))
        setBeginSong(route.params.meeting.beginSong?.toString() || '')
        setMidSong(route.params.meeting.midSong?.toString() || '')
        setEndSong(route.params.meeting.endSong?.toString() || '')
        setLeadValue(route.params.meeting.lead?._id || '')
        setEndPrayerValue(route.params.meeting.endPrayer?._id || '')
        setCleaningGroupValue(route.params.meeting.cleaningGroup?._id || '')
        if(route.params.meeting.otherEndPrayer){
            setIsOtherEndPrayer(true);
            setOtherEndPrayer(route.params.meeting.otherEndPrayer)
        }
    }, [route.params.meeting, date])

    return (
        <ScheduleForm>
            <ScheduleFormSection title={meetingTranslate.t("formDetails")} icon="calendar-clock">
                <ChooseDate
                    label={meetingTranslate.t("dateLabel")}
                    date={date}
                    dateOpen={dateOpen}
                    setDate={setDate}
                    setDateOpen={setDateOpen}
                    mode="datetime"
                />

                <OutlinedFormSelect
                    value={cleaningGroupValue}
                    setValue={setCleaningGroupValue}
                    open={cleaningGroupOpen}
                    setOpen={setCleaningGroupOpen}
                    items={cleaningGroupItems}
                    modalTitleStyle={dropdownStyles.text}
                    style={dropdownStyles.container}
                    labelStyle={dropdownStyles.text}
                    placeholderStyle={dropdownStyles.placeholder}
                    listMode="MODAL"
                    modalTitle={meetingTranslate.t("cleaningGroupLabel")}
                    placeholder={meetingTranslate.t("cleaningGroupPlaceholder")}
                />
            </ScheduleFormSection>
            <ScheduleFormSection title={meetingTranslate.t("formPeople")} icon="account-group-outline">
                <OutlinedFormSelect
                    value={leadValue}
                    setValue={setLeadValue}
                    open={leadOpen}
                    setOpen={setLeadOpen}
                    items={leadItems}
                    modalTitleStyle={dropdownStyles.text}
                    style={dropdownStyles.container}
                    labelStyle={dropdownStyles.text}
                    placeholderStyle={dropdownStyles.placeholder}
                    listMode="MODAL"
                    modalTitle={meetingTranslate.t("leadLabel")}
                    placeholder={meetingTranslate.t("leadPlaceholder")}
                />
                <OutlinedFormSelect
                    value={beginPrayerValue}
                    setValue={setBeginPrayerValue}
                    open={beginPrayerOpen}
                    setOpen={setBeginPrayerOpen}
                    items={beginPrayerItems}
                    modalTitleStyle={dropdownStyles.text}
                    style={dropdownStyles.container}
                    labelStyle={dropdownStyles.text}
                    placeholderStyle={dropdownStyles.placeholder}
                    listMode="MODAL"
                    modalTitle={meetingTranslate.t("beginPrayerLabel")}
                    placeholder={meetingTranslate.t("beginPrayerPlaceholder")}
                />
                <OutlinedFormSelect
                    value={endPrayerValue}
                    setValue={setEndPrayerValue}
                    open={endPrayerOpen}
                    setOpen={setEndPrayerOpen}
                    items={endPrayerItems}
                    modalTitleStyle={dropdownStyles.text}
                    style={dropdownStyles.container}
                    labelStyle={dropdownStyles.text}
                    placeholderStyle={dropdownStyles.placeholder}
                    listMode="MODAL"
                    modalTitle={meetingTranslate.t("endPrayerLabel")}
                    placeholder={meetingTranslate.t("endPrayerPlaceholder")}
                />
                {typeValue === meetingTranslate.t("weekend") && <>
                    <ScheduleFormSwitch
                      label={meetingTranslate.t("isOtherEndPrayerSwitch")}
                        value={isOtherEndPrayer}
                        onValueChange={(value) => setIsOtherEndPrayer(value)}
                    />
                    {isOtherEndPrayer && <>
                        <OutlinedFormInput
                            icon="account-outline"
                            value={otherEndPrayer}
                            onChangeText={setOtherEndPrayer}
                            label={meetingTranslate.t("otherEndPrayerLabel")}
                            placeholder={meetingTranslate.t("otherEndPrayerPlaceholder")}
                        />

                    </>}
                </>}
            </ScheduleFormSection>
            <ScheduleFormSection title={meetingTranslate.t("formSongs")} icon="music-note">
                <OutlinedFormInput
                    icon="music-note"
                    value={beginSong}
                    onChangeText={setBeginSong}
                    label={meetingTranslate.t("beginSongLabel")}
                    placeholder={meetingTranslate.t("beginSongPlaceholder")}
                />
                <OutlinedFormInput
                    icon="music-note"
                    value={midSong}
                    onChangeText={setMidSong}
                    label={meetingTranslate.t("midSongLabel")}
                    placeholder={meetingTranslate.t("midSongPlaceholder")}
                />
                <OutlinedFormInput
                    icon="music-note"
                    value={endSong}
                    onChangeText={setEndSong}
                    label={meetingTranslate.t("endSongLabel")}
                    placeholder={meetingTranslate.t("endSongPlaceholder")}
                />
            </ScheduleFormSection>
            <ButtonC
                title={meetingTranslate.t("editText")}
                isLoading={state.isLoading}
                onPress={() => editMeeting(route.params.meeting._id, typeValue, cleaningGroupValue, leadValue, date, beginPrayerValue, beginSong, midSong, endSong, endPrayerValue, otherEndPrayer)}
            />
        </ScheduleForm>
    )
}

export default MeetingEditScreen;