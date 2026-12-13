import { usePalette } from "../../../helpers/appearance";
import { appLanguage } from "../../../i18n/languages";
import { scheduleIcons } from "../../../helpers/scheduleIcons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { View } from "react-native";
import { useScheduleCardStyles } from "../../../commonComponents/scheduleCardStyles";
import React, { useContext, useState } from "react";
import { IMeeting, IAttendant } from "../../../contexts/interfaces";
import { ListItem } from "@rneui/themed";
import NotFound from "../../../commonComponents/NotFound";
import { Context as PreachersContext } from "../../../contexts/PreachersContext";
import { Context as AuthContext } from "../../../contexts/AuthContext";
import { Context as SettingsContext } from "../../../contexts/SettingsContext";
import { useNavigation } from "@react-navigation/native";
import IconDescriptionValue from "../../../commonComponents/IconDescriptionValue";
import IconLink from "../../../commonComponents/IconLink";
import IconContainer from "../../../commonComponents/IconContainer";
import useLocaLization from "../../../hooks/useLocalization";
import { attendantTranslations } from "../Attendants/translations";
import { mainTranslations } from "../../../../localization";

interface AttendantProps {
  meeting: IMeeting;
  attendant: IAttendant;
  shouldAutomaticallyExpand?: boolean;
}

const Attendant: React.FC<AttendantProps> = ({ attendant, meeting, shouldAutomaticallyExpand = true }) => {
  const [expanded, setExpanded] = useState<boolean>(
    shouldAutomaticallyExpand && new Date(meeting.date).toLocaleDateString("pl-PL") ===
      new Date().toLocaleDateString("pl-PL")
  );
  const navigation = useNavigation();
  const scheduleCardStyles = useScheduleCardStyles();
  const palette = usePalette();
  const { state } = useContext(PreachersContext);
  const authContext = useContext(AuthContext);
  const settingsContext = useContext(SettingsContext);
  const attendantTranslate = useLocaLization(attendantTranslations);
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
                <MaterialCommunityIcons name={scheduleIcons.attendants} size={22} color={palette.dark ? palette.accent : settingsContext.state.mainColor} />
                <ListItem.Content>
              <ListItem.Title
                style={[
                  scheduleCardStyles.heading,
                  { fontSize: 17 + settingsContext.state.fontIncrement },
                ]}
              >
                {dateToDisplay}{" "}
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
        {attendant ? (
          <>
            <IconDescriptionValue
              iconName="account-supervisor"
              description={attendantTranslate.t("hallwayLabel")}
              value={attendant.hallway1?.name}
            />

            {attendant.hallway2 && (
              <IconDescriptionValue
                iconName="account-supervisor-outline"
                description={attendantTranslate.t("hallway2Label")}
                value={attendant.hallway2?.name}
              />
            )}
            <IconDescriptionValue
              iconName="account-eye"
              description={attendantTranslate.t("auditoriumLabel")}
              value={attendant.auditorium?.name}
            />

            {attendant.parking && (
              <IconDescriptionValue
                iconName="parking"
                description={attendantTranslate.t("parkingLabel")}
                value={attendant.parking?.name}
              />
            )}
            {attendant.zoom && (
              <IconDescriptionValue
                iconName="video-box"
                description={attendantTranslate.t("zoomLabel")}
                value={attendant.zoom?.name}
              />
            )}
            {((state.preacher &&
              state.preacher.roles?.includes("can_edit_audio_video")) ||
              authContext.state.whoIsLoggedIn === "admin") && (
              <IconContainer>
                <IconLink
                  onPress={() =>
                    navigation.navigate("Attendant Edit", {
                      meeting,
                      attendant,
                    })
                  }
                  iconName="pencil"
                  description={attendantTranslate.t("editText")}
                />
                <IconLink
                  onPress={() =>
                    navigation.navigate("Attendant Delete Confirm", {
                      meeting,
                      attendant,
                    })
                  }
                  iconName="trash-can"
                  description={attendantTranslate.t("deleteText")}
                />
              </IconContainer>
            )}
          </>
        ) : (
          <>
            <NotFound title={attendantTranslate.t("noEntryText")} />
            {((state.preacher &&
              state.preacher.roles?.includes("can_edit_audio_video")) ||
              authContext.state.whoIsLoggedIn === "admin") && (
              <IconLink
                onPress={() =>
                  navigation.navigate("Attendant New", { meeting })
                }
                iconName="plus"
                isCentered
                description={attendantTranslate.t("addText")}
              />
            )}
          </>
        )}
      </View>
      </ListItem.Accordion>

    </View>
  );
};


export default Attendant;
