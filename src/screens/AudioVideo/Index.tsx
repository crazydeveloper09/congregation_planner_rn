import { useRefreshIndicator } from "../../hooks/useRefreshIndicator";
import { usePalette } from "../../helpers/appearance";
import { localizedText } from "../../i18n/text";
import { inScheduleMonth, scheduleMonthLabel } from "../../i18n/scheduleLabels";
import { scheduleIcons } from "../../helpers/scheduleIcons";
import { usePlannerDockInset } from "../../navigators/PlannerTabs";
import WeekPicker from "../../commonComponents/WeekPicker";
import { inScheduleWeek, useScheduleDate } from "../../contexts/ScheduleDateContext";
import React, { useContext, useEffect, useState } from "react";
import { View, StyleSheet, TouchableOpacity, ScrollView, RefreshControl, Alert, Platform } from "react-native";
import Text from "../../commonComponents/ThemedText";
import { FlatList } from "react-native-gesture-handler";
import { Context as MeetingContext } from "../../contexts/MeetingContext";
import AudioVideo from "./components/AudioVideo";
import Attendant from "./components/Attendant";
import { NavigationProp } from "@react-navigation/native";
import Loading from "../../commonComponents/Loading";
import NotFound from "../../commonComponents/NotFound";
import { IMeeting } from "../../contexts/interfaces";
import { Context as AuthContext } from "../../contexts/AuthContext";
import { Context as AudioVideoContext } from "../../contexts/AudioVideoContext";
import { Context as PreachersContext } from "../../contexts/PreachersContext";
import AudioVideoAssignment from "./components/AudioVideoAssignment";
import AttendantAssignment from "./components/AttendantAssignment";
import TopMenu from "../../commonComponents/TopMenu";
import HeaderRight from "../../commonComponents/HeaderRight";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import useLocaLization from "../../hooks/useLocalization";
import { mainTranslations } from "../../../localization";
import { attendantTranslations } from "./Attendants/translations";
import { meetingsTranslations } from "../Meetings/translations";
import { Context as SettingsContext } from "../../contexts/SettingsContext";
import { buildAttendantsPDF, buildAudioVideoPDF } from "./helpers/pdf";
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system/legacy';
import IconLink from "../../commonComponents/IconLink";
import { useResponsive } from "../../hooks/useResponsive";

interface AudioVideoIndexScreenProps {
  navigation: NavigationProp<any>
}

const AudioVideoIndexScreen: React.FC<AudioVideoIndexScreenProps> = ({ navigation }) => {
  const meetingsTranslate = useLocaLization(meetingsTranslations);
  const mainTranslate = useLocaLization(mainTranslations);
  const attendantTranslate = useLocaLization(attendantTranslations)
  const filters = [mainTranslate.t("all"), mainTranslate.t("myAssignments")]
  const [currentFilter, setCurrentFilter] = useState<string>(mainTranslate.t('all'))
  const types = ["Audio-video", attendantTranslate.t("sectionText")];
  const [type, setType] = useState<string>("Audio-video");
  const dockInset = usePlannerDockInset();
  const { date } = useScheduleDate();
  const currentMonth = scheduleMonthLabel(date);
  const { isDesktop } = useResponsive();
  const palette = usePalette();
  const {state, loadMeetings} = useContext(MeetingContext)
  const authContext = useContext(AuthContext)
  const audioVideoContext = useContext(AudioVideoContext)
  const preachersContext = useContext(PreachersContext);
  const settingsContext = useContext(SettingsContext)

  const { refreshing, onRefresh } = useRefreshIndicator(async () => {
    await (currentFilter === mainTranslate.t("all") ? loadMeetings() : audioVideoContext.loadPreacherAudioVideoAssignments());
  });

  const generatePDF = async (meetings: IMeeting[], month: string, type: string) => {
          try {
      
            const html = type === "Audio-video" ? buildAudioVideoPDF(meetings, month) : buildAttendantsPDF(meetings, month);
          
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
                filename: `${type === "Audio-video" ? type: attendantTranslate.t("sectionText")}_${month}.pdf`,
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

            const newPath = FileSystem.documentDirectory + `${type === "Audio-video" ? type: attendantTranslate.t("sectionText")}_${month}.pdf`;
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
    currentFilter === mainTranslate.t("all") ? loadMeetings() : audioVideoContext.loadPreacherAudioVideoAssignments();
    preachersContext.loadAllPreachers();
    navigation.setOptions({
      headerRight: () => (
        <HeaderRight>
          <TouchableOpacity
            onPress={onRefresh}
          >
            <MaterialCommunityIcons name="refresh" size={30} color={"white"} />
          </TouchableOpacity>
        </HeaderRight>
      ),
    });
  
    const unsubscribe = navigation.addListener("focus", () => {
      currentFilter === mainTranslate.t("all") ? loadMeetings() : audioVideoContext.loadPreacherAudioVideoAssignments();
    });

    return unsubscribe;
  }, [currentFilter]);



  if (!refreshing && (state.isLoading || audioVideoContext.state.isLoading)) {
    return <><WeekPicker /><Loading /></>;
  }

  const meetings = state.allMeetings ?? [];
  const weekMeetings = meetings.filter(meeting => inScheduleWeek(meeting.date, date));
  const monthMeetings = meetings.filter(meeting => inScheduleMonth(meeting.date, date));
  const personalAudio = audioVideoContext.state.audioVideos?.filter(item => inScheduleWeek(item.meeting?.date, date)) ?? [];
  const personalAttendants = audioVideoContext.state.ordinals?.filter(item => inScheduleWeek(item.meeting?.date, date)) ?? [];
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: dockInset }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <WeekPicker />
      {currentFilter === mainTranslate.t("all") && <>
        <TopMenu state={type} data={types} updateState={setType} icons={[scheduleIcons.audio, scheduleIcons.attendants]} />
      </>}
     
      {preachersContext.state.preacher && authContext.state.whoIsLoggedIn !== "admin" && <TopMenu state={currentFilter} data={filters} updateState={setCurrentFilter} />}

        {currentFilter === mainTranslate.t("all") ? <View style={[styles.container, isDesktop && { width: '50%', marginHorizontal: 'auto'}]}>
          {weekMeetings.length === 0 ? <NotFound title={meetingsTranslate.t("noEntryText")} /> : (
          <FlatList
            keyExtractor={(meeting) => meeting._id}
            data={weekMeetings}
            renderItem={({ item }) => type === "Audio-video" ? <AudioVideo meeting={item} audioVideo={item.audioVideo} /> : <Attendant meeting={item} attendant={item.ordinal} />}
            scrollEnabled={false}
          />
          )}
          { authContext.state.whoIsLoggedIn === "admin" && monthMeetings.length > 0 && <IconLink
                iconName="download"
                description={localizedText("Pobierz %{name} – %{month}", "Download %{name} – %{month}", { name: type, month: currentMonth })}
                onPress={() => generatePDF(monthMeetings, currentMonth, type)}
              />}
        </View>: <View style={[styles.container, isDesktop && { width: '50%', marginHorizontal: 'auto'}]}>
          <Text style={[styles.meeting, { color: palette.dark ? palette.accent : settingsContext.state.mainColor }, { fontSize: 19 + settingsContext.state.fontIncrement }]}>Audio-video</Text>
          {personalAudio.length === 0 ? <NotFound title={meetingsTranslate.t("noAssigmentsText")} /> : <FlatList
              keyExtractor={(audioVideo) => audioVideo._id}
              data={personalAudio}
              renderItem={({ item }) => <AudioVideoAssignment assignment={item} preacher={preachersContext.state.preacher!} />}
              scrollEnabled={false}
            />}
          <Text style={[styles.meeting, { color: palette.dark ? palette.accent : settingsContext.state.mainColor }, { fontSize: 19 + settingsContext.state.fontIncrement }]}>{attendantTranslate.t("sectionText")}</Text>
          {personalAttendants.length === 0 ? <NotFound title={meetingsTranslate.t("noAssigmentsText")} /> : <FlatList
            keyExtractor={(ordinal) => ordinal._id}
              data={personalAttendants}
              renderItem={({ item }) => <AttendantAssignment assignment={item} preacher={preachersContext.state.preacher!} />}
              scrollEnabled={false}
            />}
               
        </View>}
        
     
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
   padding: 15,
   marginBottom: 50
  },
  month: {
    fontSize: 17,
    fontFamily: 'MontserratRegular'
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

export default AudioVideoIndexScreen;
