import { usePalette } from "../../../helpers/appearance";
import { appLanguage } from "../../../i18n/languages";
import { scheduleIcons } from "../../../helpers/scheduleIcons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useScheduleCardStyles } from "../../../commonComponents/scheduleCardStyles";
import React, { useContext, useState } from "react";
import { View } from "react-native";
import { IAudioVideo, IMeeting } from "../../../contexts/interfaces";
import { ListItem } from "@rneui/themed";
import NotFound from "../../../commonComponents/NotFound";
import { Context as PreachersContext } from "../../../contexts/PreachersContext";
import { Context as AuthContext } from "../../../contexts/AuthContext";
import { useNavigation } from "@react-navigation/native";
import IconDescriptionValue from "../../../commonComponents/IconDescriptionValue";
import IconContainer from "../../../commonComponents/IconContainer";
import IconLink from "../../../commonComponents/IconLink";
import useLocaLization from "../../../hooks/useLocalization";
import { audioVideoTranslations } from "../translations";
import { mainTranslations } from "../../../../localization";
import { Context as SettingsContext } from "../../../contexts/SettingsContext";

interface AudioVideoProps {
    meeting: IMeeting,
    audioVideo: IAudioVideo,
    shouldAutomaticallyExpand?: boolean;
}

const AudioVideo: React.FC<AudioVideoProps> = ({ audioVideo, meeting, shouldAutomaticallyExpand = true }) => {
    const [expanded, setExpanded] = useState<boolean>(shouldAutomaticallyExpand && new Date(meeting.date).toLocaleDateString("pl-PL") === new Date().toLocaleDateString("pl-PL"));
    const navigation = useNavigation();
    const scheduleCardStyles = useScheduleCardStyles();
    const palette = usePalette();
    const {state} = useContext(PreachersContext)
    const authContext = useContext(AuthContext)
    const settingsContext = useContext(SettingsContext);
    const audioVideoTranslate = useLocaLization(audioVideoTranslations)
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
                
                <MaterialCommunityIcons name={scheduleIcons.audio} size={22} color={palette.dark ? palette.accent : settingsContext.state.mainColor} />
                <ListItem.Content>
                    <ListItem.Title style={[scheduleCardStyles.heading, { fontSize: 17 + settingsContext.state.fontIncrement }]}>{dateToDisplay} { new Date(meeting.date).toLocaleDateString("pl-PL") === new Date().toLocaleDateString("pl-PL") && mainTranslate.t("today") }</ListItem.Title>
                </ListItem.Content>
                </>
            }
            isExpanded={expanded}
            onPress={() => {
                setExpanded(!expanded);
            }}
        >
        <View style={[scheduleCardStyles.body, scheduleCardStyles.separator]}>
            {audioVideo ? <>
    
                    <IconDescriptionValue 
                        iconName="laptop"
                        description={audioVideoTranslate.t("videoOperatorLabel")}
                        value={audioVideo.videoOperator?.name}
                    />
                    
                    {audioVideo.audioOperator && <IconDescriptionValue 
                        iconName="audio-video"
                        description={audioVideoTranslate.t("audioOperatorLabel")}
                        value={audioVideo.audioOperator?.name}
                    />}
                    <IconDescriptionValue 
                        iconName="microphone"
                        description={audioVideoTranslate.t("mic1Label")}
                        value={audioVideo.microphone1Operator?.name}
                    />
        
                    {audioVideo.microphone2Operator && <IconDescriptionValue 
                        iconName="microphone-outline"
                        description={audioVideoTranslate.t("mic2Label")}
                        value={audioVideo.microphone2Operator?.name}
                    />}
                    {((state.preacher && state.preacher.roles?.includes('can_edit_audio_video')) || authContext.state.whoIsLoggedIn === "admin") && <IconContainer>
                        <IconLink 
                            onPress={() => navigation.navigate("Audio Edit", { meeting, audioVideo })}
                            iconName="pencil"
                            description={audioVideoTranslate.t("editText")}
                        />
                        <IconLink 
                            onPress={() => navigation.navigate("Audio Delete Confirm", { meeting, audioVideo })}
                            iconName="trash-can"
                            description={audioVideoTranslate.t("deleteText")}
                        />
                    </IconContainer>}
          
                
                
            </> : <>
               
                    <NotFound title={audioVideoTranslate.t("noEntryText")} />
                    {((state.preacher && state.preacher.roles?.includes("can_edit_audio_video")) || authContext.state.whoIsLoggedIn === "admin") && (
                        <IconLink 
                            onPress={() => navigation.navigate("Audio New", { meeting })}
                            iconName="plus"
                            isCentered
                            description={audioVideoTranslate.t("addText")}
                        />
                    )}
            
                
        
            </>}
            
        </View>
      </ListItem.Accordion>

        </View>
       
    )
}


export default AudioVideo;