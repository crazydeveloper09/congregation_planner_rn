import { themedStyles, usePalette } from "../helpers/appearance";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { format, isValid } from "date-fns";
import React, { useContext } from "react";
import { Pressable, StyleSheet, View, Platform } from "react-native";
import Text from "./ThemedText";
import DateTimePicker from "react-native-modal-datetime-picker";
import tinycolor from "tinycolor2";
import Label from "./Label";
import { Context as SettingsContext } from "../contexts/SettingsContext";

interface ChooseDateProps {
  date: Date;
  setDate: (date: Date) => void;
  setDateOpen: (open: boolean) => void;
  dateOpen: boolean;
  mode?: "date" | "datetime";
  label: string;
}

const ChooseDate: React.FC<ChooseDateProps> = (props) => {
  const styles = useStyles();
  const palette = usePalette();
  const { state: { mainColor, fontIncrement } } = useContext(SettingsContext);
  const backgroundColor = palette.dark ? palette.field : tinycolor.mix(mainColor, "#fff", 96).toHexString();
  const borderColor = palette.dark ? palette.border : tinycolor.mix(mainColor, "#fff", 79).toHexString();
  const accent = palette.dark ? palette.accent : tinycolor.mix(mainColor, "#13232e", 40).toHexString();

  return (
    <View>
      <Label text={props.label} />

      {Platform.OS === "web" ? (
        // WEB → używamy natywnego input
        <input
          type={props.mode === "datetime" ? "datetime-local" : "date"}
          aria-label={props.label}
          value={isValid(props.date) ? format(props.date, props.mode === "datetime" ? "yyyy-MM-dd'T'HH:mm" : "yyyy-MM-dd") : ""}
          onChange={event => {
            if (!event.target.value) return;
            const value = event.target.value;
            props.setDate(new Date(value.includes("T") ? value : `${value}T00:00:00`));
          }}
          style={{
            fontSize: 16 + fontIncrement,
            minHeight: 50,
            width: "100%",
            boxSizing: "border-box",
            padding: "8px 12px",
            border: `1px solid ${borderColor}`,
            borderRadius: 12,
            backgroundColor,
            color: palette.text,
            colorScheme: palette.dark ? "dark" : "light",
          }}
        />
      ) : (
        // MOBILE (iOS/Android)
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={props.label}
            onPress={() => props.setDateOpen(true)}
            style={[styles.inputContainer, { backgroundColor, borderColor }]}
          >
            <MaterialCommunityIcons name="calendar-clock" size={20} color={accent} />
            <Text style={[styles.value, { fontSize: 16 + fontIncrement }]}>
              {props.mode === "datetime"
                ? props.date.toLocaleString()
                : props.date.toLocaleDateString()}
            </Text>
            <MaterialCommunityIcons name="chevron-down" size={20} color={accent} />
          </Pressable>

          <DateTimePicker
            date={props.date}
            isDarkModeEnabled={palette.dark}
            onConfirm={(date) => {
              props.setDate(date);
              props.setDateOpen(false);
            }}
            onCancel={() => props.setDateOpen(false)}
            isVisible={props.dateOpen}
            mode={props.mode || "date"}
          />
        </>
      )}
    </View>
  );
};

const useStyles = themedStyles(palette => StyleSheet.create({
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  value: {
    flex: 1,
    color: palette.text,
    fontFamily: "InterRegular",
  },
}));

export default ChooseDate;
