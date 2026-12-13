import AssignmentCard from "../../commonComponents/AssignmentCard";
import { scheduleIcons } from "../../helpers/scheduleIcons";
import { addMinistryMeetingAssignmentToCalendar } from "./helpers/calendar";
import { useRefreshIndicator } from "../../hooks/useRefreshIndicator";
import { themedStyles } from "../../helpers/appearance";
import { localizedText } from "../../i18n/text";
import { inScheduleMonth, ministryPlaceLabel, scheduleMonthLabel } from "../../i18n/scheduleLabels";
import { usePlannerDockInset } from "../../navigators/PlannerTabs";
import MonthActions from "../Planner/MonthActions";
import WeekPicker from "../../commonComponents/WeekPicker";
import { inScheduleWeek, useScheduleDate } from "../../contexts/ScheduleDateContext";
import React, { useContext, useEffect, useState } from "react";
import { View, StyleSheet, TouchableOpacity, ScrollView, RefreshControl, Alert, Platform } from "react-native";
import { FlatList } from "react-native-gesture-handler";
import MinistryMeeting from "./components/MinistryMeeting";
import { Context as MinistryMeetingContext } from "../../contexts/MinistryMeetingContext";
import { Context as PreachersContext } from "../../contexts/PreachersContext";
import { Context as AuthContext } from "../../contexts/AuthContext";
import Loading from "../../commonComponents/Loading";
import NotFound from "../../commonComponents/NotFound";
import { NavigationProp } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import HeaderRight from "../../commonComponents/HeaderRight";
import TopMenu from "../../commonComponents/TopMenu";
import useLocaLization from "../../hooks/useLocalization";
import { ministryMeetingsTranslations } from "./translations";
import { mainTranslations } from "../../../localization";
import { IMinistryMeeting } from "../../contexts/interfaces";
import { buildMinistryMeetingsPDF } from "./helpers/pdf";
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system/legacy';
import IconLink from "../../commonComponents/IconLink";
import { useResponsive } from "../../hooks/useResponsive";

interface MinistryMeetingIndexScreenProps {
    navigation: NavigationProp<any>
}

const MinistryMeetingIndexScreen: React.FC<MinistryMeetingIndexScreenProps> = ({ navigation }) => {
    const styles = useStyles();
   const { isDesktop } = useResponsive()
    const ministryMeetingTranslate = useLocaLization(ministryMeetingsTranslations)
    const mainTranslate = useLocaLization(mainTranslations)
    const filters = [mainTranslate.t("all"), mainTranslate.t("myAssignments")]
    const [currentFilter, setCurrentFilter] = useState<string>(mainTranslate.t("all"))
    const { date, scheduleRevision } = useScheduleDate();
  const currentMonth = scheduleMonthLabel(date);
    const { state, loadMinistryMeetings, loadMinistryMeetingsOfPreacher } = useContext(MinistryMeetingContext)
    const preachersContext = useContext(PreachersContext)
    const authContext = useContext(AuthContext)

    const dockInset = usePlannerDockInset();
    const isAdmin = authContext.state.whoIsLoggedIn === "admin";
    const canEdit = isAdmin || !!preachersContext.state.preacher?.roles?.includes("can_edit_minimeetings");
    const { refreshing, onRefresh } = useRefreshIndicator(async () => {
      await (currentFilter === mainTranslate.t("all") ? loadMinistryMeetings() : loadMinistryMeetingsOfPreacher());
    });

    const generateMinistryMeetingsPDF = async (meetings: IMinistryMeeting[], month: string) => {
        try {
          const html = buildMinistryMeetingsPDF(meetings, month);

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
                filename: `${ministryMeetingTranslate.t("sectionText")}_${month}.pdf`,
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

            const newPath = FileSystem.documentDirectory + `${ministryMeetingTranslate.t("sectionText")}_${month}.pdf`;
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
        currentFilter === mainTranslate.t("all") ? loadMinistryMeetings() : loadMinistryMeetingsOfPreacher();
        preachersContext.loadAllPreachers();
        if (canEdit) {
            navigation.setOptions({
                headerRight: () => <HeaderRight>
          <TouchableOpacity onPress={onRefresh}>
                    <MaterialCommunityIcons name="refresh" size={30} color="white" />
                </TouchableOpacity>
            </HeaderRight>
            })
          }
        
        const unsubscribe = navigation.addListener('focus', () => {
            currentFilter === mainTranslate.t("all") ? loadMinistryMeetings() : loadMinistryMeetingsOfPreacher();
        });
    
        return unsubscribe;
    }, [currentFilter, scheduleRevision, authContext.state.whoIsLoggedIn, preachersContext.state.preacher])

const meetings = state.ministryMeetings ?? [];
    const showAll = currentFilter === mainTranslate.t("all");
    const weekMeetings = meetings.filter(meeting => inScheduleWeek(meeting.date, date));
    const monthMeetings = meetings.filter(meeting => inScheduleMonth(meeting.date, date));
    return (
        <View style={{ flex: 1 }}>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: dockInset + (canEdit ? 76 : 0) }} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
            <WeekPicker />
          {state.isLoading && !refreshing ? <Loading /> : <>
            {(preachersContext.state.preacher && preachersContext.state.preacher.roles?.includes("can_lead_minimeetings")) && <TopMenu state={currentFilter} data={filters} updateState={setCurrentFilter} />}
            
            <View style={[styles.container, isDesktop && { width: '50%', marginHorizontal: 'auto'}]}>
           
                {weekMeetings.length === 0 ? <NotFound title={ministryMeetingTranslate.t("noEntryText")} /> : (
                <FlatList
                    keyExtractor={(ministryMeeting) => ministryMeeting._id} 
                    data={weekMeetings}
                    renderItem={({ item }) => showAll ? <MinistryMeeting meeting={item} navigate={navigation.navigate} /> : (
                      <AssignmentCard date={item.date} icon={scheduleIcons.ministry}
                        title={ministryMeetingTranslate.t("leadLabel")}
                        detail={[item.hour, item.place || ministryPlaceLabel(item.defaultPlace), item.topic].filter(Boolean).join(" · ")}
                        onCalendar={() => addMinistryMeetingAssignmentToCalendar(item.date, item.place, item.topic || "")} />
                    )}
                    scrollEnabled={false}
                />
                )}
                {authContext.state.whoIsLoggedIn === "admin" && monthMeetings.length > 0 && (
                    <IconLink
                    iconName="download"
                      description={localizedText("Pobierz %{name} – %{month}", "Download %{name} – %{month}", { name: ministryMeetingTranslate.t("sectionText"), month: currentMonth })}
                      onPress={() =>
                        generateMinistryMeetingsPDF(
                          monthMeetings,
                          currentMonth
                        )
                      }
                    />
                  )}

                
            </View>
            
            
        </>}
        </ScrollView>
        {canEdit && <MonthActions kind="ministry" canDelete={isAdmin} actions={[
          { icon: "plus", label: ministryMeetingTranslate.t("addText"), onPress: () => navigation.navigate("Ministry Meeting New") },
        ]} />}
      </View>
    )
}

const useStyles = themedStyles(palette => StyleSheet.create({
    container: {
        padding: 15,
        marginBottom: 50
    },
    month: {
        fontSize: 17,
        fontFamily: 'MontserratRegular'
    },
    monthNavigation: {
        backgroundColor: palette.surface,
        paddingVertical: 8
    },
}));

export default MinistryMeetingIndexScreen;