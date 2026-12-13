import { themedStyles } from "../helpers/appearance";
import tinycolor from "tinycolor2";
import { Platform, StyleSheet, ViewStyle } from "react-native";

export const defaultDropdownStyles = (fontIncrement: number, accent?: string) =>
  StyleSheet.create({
    container: {
      minHeight: 50,
      paddingVertical: 12 + fontIncrement,
      borderColor: accent ? tinycolor.mix(accent, "#d7e3ea", 94).toHexString() : "#d6e1e7",
      backgroundColor: "#f6f9fa",
      borderRadius: accent ? 14 : 10,
    },
    placeholder: {
      fontSize: 15 + fontIncrement,
      color: "#526473",
      fontFamily: "InterRegular",
    },
    text: {
      fontSize: 15 + fontIncrement,
      color: "#142533",
      fontFamily: "InterRegular",
    },
  });

export const defaultSwitchStyles = (
  fontIncrement: number,
  isTurnedOn: boolean,
  placement: "left" | "right"
) => {
  const isIOS = Platform.OS === 'ios';
  const isAndroid = Platform.OS === 'android';
  const initialScale = isAndroid ? 1.3 : 1.0;
  const incrementDivider = isAndroid ? 10 : 20;
  const androidNotTurnedOn = isAndroid && !isTurnedOn;
  const biggerFont = fontIncrement >= 6;
  const iosRight = isIOS && placement === 'right' && fontIncrement >= 6;
  const leftStyles: ViewStyle =
    placement === "left"
      ? {
          alignSelf: "flex-start",
          marginLeft: androidNotTurnedOn ? biggerFont ? 20 : 2 : biggerFont ? 10 : 2,
          marginVertical: isAndroid ? 10 : 20,
        }
      : {};
  const rightStyles = iosRight ? { marginRight: 10 } : {}

  return StyleSheet.create({
    container: {
      transform: [{ scale: initialScale + fontIncrement / incrementDivider }],
      ...leftStyles,
      ...rightStyles
    },
  });
};


export const useFormStyles = themedStyles(palette => StyleSheet.create({
  surface: { backgroundColor: palette.background },
  heading: { color: palette.text, fontFamily: "InterSemiBold", fontSize: 19, marginTop: 16 },
  action: { borderTopWidth: 1, borderTopColor: palette.border, paddingTop: 16, marginTop: 18 },
  columns: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  column: { flexGrow: 1, flexBasis: "45%", minWidth: 130 },
  content: {
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    backgroundColor: palette.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: 16,
    paddingVertical: 18,
    marginTop: 8,
    marginBottom: 24,
  },
}));
