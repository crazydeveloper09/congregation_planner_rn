import React, { useContext } from "react";
import { StyleSheet } from "react-native";
import { Context as SettingsContext } from "../contexts/SettingsContext";
import { Button } from "@rneui/base";

interface ButtonProps {
  title: string;
  onPress: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  color?: string;
  fontColor?: string;
  marginBottom?: number;
  isTransparent?: boolean;
}

const ButtonC: React.FC<ButtonProps> = ({
  title,
  onPress,
  isLoading,
  disabled,
  color,
  fontColor,
  marginBottom,
  isTransparent,
}) => {
  const settingsContext = useContext(SettingsContext);

  const background = color || settingsContext.state.mainColor;
  const foreground = fontColor || "#fff";

  return (
    <>
      <Button
        title={title}
        buttonStyle={[
          styles.button,
          {
            backgroundColor: background,
            marginBottom,
          },
          isTransparent && { borderWidth: 1, borderColor: foreground },
        ]}
        titleStyle={{
          fontFamily: "InterSemiBold",
          fontSize: 16 + settingsContext.state.fontIncrement,
          color: foreground,
        }}
        onPress={onPress}
        loading={isLoading}
        disabled={disabled || isLoading}
      />
    </>
  );
};

const styles = StyleSheet.create({
  button: {
    width: "100%",
    borderRadius: 10,
    minHeight: 48,
    paddingVertical: 12,
  },
});

export default ButtonC;
