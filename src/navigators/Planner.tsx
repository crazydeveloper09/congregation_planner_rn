import { getLocales } from "expo-localization";
import ScheduleHeaderTitle from "../commonComponents/ScheduleHeaderTitle";
import { useScheduleDate } from "../contexts/ScheduleDateContext";
import { createStackNavigator } from "@react-navigation/stack";
import { useContext } from "react";
import OpenSettings from "../commonComponents/OpenSettings";
import { Context as SettingsContext } from "../contexts/SettingsContext";
import useLocaLization from "../hooks/useLocalization";
import PlannerScreen from "../screens/Planner/Index";
import { plannerTranslations } from "../screens/Planner/translations";

const Stack = createStackNavigator();

export default function PlannerNavigator() {
  const { date } = useScheduleDate();
  const subtitle = date.toLocaleDateString(getLocales()[0].languageTag, { weekday: "long", day: "numeric", month: "long" });
  const t = useLocaLization(plannerTranslations);
  const { state: { mainColor } } = useContext(SettingsContext);
  return (
    <Stack.Navigator screenOptions={{
      headerStyle: { backgroundColor: mainColor },
      headerTitleStyle: { fontFamily: "MontserratSemiBold", fontSize: 19 },
      headerTintColor: "white",
      headerRight: () => <OpenSettings />,
    }}>
      <Stack.Screen name="Planner Index" component={PlannerScreen} options={{ title: t.t("dayPlan"), headerTitle: () => <ScheduleHeaderTitle title={t.t("dayPlan")} subtitle={subtitle} /> }} />
    </Stack.Navigator>
  );
}
