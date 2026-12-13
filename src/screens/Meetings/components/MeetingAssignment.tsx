import { readableAccent, usePalette } from "../../../helpers/appearance";
import { assignmentTopicKey } from "../../../i18n/scheduleLabels";
import MeetingPartHeading from "./MeetingPartHeading";
import React, { useContext } from "react";
import { View, StyleSheet, FlatList } from "react-native";
import Text from "../../../commonComponents/ThemedText";
import { IMeeting, IMeetingAssignment } from "../../../contexts/interfaces";
import { useNavigation } from "@react-navigation/native";
import { Context as PreachersContext } from "../../../contexts/PreachersContext";
import { Context as AuthContext } from "../../../contexts/AuthContext";
import { Context as SettingsContext } from "../../../contexts/SettingsContext";
import IconDescriptionValue from "../../../commonComponents/IconDescriptionValue";
import IconLink from "../../../commonComponents/IconLink";
import IconContainer from "../../../commonComponents/IconContainer";
import { chooseFontColorAndIcon } from "../Assignments/helpers/types";
import useLocaLization from "../../../hooks/useLocalization";
import { meetingAssignmentTranslations } from "../Assignments/translations";
import { meetingsTranslations } from "../translations";

interface MeetingAssignmentProps {
  type: string;
  assignments: {
    [type: string]: IMeetingAssignment[];
  };
  midSong: number;
  meeting: IMeeting;
}

const MeetingAssignment: React.FC<MeetingAssignmentProps> = ({
  type,
  assignments,
  midSong,
  meeting,
}) => {
  const palette = usePalette();
  const settingsContext = useContext(SettingsContext);
  const { fontColor } = chooseFontColorAndIcon(type, settingsContext.state.fontIncrement, palette.dark);
  const navigation = useNavigation();
  const {state} = useContext(PreachersContext)
  const authContext = useContext(AuthContext)
  const meetingAssignmentsTranslate = useLocaLization(meetingAssignmentTranslations);
  const meetingTranslate = useLocaLization(meetingsTranslations);

  return (
    <View style={styles.container}>
      {(type === "watchtowerStudy") && (
        <IconDescriptionValue 
          iconName="music"
          description={meetingTranslate.t("songLabel")}
          value={midSong?.toString()}
        />
    
      )}
      <MeetingPartHeading type={type} />
      <FlatList
        keyExtractor={(assignment) => assignment._id}
        data={assignments[type]}
        renderItem={(assignment) => (
          <>
            <Text style={[styles.assignmentTitle, { color: palette.dark && fontColor ? readableAccent(fontColor) : fontColor, fontSize: 18 + settingsContext.state.fontIncrement }]}>
              {assignment.item.topic || (assignmentTopicKey(assignment.item.defaultTopic ?? "") ? meetingAssignmentsTranslate.t(assignmentTopicKey(assignment.item.defaultTopic ?? "")!) : assignment.item.defaultTopic)}
            </Text>
            <IconDescriptionValue 
                    iconName="account"
                    value={assignment.item.participant?.name || assignment.item.otherParticipant}
              />
            {assignment.item.reader && (
              <IconDescriptionValue 
                iconName="account-tie-voice"
                description={meetingAssignmentsTranslate.t("readerLabel")}
                value={assignment.item.reader.name}
              />
          
            )}
            {assignment.item.helper && (
              <IconDescriptionValue 
                iconName="handshake"
                description={meetingAssignmentsTranslate.t("helperLabel")}
                value={assignment.item.helper.name}
              />
          
            )}
            {((state.preacher && state.preacher.roles?.includes("can_edit_meetings")) || authContext.state.whoIsLoggedIn === "admin") && <IconContainer>
                    <IconLink 
                        onPress={() => navigation.navigate("Meetings Assignment Edit", { meeting, assignment: assignment.item })}
                        iconName="pencil"
                        description={meetingAssignmentsTranslate.t("editText")}
                        color={fontColor}
                    />
                    <IconLink 
                        onPress={() => navigation.navigate("Meetings Assignment Delete Confirm", { meeting, assignment: assignment.item })}
                        iconName="trash-can"
                        description={meetingAssignmentsTranslate.t("deleteText")}
                        color={fontColor}
                    />
                </IconContainer>}
            
          </>
        )}
        scrollEnabled={false}
      />
      
      {(type === "applyYourselfToMinistry") && (
        <IconDescriptionValue 
          iconName="music"
          description={meetingTranslate.t("songLabel")}
          value={midSong?.toString()}
        />
    
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 15,
  },
  assignmentTitle: {
    paddingVertical: 10,
    fontSize: 18,
    fontFamily: "InterRegular",
  },
  participant: {
    fontSize: 16,
    fontFamily: "InterSemiBold",
  },
  text: {
    fontFamily: "InterRegular",
    fontSize: 16,
    marginTop: 20,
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
    paddingVertical: 10,
  },
});

export default MeetingAssignment;
