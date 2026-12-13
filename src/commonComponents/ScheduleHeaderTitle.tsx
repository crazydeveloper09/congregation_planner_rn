import { StyleSheet, View } from "react-native";
import Text from "./ThemedText";

export default function ScheduleHeaderTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={[title, subtitle].filter(Boolean).join(", ")} style={styles.container}>
      <Text numberOfLines={1} style={styles.title}>{title}</Text>
      {!!subtitle && <Text numberOfLines={1} style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexShrink: 1, gap: 2 },
  title: { color: "white", fontFamily: "MontserratSemiBold", fontSize: 19 },
  subtitle: { color: "white", fontFamily: "InterRegular", fontSize: 12 },
});
