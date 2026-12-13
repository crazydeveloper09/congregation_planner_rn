import { themedStyles } from "../helpers/appearance";
import { StyleSheet } from "react-native";

export const useScheduleCardStyles = themedStyles(palette => StyleSheet.create({
  card: { backgroundColor: palette.surface, borderRadius: 12, overflow: "hidden" },
  listCard: { marginBottom: 10 },
  header: {
    backgroundColor: "transparent", minHeight: 55, flexDirection: "row",
    alignItems: "center", gap: 10, paddingHorizontal: 13, borderLeftWidth: 3,
  },
  body: { paddingHorizontal: 16, paddingVertical: 11 },
  separator: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.border },
  heading: { color: palette.text, fontFamily: "InterSemiBold" },
  caption: { color: palette.muted, fontFamily: "InterRegular" },
}));
