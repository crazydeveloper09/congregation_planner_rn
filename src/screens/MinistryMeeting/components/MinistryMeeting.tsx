import { usePalette } from "../../../helpers/appearance";
import { ministryPlaceKey, ministryPlaceLabel } from "../../../i18n/scheduleLabels";
import { appLanguage } from "../../../i18n/languages";
import { scheduleIcons } from "../../../helpers/scheduleIcons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useScheduleCardStyles } from "../../../commonComponents/scheduleCardStyles";
import React, { useContext, useState } from "react";
import { View, StyleSheet } from "react-native";
import { IMinistryMeeting } from "../../../contexts/interfaces";
import { Context as PreachersContext } from "../../../contexts/PreachersContext";
import { Context as AuthContext } from "../../../contexts/AuthContext";
import { Context as SettingsContext } from "../../../contexts/SettingsContext";
import { ListItem } from "@rneui/themed";
import { addMinistryMeetingAssignmentToCalendar } from "../helpers/calendar";
import IconDescriptionValue from "../../../commonComponents/IconDescriptionValue";
import IconLink from "../../../commonComponents/IconLink";
import IconContainer from "../../../commonComponents/IconContainer";
import useLocaLization from "../../../hooks/useLocalization";
import { ministryMeetingsTranslations } from "../translations";
import { mainTranslations } from "../../../../localization";

interface MinistryMeetingProps {
  meeting: IMinistryMeeting;
  navigate: Function;
}

const MinistryMeeting: React.FC<MinistryMeetingProps> = ({
  meeting,
  navigate,
}) => {
  const [expanded, setExpanded] = useState<boolean>(
    new Date(meeting.date).toLocaleDateString("pl-PL") ===
      new Date().toLocaleDateString("pl-PL")
  );
  const scheduleCardStyles = useScheduleCardStyles();
  const palette = usePalette();
  const { state } = useContext(PreachersContext);
  const authContext = useContext(AuthContext);
  const settingsContext = useContext(SettingsContext);
  const ministryMeetingTranslate = useLocaLization(
    ministryMeetingsTranslations
  );
  const mainTranslate = useLocaLization(mainTranslations);
  const dateToDisplay = new Date(meeting?.date).toLocaleString(appLanguage(), {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    year: "numeric",
    hour12: settingsContext.state.format12h,
  });

  return (
    <View style={[scheduleCardStyles.card, scheduleCardStyles.listCard]}>
      <ListItem.Accordion
        containerStyle={[scheduleCardStyles.header, { borderLeftColor: settingsContext.state.mainColor }]}
        content={
          <>
                <MaterialCommunityIcons name={scheduleIcons.ministry} size={22} color={palette.dark ? palette.accent : settingsContext.state.mainColor} />
                <ListItem.Content>
              <ListItem.Title
                style={[
                  scheduleCardStyles.heading,
                  { fontSize: 17 + settingsContext.state.fontIncrement },
                ]}
              >
                {ministryPlaceKey(meeting.defaultPlace) !== "groupsLabel"
                  ? dateToDisplay
                  : new Date(meeting.date).toLocaleDateString(appLanguage(), {
                      day: "2-digit",
                      year: "numeric",
                      month: "2-digit",
                    })}{" "}
                {new Date(meeting.date).toLocaleDateString("pl-PL") ===
                  new Date().toLocaleDateString("pl-PL") &&
                  mainTranslate.t("today")}
              </ListItem.Title>
            </ListItem.Content>
          </>
        }
        isExpanded={expanded}
        onPress={() => {
          setExpanded(!expanded);
        }}
      >
        <View style={[scheduleCardStyles.body, scheduleCardStyles.separator]}>
        <IconDescriptionValue
          iconName={meeting?.defaultPlace === "Zoom" ? "video-box" : "home"}
          description={ministryMeetingTranslate.t("placeLabel")}
          value={meeting?.place || ministryPlaceLabel(meeting?.defaultPlace)}
        />
        {(ministryPlaceKey(meeting.defaultPlace) !== "groupsLabel") && (
          <IconDescriptionValue
            iconName="account-tie"
            description={ministryMeetingTranslate.t("leadLabel")}
            value={meeting?.lead?.name}
          />
        )}

        {meeting?.topic && (
          <IconDescriptionValue
            iconName="table-of-contents"
            description={ministryMeetingTranslate.t("topicLabel")}
            value={meeting?.topic}
          />
        )}
        {((state.preacher &&
          state.preacher.roles?.includes("can_edit_minimeetings")) ||
          authContext.state.whoIsLoggedIn === "admin") && (
          <IconContainer>
            <IconLink
              onPress={() => navigate("Ministry Meeting Edit", { meeting })}
              iconName="pencil"
              description={ministryMeetingTranslate.t("editText")}
            />
            <IconLink
              onPress={() =>
                navigate("Ministry Meeting Delete Confirm", { meeting })
              }
              iconName="trash-can"
              description={ministryMeetingTranslate.t("deleteText")}
            />
          </IconContainer>
        )}
        {state.preacher && state.preacher?._id === meeting?.lead?._id && (
          <IconLink
            onPress={() =>
              addMinistryMeetingAssignmentToCalendar(
                meeting?.date,
                meeting?.place,
                meeting?.topic!
              )
            }
            iconName="calendar-month-outline"
            description={mainTranslate.t("addToCalendar")}
            isCentered={true}
          />
        )}
      </View>
      </ListItem.Accordion>

    </View>
  );
};

const styles = StyleSheet.create({
  text: {
    fontFamily: "InterRegular",
    fontSize: 16,
    marginBottom: 10,
  },
  textBold: {
    fontFamily: "InterSemiBold",
  },
  linkContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  link: {
    fontSize: 17,
    color: "#1f8aad",
    paddingVertical: 10,
  },
});

export default MinistryMeeting;
