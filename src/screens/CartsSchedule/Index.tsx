import { useRefreshIndicator } from "../../hooks/useRefreshIndicator";
import { themedStyles } from "../../helpers/appearance";
import { usePlannerDockInset } from "../../navigators/PlannerTabs";
import ScheduleHeaderTitle from "../../commonComponents/ScheduleHeaderTitle";
import Modification from "./components/Modification";
import { cartLocations, fetchCartWeek } from "../../api/schedule";
import WeekPicker from "../../commonComponents/WeekPicker";
import { inScheduleWeek, useScheduleDate, scheduleDate, scheduleWeek } from "../../contexts/ScheduleDateContext";
import React, { useContext, useEffect, useLayoutEffect, useState } from "react";
import { View, StyleSheet, FlatList, Pressable, TouchableOpacity, RefreshControl } from "react-native";
import Text from "../../commonComponents/ThemedText";
import { NavigationProp, useIsFocused } from "@react-navigation/native";
import CartsScheduleHours from "./components/CartScheduleHours";
import { Context as CartsScheduleContext } from "../../contexts/CartsScheduleContext";
import { Context as PreachersContext } from "../../contexts/PreachersContext";
import { Context as AuthContext } from "../../contexts/AuthContext";
import { Context as SettingsContext } from "../../contexts/SettingsContext";
import NotFound from "../../commonComponents/NotFound";
import Loading from "../../commonComponents/Loading";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ScrollView } from "react-native-gesture-handler";
import { addCartAssignmentToCalendar } from "./helpers/calendar";
import TopMenu from "../../commonComponents/TopMenu";
import AssignmentCard from "../../commonComponents/AssignmentCard";
import { scheduleIcons } from "../../helpers/scheduleIcons";
import HeaderRight from "../../commonComponents/HeaderRight";
import useLocaLization from "../../hooks/useLocalization";
import { cartScheduleTranslations } from "./translations";
import { mainTranslations } from "../../../localization";
import { convertTo12HourRange } from "./helpers/time";
import { useResponsive } from "../../hooks/useResponsive";

interface CartsScheduleIndexScreenProps {
  navigation: NavigationProp<any>;
  route: {
    params: {
      date: string;
    };
  };
}

const CartsScheduleIndexScreen: React.FC<CartsScheduleIndexScreenProps> = ({
  navigation,
  route,
}) => {
  const cartScheduleTranslate = useLocaLization(cartScheduleTranslations);
  const mainTranslate = useLocaLization(mainTranslations);
  const filters = [mainTranslate.t("all"), mainTranslate.t("myAssignments")];
  const [currentFilter, setCurrentFilter] = useState<string>(
    mainTranslate.t("all")
  );
  const { date: selectedStartDate, setDate: setSelectedStartDate, scheduleRevision } = useScheduleDate();
  const routeDate = route.params?.date;
  useEffect(() => {
    const parsed = scheduleDate(routeDate);
    if (!Number.isNaN(parsed.getTime())) setSelectedStartDate(parsed);
    if (routeDate) navigation.setParams({ date: undefined });
  }, [routeDate, navigation, setSelectedStartDate]);
  const focused = useIsFocused();
  const { state, loadCartDayInfo, loadPreacherHours } =
    useContext(CartsScheduleContext);
  const startDate = selectedStartDate
    ? selectedStartDate.toLocaleDateString("pl-Pl")
    : "";
  const { isDesktop } = useResponsive();
  const preachersContext = useContext(PreachersContext);
  const authContext = useContext(AuthContext);
  const styles = useStyles();
  const settingsContext = useContext(SettingsContext);

  const [selectedPlaceIndex, setSelectedPlaceIndex] = useState(0);
  const [markedWeek, setMarkedWeek] = useState<{ week: number; dates: Date[] }>();

  const dockInset = usePlannerDockInset();
  const isAdmin = authContext.state.whoIsLoggedIn === "admin";
  const canEdit = isAdmin || !!preachersContext.state.preacher?.roles?.includes("can_edit_cartSchedule");
  const showAll = currentFilter === mainTranslate.t("all");
  const [marksRevision, setMarksRevision] = useState(0);
  const { refreshing, onRefresh } = useRefreshIndicator(async () => {
    setMarksRevision(value => value + 1);
    await (showAll ? loadCartDayInfo(startDate) : loadPreacherHours());
  });
  const cartDays = cartLocations(state.cartDay).filter(day => day.date === startDate ||
    scheduleDate(day.date).toLocaleDateString("pl-PL") === startDate);
  const activePlaceIndex = cartDays[selectedPlaceIndex] ? selectedPlaceIndex : 0;
  const currentCartDay = cartDays[activePlaceIndex];
  const headerTitle = cartScheduleTranslate.t("sectionText");
  const headerPlace = showAll ? currentCartDay?.place : undefined;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: () => <ScheduleHeaderTitle title={headerTitle} subtitle={headerPlace} />,
      headerRight: () => (
        <HeaderRight>
          <TouchableOpacity onPress={onRefresh}>
            <MaterialCommunityIcons name="refresh" size={30} color={"white"} />
          </TouchableOpacity>
        </HeaderRight>
      ),
    });
  }, [navigation, onRefresh, authContext.state.whoIsLoggedIn, preachersContext.state.preacher, headerTitle, headerPlace]);

  useEffect(() => {
    if (!focused) return;
    preachersContext.loadAllPreachers();
  }, [focused]);

  useEffect(() => {
    if (!focused || routeDate) return;
    if (showAll) loadCartDayInfo(startDate);
    else loadPreacherHours();
  }, [focused, startDate, routeDate, showAll, scheduleRevision]);

  const week = scheduleWeek(selectedStartDate).getTime();

  useEffect(() => {
    if (!focused || !showAll || routeDate) return;
    let active = true;
    void fetchCartWeek(new Date(week)).then(results => {
      if (!active) return;
      const dates = results.flatMap(result =>
        result.status === "fulfilled" && result.value.places.length > 0 ? [result.value.date] : []
      );
      setMarkedWeek({ week, dates });
    });
    return () => { active = false; };
  }, [focused, showAll, week, marksRevision, scheduleRevision, routeDate]);

  const loading = state.isLoading || preachersContext.state.isLoading;
  const weekHours = state.cartHours?.filter(hour => inScheduleWeek(hour.cartDay?.date, selectedStartDate)) ?? [];

  return (
    <View style={styles.screen}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: dockInset + (canEdit && showAll ? 76 : 0) }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <WeekPicker showDays={showAll} markedDates={markedWeek?.week === week ? markedWeek.dates : []} />
        {loading && !refreshing ? <Loading /> : <>
        {showAll && cartDays.length > 1 && (
          <View style={styles.locations}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.locationList}>
                {cartDays.map((day, index) => (
                  <Pressable key={day._id} accessibilityRole="button"
                    accessibilityState={{ selected: index === activePlaceIndex }}
                    onPress={() => setSelectedPlaceIndex(index)}
                    style={[styles.location, index === activePlaceIndex && { backgroundColor: settingsContext.state.mainColor + "28" }]}>
                    <Text style={[styles.place, { fontSize: 15 + settingsContext.state.fontIncrement }]}>{day.place}</Text>
                  </Pressable>
                ))}
              </ScrollView>

          </View>
        )}

        {authContext.state.whoIsLoggedIn === "preacher" && preachersContext.state.preacher && (
          <TopMenu
            state={currentFilter}
            data={filters}
            updateState={setCurrentFilter}
          />
        )}
        <View
          style={[
            styles.container,
            isDesktop && { width: "50%", marginHorizontal: "auto" },
          ]}
        >
          {currentFilter === mainTranslate.t("all") ? (
            <>
              <View style={styles.resultContainer}>
                {currentCartDay ? (
                  <>
                    <FlatList
                      keyExtractor={(hour) => hour._id}
                      data={currentCartDay.hours}
                      renderItem={({ item }) => (
                        <CartsScheduleHours
                          hour={item}
                          preachers={preachersContext.state.allPreachers!}
                          day={currentCartDay}
                          dayItems={cartDays.length}
                        />
                      )}
                      contentContainerStyle={{ marginBottom: 50 }}
                      scrollEnabled={false}
                    />
                  </>
                ) : (
                  <NotFound title={cartScheduleTranslate.t("noEntry")} />
                )}

              </View>
            </>
          ) : (
            <>
              {weekHours.length !== 0 ? (
                <FlatList
                  keyExtractor={(hour) => hour._id}
                  data={weekHours}
                  renderItem={({ item }) => (
                    <AssignmentCard date={item.cartDay.date} icon={scheduleIcons.carts}
                      title={settingsContext.state.format12h ? convertTo12HourRange(item.timeDescription) : item.timeDescription}
                      detail={item.cartDay.place}
                      onCalendar={() => addCartAssignmentToCalendar(item.cartDay.date, item.timeDescription, item.cartDay.place)} />
                  )}
                  scrollEnabled={false}
                />
              ) : (
                <NotFound title={cartScheduleTranslate.t("noAssignments")} />
              )}
            </>
          )}
        </View>
        </>}
      </ScrollView>
      {showAll && canEdit && <Modification canDelete={isAdmin}
        date={selectedStartDate.toISOString()} cartDay={!loading ? currentCartDay : undefined}
        dayItems={cartDays.length} />}
    </View>
  );
};

const useStyles = themedStyles(palette => StyleSheet.create({
  screen: { flex: 1 },
  container: {
    padding: 15,
  },
  resultContainer: {
    marginTop: 20,
  },
  locations: { alignItems: "center", paddingHorizontal: 16 },
  locationList: { gap: 6 },
  location: { minHeight: 44, justifyContent: "center", paddingHorizontal: 14, borderRadius: 22, backgroundColor: palette.field },
  place: { color: palette.text, fontFamily: "InterSemiBold" },
}));

export default CartsScheduleIndexScreen;
