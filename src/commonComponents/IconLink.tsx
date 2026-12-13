import { usePalette } from "../helpers/appearance";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useContext } from "react";
import { Pressable, StyleSheet } from "react-native";
import Text from "./ThemedText";
import { Context as SettingsContext } from "../contexts/SettingsContext";

interface IconLinkProps {
  onPress: Function;
  iconName: string;
  description: string;
  color?: string;
  isCentered?: boolean;
}

const IconLink: React.FC<IconLinkProps> = ({
  onPress,
  iconName,
  description,
  color,
  isCentered,
}) => {
  const palette = usePalette();
  const settingsContext = useContext(SettingsContext);
  return (
    <Pressable onPress={() => onPress()}>
      <Text
        style={[
          styles.link,
          {
            color: color || (palette.dark ? palette.accent : settingsContext.state.mainColor),
            textAlign: isCentered ? "center" : "left",
            paddingVertical: 10 + settingsContext.state.fontIncrement
          },
          {fontSize: 17 + settingsContext.state.fontIncrement}
        ]}
      >
        <MaterialCommunityIcons size={18 + settingsContext.state.fontIncrement} name={iconName} />
        <Text> </Text>
        <Text>{description}</Text>
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  link: {
    fontSize: 17,
    paddingVertical: 10,
  },
});

export default IconLink;
