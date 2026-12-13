import { accentTint, themedStyles, usePalette } from "../helpers/appearance";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Switch } from "@rneui/base";
import React, { PropsWithChildren, useContext, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Text from "./ThemedText";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import tinycolor from "tinycolor2";
import Label from "./Label";
import { usePlannerDockInset } from "../navigators/PlannerTabs";
import { Context as SettingsContext } from "../contexts/SettingsContext";

export default function ScheduleForm({ children }: PropsWithChildren) {
  const styles = useStyles();
  const dockInset = usePlannerDockInset();
  const palette = usePalette();
  const { state: { mainColor } } = useContext(SettingsContext);

  return (
    <KeyboardAwareScrollView
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: palette.dark ? palette.background : accentTint(mainColor, "#fff", 5) }}
      contentContainerStyle={[styles.scrollContent, { paddingBottom: dockInset }]}
    >
      <View style={styles.content}>{children}</View>
    </KeyboardAwareScrollView>
  );
}

export function ScheduleFormSection({ children, title, icon, collapsible = false }: PropsWithChildren<{
  title: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>["name"];
  collapsible?: boolean;
}>) {
  const styles = useStyles();
  const palette = usePalette();
  const { state: { mainColor, fontIncrement } } = useContext(SettingsContext);
  const accent = palette.dark ? palette.accent : tinycolor.mix(mainColor, "#13232e", 40).toHexString();

  const [expanded, setExpanded] = useState(false);
  const showContent = !collapsible || expanded;
  const heading = (
    <>
      <View style={[styles.icon, { backgroundColor: accentTint(accent, palette.surface, 13) }]}>
        <MaterialCommunityIcons name={icon} size={20} color={accent} />
      </View>
      <Text accessibilityRole={collapsible ? undefined : "header"} style={[styles.title, { fontSize: 17 + fontIncrement }]}>{title}</Text>
    </>
  );

  return (
    <View style={collapsible ? styles.preview : [styles.section, { borderColor: palette.dark ? palette.border : accentTint(mainColor, "#fff", 18) }]}>
      {collapsible ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={() => setExpanded(open => !open)}
          style={[styles.heading, showContent && styles.headingSpacing]}
        >
          {heading}
          <MaterialCommunityIcons name={expanded ? "chevron-up" : "chevron-down"} size={22} color={accent} />
        </Pressable>
      ) : (
        <View style={[styles.heading, styles.headingSpacing]}>{heading}</View>
      )}
      {showContent && children}
    </View>
  );
}

export function ScheduleFormSwitch({ label, value, onValueChange }: {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  const styles = useStyles();
  const palette = usePalette();
  const { state: { mainColor } } = useContext(SettingsContext);

  return (
    <View style={styles.switchRow}>
      <Label text={label} style={styles.switchLabel} />
      <Switch accessibilityLabel={label} value={value} onValueChange={onValueChange} color={palette.dark ? palette.accent : mainColor} />
    </View>
  );
}

const useStyles = themedStyles(palette => StyleSheet.create({
  scrollContent: { flexGrow: 1 },
  content: {
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    padding: 16,
    paddingBottom: 32,
    gap: 14,
  },
  section: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
  },
  preview: {
    backgroundColor: palette.field,
    borderColor: palette.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headingSpacing: {
    marginBottom: 8,
  },
  icon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: palette.field,
  },
  switchLabel: {
    flex: 1,
  },
  title: {
    flex: 1,
    color: palette.text,
    fontFamily: "InterSemiBold",
  },
}));
