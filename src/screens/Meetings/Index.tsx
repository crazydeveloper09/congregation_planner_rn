import { useRefreshIndicator } from "../../hooks/useRefreshIndicator";
import { usePalette } from "../../helpers/appearance";
import { localizedText } from "../../i18n/text";
import { inScheduleMonth, meetingTypeKey, scheduleMonthLabel } from "../../i18n/scheduleLabels";
import { usePlannerDockInset } from "../../navigators/PlannerTabs";
import MonthActions from "../Planner/MonthActions";
import WeekPicker from "../../commonComponents/WeekPicker";
import { inScheduleWeek, useScheduleDate } from "../../contexts/ScheduleDateContext";
import React, { useContext, useEffect, useState } from "react";
import { View, StyleSheet, FlatList, RefreshControl, TouchableOpacity, Alert } from "react-native";
import Text from "../../commonComponents/ThemedText";
import { ScrollView } from "react-native-gesture-handler";
import Meeting from "./components/Meeting";
import NotFound from "../../commonComponents/NotFound";
import { Context as MeetingContext } from "../../contexts/MeetingContext";
import { Context as PreachersContext } from "../../contexts/PreachersContext";
import { Context as AuthContext } from "../../contexts/AuthContext";
import Loading from "../../commonComponents/Loading";
import { NavigationProp } from "@react-navigation/native";
import { IMeeting } from "../../contexts/interfaces";
import HeaderRight from "../../commonComponents/HeaderRight";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import PreacherAssignment from "./components/PreacherAssignment";
import TopMenu from "../../commonComponents/TopMenu";
import IconLink from "../../commonComponents/IconLink";
import useLocaLization from "../../hooks/useLocalization";
import { meetingsTranslations } from "./translations";
import { mainTranslations } from "../../../localization";
import { Context as SettingsContext } from "../../contexts/SettingsContext";
import CleaningAssignment from "./components/CleaningAssignment";
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import { Platform } from 'react-native';
import { buildMeetingsPDF } from "./helpers/pdf";
import * as FileSystem from 'expo-file-system/legacy';
import { useResponsive } from "../../hooks/useResponsive";

interface MeetingsIndexScreenProps {
  navigation: NavigationProp<any>;
}

const MeetingsIndexScreen: React.FC<MeetingsIndexScreenProps> = ({
  navigation,
}) => {
  const { isDesktop } = useResponsive()
  const meetingTranslate = useLocaLization(meetingsTranslations);
  const mainTranslate = useLocaLization(mainTranslations);
  const filters = [mainTranslate.t("all"), mainTranslate.t("myAssignments")]
  const [currentFilter, setCurrentFilter] = useState<string>(mainTranslate.t("all"))
  const { date, scheduleRevision } = useScheduleDate();
  const currentMonth = scheduleMonthLabel(date);
  const palette = usePalette();
  const { state, loadMeetings, loadPreacherMeetingAssignments } = useContext(MeetingContext);
  const preachersContext = useContext(PreachersContext)
  const authContext = useContext(AuthContext)
  const settingsContext = useContext(SettingsContext);
  const dockInset = usePlannerDockInset();
  const isAdmin = authContext.state.whoIsLoggedIn === "admin";
  const canEdit = isAdmin || !!preachersContext.state.preacher?.roles?.includes("can_edit_meetings");
    const { refreshing, onRefresh } = useRefreshIndicator(async () => {
      await (currentFilter === mainTranslate.t("all") ? loadMeetings() : loadPreacherMeetingAssignments());
    });

  const generateMeetingsPDF = async (meetings: IMeeting[], type: string, month: string) => {
    try {

      const html = buildMeetingsPDF(meetings, type, month);
if (Platform.OS === 'web') {
      let html2pdf: any;
          html2pdf = require("html2pdf.js");
            // Create a temporary container for the HTML
            const element = document.createElement('div');
            element.innerHTML = html;
            document.body.appendChild(element);

            // Use html2pdf to generate and save the PDF
            await html2pdf()
              .set({
                margin: 0.5,
                filename: `${type}_${month}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2 },
                jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
              })
              .from(element)
              .save();

            // Clean up the temporary element
            document.body.removeChild(element);
          } else {
            // Native platforms (iOS/Android) - your original code
            const { uri } = await Print.printToFileAsync({ html });

            const newPath = FileSystem.documentDirectory + `${type}_${month}.pdf`;
            await FileSystem.copyAsync({
              from: uri,
              to: newPath,
            });

            if (await Sharing.isAvailableAsync()) {
              await Sharing.shareAsync(newPath);
            }
          }
    } catch (error) {
      Alert.alert("Error", mainTranslate.t("generatePDFError"));
    }
  }

  useEffect(() => {
    currentFilter === mainTranslate.t("all") ? loadMeetings() : loadPreacherMeetingAssignments();
    preachersContext.loadAllPreachers()
    if (canEdit) {
      navigation.setOptions({
        headerRight: () => <HeaderRight>
          <TouchableOpacity onPress={onRefresh}>
                    <MaterialCommunityIcons name="refresh" size={30} color="white" />
                </TouchableOpacity>
            </HeaderRight>
      })
    }
  
    const unsubscribe = navigation.addListener("focus", () => {
      currentFilter === mainTranslate.t("all") ? loadMeetings() : loadPreacherMeetingAssignments();
    });

    return unsubscribe;
  }, [currentFilter, scheduleRevision, authContext.state.whoIsLoggedIn, preachersContext.state.preacher]);

  const meetings = state.allMeetings ?? [];
  const weekMeetings = meetings.filter(meeting => inScheduleWeek(meeting.date, date))
    .sort((left, right) => new Date(left.date).getTime() - new Date(right.date).getTime());
  const monthMeetings = meetings.filter(meeting => inScheduleMonth(meeting.date, date));
  const monthTypes = Array.from(new Set(monthMeetings.map(meeting => meetingTypeKey(meeting.type ?? "") ?? meeting.type)));
  const myMeetings = state.meetings?.filter(meeting => inScheduleWeek(meeting.date, date)) ?? [];
  const myAssignments = state.assignments?.filter(assignment => inScheduleWeek(assignment.meeting?.date, date)) ?? [];
  const cleaning = (state.allMeetings ?? []).filter(meeting => inScheduleWeek(meeting.date, date) &&
    meeting.cleaningGroup?.preachers?.some(member => (typeof member === "string" ? member : member._id) === preachersContext.state.preacher?._id));

  return (
    <View style={{ flex: 1 }}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: dockInset + (canEdit ? 76 : 0) }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <WeekPicker />
          {state.isLoading && !refreshing ? <Loading /> : <>
      {preachersContext.state.preacher &&
        authContext.state.whoIsLoggedIn === "preacher" && (
          <TopMenu
            state={currentFilter}
            data={filters}
            updateState={setCurrentFilter}
          />
        )}
      {currentFilter === mainTranslate.t("all") ? (
        <View style={[styles.container, isDesktop && { width: '50%', marginHorizontal: 'auto'}]}>
          {weekMeetings.length === 0 ? <NotFound title={meetingTranslate.t("noEntryText")} /> : (
            <FlatList keyExtractor={meeting => meeting._id} data={weekMeetings}
              renderItem={({ item }) => <Meeting meeting={item} filter={currentFilter} />} scrollEnabled={false} />
          )}
          {isAdmin && monthTypes.map(type => (
            <IconLink key={type} iconName="download" description={localizedText("Pobierz %{name} – %{month}", "Download %{name} – %{month}", { name: meetingTranslate.t(type, { defaultValue: type }), month: currentMonth })}
              onPress={() => generateMeetingsPDF(monthMeetings.filter(meeting => (meetingTypeKey(meeting.type ?? "") ?? meeting.type) === type), meetingTranslate.t(type, { defaultValue: type }), currentMonth)} />
          ))}
        </View>
      ) : (
        <View style={[styles.container, isDesktop && { width: '50%', marginHorizontal: 'auto'}]}>
          {(preachersContext.state.preacher?.roles?.includes(
            "can_lead_meetings"
          ) ||
            preachersContext.state.preacher?.roles?.includes(
              "can_say_prayer"
            )) && (
            <>
              <Text
                style={[
                  styles.meeting,
                  {
                    color: palette.dark ? palette.accent : settingsContext.state.mainColor,
                    fontSize: 19 + settingsContext.state.fontIncrement,
                  },
                ]}
              >
                {meetingTranslate.t("leadOrPrayer")}
              </Text>
              {myMeetings.length === 0 ? (
                <NotFound title={meetingTranslate.t("noAssigmentsText")} />
              ) : (
                <FlatList
                  keyExtractor={(meeting) => meeting?._id}
                  data={myMeetings}
                  renderItem={({ item }) => (
                    <Meeting meeting={item} filter={currentFilter} />
                  )}
                  scrollEnabled={false}
                />
              )}
            </>
          )}

          {preachersContext.state.preacher?.roles?.includes(
            "can_have_assignment"
          ) && (
            <>
              <Text
                style={[
                  styles.meeting,
                  {
                    color: palette.dark ? palette.accent : settingsContext.state.mainColor,
                    fontSize: 19 + settingsContext.state.fontIncrement,
                  },
                ]}
              >
                {meetingTranslate.t("taskOrReading")}
              </Text>
              {myAssignments.length === 0 ? (
                <NotFound title={meetingTranslate.t("noAssigmentsText")} />
              ) : (
                <FlatList
                  keyExtractor={(assignment) => assignment?._id}
                  data={myAssignments}
                  renderItem={({ item }) => (
                    <PreacherAssignment
                      type={item.type}
                      assignment={item}
                      preacher={preachersContext.state.preacher!}
                    />
                  )}
                  scrollEnabled={false}
                />
              )}
            </>
          )}
          <Text
            style={[
              styles.meeting,
              {
                color: palette.dark ? palette.accent : settingsContext.state.mainColor,
                fontSize: 19 + settingsContext.state.fontIncrement,
              },
            ]}
          >
            {meetingTranslate.t("cleaningLabel")}
          </Text>
          {cleaning.length === 0 ? (
            <NotFound title={meetingTranslate.t("noAssigmentsText")} />
          ) : (
            <FlatList
              keyExtractor={(meeting) => meeting?._id}
              data={cleaning}
              renderItem={({ item }) => (
                <CleaningAssignment meetingDate={new Date(item.date)} />
              )}
              scrollEnabled={false}
            />
          )}
        </View>
      )}
    </>}
        </ScrollView>
        {canEdit && <MonthActions kind="meetings" canDelete={isAdmin} actions={[
          { icon: "plus", label: meetingTranslate.t("addText"), onPress: () => navigation.navigate("Meetings New") },
        ]} />}
      </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 15,
  },
  meeting: {
    fontSize: 19,
    fontFamily: 'PoppinsSemiBold',
    marginTop: 10
  },
  activeType: {
    fontSize: 17,
    fontFamily: "MontserratRegular",
  },
});

export default MeetingsIndexScreen;
