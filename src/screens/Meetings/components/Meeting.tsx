import AssignmentCard from "../../../commonComponents/AssignmentCard";
import { isAxiosError } from "axios";
import { Button, HelperText } from "react-native-paper";
import { fillMeetingProgram } from "../../../api/monthlyPlan";
import { useScheduleDate } from "../../../contexts/ScheduleDateContext";
import { localizedText } from "../../../i18n/text";
import { usePalette } from "../../../helpers/appearance";
import { appLanguage } from "../../../i18n/languages";
import { meetingTypeKey } from "../../../i18n/scheduleLabels";
import { scheduleIcons } from "../../../helpers/scheduleIcons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useScheduleCardStyles } from "../../../commonComponents/scheduleCardStyles";
import React, { useContext, useState } from "react";
import { View, StyleSheet, FlatList } from "react-native";
import Text from "../../../commonComponents/ThemedText";
import { ListItem } from "@rneui/themed";
import { groupBy } from "../../../helpers/arrays";
import MeetingAssignment from "./MeetingAssignment";
import { IMeeting, IMeetingAssignment } from "../../../contexts/interfaces";
import { Context as PreachersContext } from "../../../contexts/PreachersContext";
import { Context as AuthContext } from "../../../contexts/AuthContext";
import { Context as SettingsContext } from "../../../contexts/SettingsContext";
import { useNavigation } from "@react-navigation/native";
import { addMeetingAssignmentToCalendar } from "../helpers/calendar";
import IconDescriptionValue from "../../../commonComponents/IconDescriptionValue";
import IconLink from "../../../commonComponents/IconLink";
import IconContainer from "../../../commonComponents/IconContainer";
import useLocaLization from "../../../hooks/useLocalization";
import { meetingAssignmentTranslations } from "../Assignments/translations";
import { meetingsTranslations } from "../translations";
import { mainTranslations } from "../../../../localization";

interface MeetingProps {
    meeting: IMeeting,
    filter: string,
    shouldAutomaticallyExpand?: boolean;
}

const Meeting: React.FC<MeetingProps> = ({ meeting, filter, shouldAutomaticallyExpand = true }) => {
    const [expanded, setExpanded] = useState<boolean>(shouldAutomaticallyExpand && new Date(meeting.date).toLocaleDateString("pl-PL") === new Date().toLocaleDateString("pl-PL"))
    const assignmentsGroup = groupBy<IMeetingAssignment>(meeting?.assignments, 'type');
    const navigation = useNavigation();
    const scheduleCardStyles = useScheduleCardStyles();
    const palette = usePalette();
    const {state} = useContext(PreachersContext)
    const authContext = useContext(AuthContext)
    const settingsContext = useContext(SettingsContext);
    const meetingAssignmentsTranslate = useLocaLization(meetingAssignmentTranslations);
    const meetingTranslate = useLocaLization(meetingsTranslations);
    const typeKey = meetingTypeKey(meeting.type ?? "");
    const mainTranslate = useLocaLization(mainTranslations);
    const { refreshSchedule } = useScheduleDate();
    const [fillingProgram, setFillingProgram] = useState(false);
    const [filledMeetingId, setFilledMeetingId] = useState<string>();
    const [programError, setProgramError] = useState("");
    const canEdit = authContext.state.whoIsLoggedIn === "admin" || state.preacher?.roles?.includes("can_edit_meetings");

    async function importProgram() {
        if (fillingProgram) return;
        setFillingProgram(true);
        setProgramError("");
        try {
            await fillMeetingProgram(meeting._id);
            setFilledMeetingId(meeting._id);
            refreshSchedule();
        } catch (error) {
            const message = isAxiosError<{ message?: string }>(error) ? error.response?.data?.message : undefined;
            setProgramError(message || localizedText("Nie udało się uzupełnić zadań z JW.org.", "Could not import assignments from JW.org."));
        } finally {
            setFillingProgram(false);
        }
    }

    const dateToDisplay = new Date(meeting?.date).toLocaleString(appLanguage(), {
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        year: "numeric",
        hour12: settingsContext.state.format12h,
    });

    if (state.preacher && filter === mainTranslate.t("myAssignments")) {
        const preacherId = state.preacher._id;
        const roles = [
            [meeting.lead, "leadLabel", scheduleIcons.meetings],
            [meeting.beginPrayer, "beginPrayerLabel", "hands-pray"],
            [meeting.endPrayer, "endPrayerLabel", "hands-pray"],
        ] as const;
        return <>{roles.filter(([person]) => person?._id === preacherId).map(([, key, icon]) => {
            const title = meetingTranslate.t(key);
            return <AssignmentCard key={key} date={meeting.date} title={title} icon={icon}
                onCalendar={() => addMeetingAssignmentToCalendar(new Date(meeting.date), title, meetingTranslate.t("kingdomHallText"))} />;
        })}</>;
    }

    return (<View style={[scheduleCardStyles.card, scheduleCardStyles.listCard]}>
            <ListItem.Accordion
            containerStyle={[scheduleCardStyles.header, { borderLeftColor: settingsContext.state.mainColor }]}
            content={
                <>
                
                <MaterialCommunityIcons name={scheduleIcons.meetings} size={22} color={palette.dark ? palette.accent : settingsContext.state.mainColor} />
                <ListItem.Content>
                    <ListItem.Title style={[scheduleCardStyles.heading, { fontSize: 17 + settingsContext.state.fontIncrement }]}>{dateToDisplay} { new Date(meeting.date).toLocaleDateString("pl-PL") === new Date().toLocaleDateString("pl-PL") && mainTranslate.t("today") }</ListItem.Title>
                    {!!meeting.type && (
                        <ListItem.Subtitle style={[scheduleCardStyles.caption, { fontSize: 13 + settingsContext.state.fontIncrement }]}>
                            {typeKey ? meetingTranslate.t(typeKey) : meeting.type}
                        </ListItem.Subtitle>
                    )}
                </ListItem.Content>
                </>
            }
            isExpanded={expanded}
            onPress={() => {
                setExpanded(!expanded);
            }}
        >
        <View style={[scheduleCardStyles.body, scheduleCardStyles.separator]}>
                {canEdit && meeting.jwProgramPending?.kind && filledMeetingId !== meeting._id && (
                    <View>
                        <Button mode="outlined" icon="cloud-download-outline" loading={fillingProgram}
                            disabled={fillingProgram} onPress={importProgram}>
                            {localizedText("Uzupełnij zadania z JW.org", "Import assignments from JW.org")}
                        </Button>
                        {!!programError && <HelperText type="error" visible accessibilityRole="alert">{programError}</HelperText>}
                    </View>
                )}

            
                {meeting?.cleaningGroup && <IconDescriptionValue 
                            iconName="broom"
                            value={meeting?.cleaningGroup?.name}
                            description={meetingTranslate.t("cleaningLabel")}
                        />}
                        <IconDescriptionValue 
                            iconName="music"
                            description={meetingTranslate.t("songLabel")}
                            value={meeting.beginSong !== 0 ? meeting?.beginSong?.toString(): ""}
                        />
                        <IconDescriptionValue 
                            iconName="account-tie"
                            description={meetingTranslate.t("leadLabel")}
                            value={meeting?.lead?.name}
                        />
                        <IconDescriptionValue 
                            iconName="hands-pray"
                            description={meetingTranslate.t("prayerLabel")}
                            value={meeting?.beginPrayer?.name}
                        />
                        
                        {((state.preacher && state.preacher.roles?.includes("can_edit_meetings")) || authContext.state.whoIsLoggedIn === "admin") && (
                            <IconLink 
                                onPress={() => navigation.navigate("Meetings Assignment New", { meeting })}
                                iconName="plus"
                                description={meetingAssignmentsTranslate.t("addText")}
                            />
                        )}
                        
                        <FlatList 
                            keyExtractor={(assignmentType, index) => index.toString()}
                            data={Object.keys(assignmentsGroup)}
                            renderItem={({ item }) => <MeetingAssignment type={item} assignments={assignmentsGroup} midSong={meeting?.midSong} meeting={meeting} />}
                            scrollEnabled={false}
                        />
                        <IconDescriptionValue 
                            iconName="music"
                            description={meetingTranslate.t("endSongLabel")}
                            value={meeting.endSong !== 0 ? meeting?.endSong?.toString(): ""}
                        />
                        <IconDescriptionValue 
                            iconName="hands-pray"
                            description={meetingTranslate.t("endPrayerLabel")}
                            value={meeting?.endPrayer?.name || meeting?.otherEndPrayer}
                        />
                        
                        {((state.preacher && state.preacher.roles?.includes("can_edit_meetings")) || authContext.state.whoIsLoggedIn === "admin") && <IconContainer>
                            <IconLink 
                                onPress={() => navigation.navigate("Meetings Edit", { meeting })}
                                iconName="pencil"
                                description={meetingTranslate.t("editText")}
                            />
                            <IconLink 
                                onPress={() => navigation.navigate("Meetings Delete Confirm", { meeting })}
                                iconName="trash-can"
                                description={meetingTranslate.t("deleteText")}
                            />
                        </IconContainer>}
              
            
        </View>
      </ListItem.Accordion>

        </View>
       
    )
}

const styles = StyleSheet.create({
    title: {
        fontSize: 18,
        fontFamily: "PoppinsRegular",
        marginTop: 6,
    },
    text: {
        fontFamily: "InterRegular",
        fontSize: 16,
        textAlign: 'justify',
    },
    textBold: {
        fontFamily: "InterSemiBold",
        fontSize: 16,
        textAlign: 'justify',
    },
    linkContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 10
    },
    link: {
        fontSize: 17,
        color: '#1f8aad',
        paddingVertical: 10,
        textAlign: 'center'
    }
});

export default Meeting;