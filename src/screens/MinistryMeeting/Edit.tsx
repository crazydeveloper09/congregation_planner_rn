import { preacherOption } from "../../helpers/preacherOption";
import { ministryPlaceLabel } from "../../i18n/scheduleLabels";
import { inScheduleMonth, scheduleMonthLabel } from "../../i18n/scheduleLabels";
import ScheduleForm, { ScheduleFormSection, ScheduleFormSwitch } from "../../commonComponents/ScheduleForm";
import React, { useContext, useEffect, useState } from "react";
import { StyleSheet } from "react-native";
import OutlinedFormSelect from "../../commonComponents/OutlinedFormSelect";
import { Context as PreachersContext } from "../../contexts/PreachersContext";
import { Context as MinistryMeetingContext } from "../../contexts/MinistryMeetingContext";
import ButtonC from "../../commonComponents/Button";
import { IMinistryMeeting } from "../../contexts/interfaces";
import { NavigationProp } from "@react-navigation/native";
import OutlinedFormInput from "../../commonComponents/OutlinedFormInput";
import ChooseDate from "../../commonComponents/ChooseDate";
import { defaultDropdownStyles } from "../defaultStyles";
import useLocaLization from "../../hooks/useLocalization";
import { ministryMeetingsTranslations } from "./translations";
import { Context as SettingsContext } from "../../contexts/SettingsContext";

interface MinistryMeetingEditScreenProps {
    navigation: NavigationProp<any>;
    route: {
        params: {
            meeting: IMinistryMeeting;
        }
    }
}

const MinistryMeetingEditScreen: React.FC<MinistryMeetingEditScreenProps> = ({ navigation, route }) => {
    const { state, editMinistryMeeting } = useContext(MinistryMeetingContext)
    const [date, setDate] = useState<Date>(new Date(route.params.meeting.date))
    const ministryMeetingTranslate = useLocaLization(ministryMeetingsTranslations)
    const [dateOpen, setDateOpen] = useState<boolean>(false)
    const [time, setTime] = useState<Date>(new Date())
    const [timeOpen, setTimeOpen] = useState<boolean>(false);
    const [place, setPlace] = useState<string>('')
    const [defaultPlaceValue, setDefaultPlaceValue] = useState<string>('')
    const [defaultPlaceOpen, setDefaultPlaceOpen] = useState<boolean>(false);
    const [defaultPlaceItems, setDefaultPlaceItems] = useState([
        { label: ministryMeetingTranslate.t("placeDefaultValue"), value: '' },
        { label: ministryMeetingTranslate.t("kingdomHall"), value: ministryMeetingTranslate.t("kingdomHall") },
        { label: 'Zoom', value: 'Zoom' },
        { label: ministryMeetingTranslate.t("groupsLabel"), value: ministryMeetingTranslate.t("groupsLabel") },
    ]);
    const [leadValue, setLeadValue] = useState("");
    const [leadOpen, setLeadOpen] = useState(false);
    const [leadItems, setLeadItems] = useState([]);
    const [isTopic, setIsTopic] = useState<boolean>(false);
    const [topic, setTopic] = useState<string>('')
    const settingsContext = useContext(SettingsContext);
    const dropdownStyles = defaultDropdownStyles(settingsContext.state.fontIncrement, settingsContext.state.mainColor)
    const preachersContext = useContext(PreachersContext)

    const loadPreachers = async (date: Date) => {
        const allPreachers = preachersContext.state.allPreachers!;
            const meetingDate = new Date(date)
            const currentMonth = scheduleMonthLabel(meetingDate);
            const currentMonthMeetings = state.ministryMeetings?.filter((meeting) => inScheduleMonth(meeting.date, meetingDate));
            const selectItems = allPreachers.filter((preacher) => preacher.roles.includes("can_lead_minimeetings")).map((preacher) => {
                let alreadyAssigned = currentMonthMeetings?.filter((meeting) => meeting.lead?.name === preacher.name).length

                return preacherOption(preacher, ministryMeetingTranslate.t("leadCounter", { name: "", currentMonth, alreadyAssigned })) as never
            })
            setLeadItems(selectItems)
    }

    useEffect(() => {
        loadPreachers(date)
        setLeadValue(route.params.meeting?.lead?._id!)
        setPlace(route.params.meeting.place)
        setDefaultPlaceValue(ministryPlaceLabel(route.params.meeting?.defaultPlace))
        if(route.params.meeting.topic) {
            setTopic(route.params.meeting.topic)
            setIsTopic(true)
        }

    }, [date])

    return (
        <ScheduleForm>
            <ScheduleFormSection title={ministryMeetingTranslate.t("formDetails")} icon="calendar-clock">
                <ChooseDate
                    label={ministryMeetingTranslate.t("dateLabel")}
                    date={date}
                    dateOpen={dateOpen}
                    setDate={setDate}
                    setDateOpen={setDateOpen}
                    mode="datetime"
                />
                    <OutlinedFormSelect
                        value={defaultPlaceValue}
                        setValue={setDefaultPlaceValue}
                        open={defaultPlaceOpen}
                        setOpen={setDefaultPlaceOpen}
                        items={defaultPlaceItems}
                        modalTitleStyle={dropdownStyles.text}
                        style={dropdownStyles.container}
                        labelStyle={dropdownStyles.text}
                        placeholderStyle={dropdownStyles.placeholder}
                        listMode="MODAL"
                        modalTitle={ministryMeetingTranslate.t("defaultPlaceLabel")}
                        placeholder={ministryMeetingTranslate.t("defaultPlacePlaceholder")}
                    />
                {defaultPlaceValue === '' && <OutlinedFormInput
                    icon="map-marker-outline"
                    value={place}
                    onChangeText={setPlace}
                    label={ministryMeetingTranslate.t("placeLabel")}
                    placeholder={ministryMeetingTranslate.t("placePlaceholder")}
                />}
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
                    modalTitle={ministryMeetingTranslate.t("leadLabel")}
                    placeholder={ministryMeetingTranslate.t("leadPlaceholder")}
                />
                <ScheduleFormSwitch
                  label={ministryMeetingTranslate.t("isTopicSwitchText")}
                    value={isTopic}
                    onValueChange={(value) => setIsTopic(value)}
                />
                {isTopic && <>
                    <OutlinedFormInput
                        icon="text-box-outline"
                        value={topic}
                        onChangeText={setTopic}
                        label={ministryMeetingTranslate.t("topicLabel")}
                        placeholder={ministryMeetingTranslate.t("topicPlaceholder")}
                    />

                </>}
            </ScheduleFormSection>
            <ButtonC
                title={ministryMeetingTranslate.t("editText")}
                isLoading={state.isLoading}
                onPress={() => editMinistryMeeting(route.params.meeting._id, place, leadValue, date, time, defaultPlaceValue, topic)}
            />
        </ScheduleForm>
    )
}

export default MinistryMeetingEditScreen;