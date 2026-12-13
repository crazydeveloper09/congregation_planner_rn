import { scheduleIcons } from "../helpers/scheduleIcons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import createPlannerTabs, { settingsRoute } from "./PlannerTabs";
import { ScheduleDateProvider } from "../contexts/ScheduleDateContext";
import PlannerNavigator from "./Planner";
import { plannerTranslations } from "../screens/Planner/translations";
import MeetingsNavigator from "./Meetings";
import MinistryMeetingNavigator from "./MinistryMeetings";
import CartsScheduleNavigator from "./CartsSchedule";
import AudioVideoNavigator from "./AudioVideo";
import { Context as PreachersContext } from "../contexts/PreachersContext";
import { Context as AuthContext } from "../contexts/AuthContext";
import SettingsNavigator from "./Settings";
import { useContext, useEffect, useState } from "react";
import useLocaLization from "../hooks/useLocalization";
import { cartScheduleTranslations } from "../screens/CartsSchedule/translations";
import { meetingsTranslations } from "../screens/Meetings/translations";
import { ministryMeetingsTranslations } from "../screens/MinistryMeeting/translations";
import { preachersTranslations } from "../screens/Preachers/translations";
import { mainTranslations } from "../../localization";
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import territories from "../api/territories";

const Tab = createPlannerTabs();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});


const MainNavigator = () => {
  const { state, loadPreacherInfo } = useContext(PreachersContext);
  const authContext = useContext(AuthContext);
  const cartScheduleTranslate = useLocaLization(cartScheduleTranslations);
  const meetingTranslate = useLocaLization(meetingsTranslations);
  const ministryMeetingTranslate = useLocaLization(
    ministryMeetingsTranslations
  );
  const preacherTranslate = useLocaLization(preachersTranslations);
  const mainTranslate = useLocaLization(mainTranslations);

  const planner = useLocaLization(plannerTranslations);

  const [expoPushToken, setExpoPushToken] = useState<string | undefined>("");

  useEffect(() => {
    if (authContext.state.whoIsLoggedIn === "preacher" && authContext.state.preacherID) {
      loadPreacherInfo(authContext.state.preacherID);
    }
    if (Platform.OS === "web") return;
    registerForPushNotificationsAsync().then(setExpoPushToken).catch(console.warn);

    // Listen for incoming notifications
    const notificationListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log("Notification received:", notification);
        // Handle the received notification
      }
    );

    // Handle notification when app is in foreground
    const responseListener =
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log("Notification tapped:", response);
        // Handle the notification response
      });

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, []);

  useEffect(() => {
    if (expoPushToken && authContext.state.whoIsLoggedIn !== "admin") {
      sendTokenToBackend(expoPushToken, authContext.state?.preacherID!);
    }
  }, [expoPushToken]);



  return (
    <ScheduleDateProvider>
    <Tab.Navigator initialRouteName="Planner" backBehavior="history">
      <Tab.Screen name="Planner" component={PlannerNavigator} options={{
        tabBarLabel: planner.t("dayPlan"),
        tabBarIcon: ({ color }) => <MaterialCommunityIcons name="home-outline" color={color} size={22} />,
      }} />
      {(state.preacher?.roles?.includes("can_see_meetings") ||
        authContext.state.whoIsLoggedIn === "admin") && (
        <Tab.Screen
          name="Meetings"
          component={MeetingsNavigator}
          options={{
            tabBarLabel: meetingTranslate.t("sectionText"),
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons
                name={scheduleIcons.meetings}
                color={color}
                size={22}
              />
            ),
          }}
        />
      )}

      {(state.preacher?.roles?.includes("can_see_minimeetings") ||
        authContext.state.whoIsLoggedIn === "admin") && (
        <Tab.Screen
          name="MinistryMeetings"
          component={MinistryMeetingNavigator}
          options={{
            tabBarLabel: ministryMeetingTranslate.t("navText"),
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons
                name={scheduleIcons.ministry}
                color={color}
                size={22}
              />
            ),
          }}
        />
      )}

      {(state.preacher?.roles?.includes("can_see_cartSchedule") ||
        authContext.state.whoIsLoggedIn === "admin") && (
        <Tab.Screen
          name="CartsSchedule"
          component={CartsScheduleNavigator}
          options={{
            tabBarLabel: cartScheduleTranslate.t("navText"),
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons
                name={scheduleIcons.carts}
                color={color}
                size={22}
              />
            ),
          }}
        />
      )}

      {(state.preacher?.roles?.includes("can_see_audio_video") ||
        authContext.state.whoIsLoggedIn === "admin") && (
        <Tab.Screen
          name="Audio-video"
          component={AudioVideoNavigator}
          options={{
            tabBarLabel: "Audio-video",
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons
                name={scheduleIcons.audio}
                color={color}
                size={22}
              />
            ),
          }}
        />
      )}

      <Tab.Screen
        name={settingsRoute}
        component={SettingsNavigator}
        options={{
          tabBarLabel: mainTranslate.t("settingsLabel"),
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="cog" color={color} size={22} />
          ),
        }}
      />
    </Tab.Navigator>
    </ScheduleDateProvider>
  );
};

async function registerForPushNotificationsAsync() {
  let token;
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== "granted") {
    alert("Failed to get push token for push notification!");
    return;
  }

  
  if (Constants.appOwnership === "expo") {
    token = (await Notifications.getExpoPushTokenAsync()).data;
  } else {
    token = (await Notifications.getDevicePushTokenAsync()).data;
  }

  if (Platform.OS === "android") {
    Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  return token;
}

async function sendTokenToBackend(token: string, preacherId: string) {
  try {
    const response = await territories.post(
      "/register-device",
      {
        token,
        preacherId,
        platform: Platform.OS,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error sending token to backend:", error);
  }
}

export default MainNavigator;