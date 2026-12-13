import { themedStyles } from "../../../helpers/appearance";
import { localizedText } from "../../../i18n/text";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { PropsWithChildren, useContext } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Text from "../../../commonComponents/ThemedText";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import tinycolor from "tinycolor2";
import { Context as SettingsContext } from "../../../contexts/SettingsContext";

export default function AuthLayout({ title, step, onBack, onLogin, children }: PropsWithChildren<{
  title: string;
  step?: 1 | 2 | 3 | 4;
  onBack?: () => void;
  onLogin?: () => void;
}>) {
  const styles = useStyles();
  const { state: { mainColor, fontIncrement } } = useContext(SettingsContext);
  const fill = tinycolor.mix(mainColor, "#153646", 27).toHexString();
  const labels = [localizedText("Konto", "Account"), localizedText("Weryfikacja", "Verification"), localizedText("Plan tygodnia", "Weekly plan"), localizedText("Głosiciele", "Publishers")];

  return <SafeAreaView edges={["top"]} style={[styles.safe, { backgroundColor: fill }]}>
    <KeyboardAwareScrollView style={styles.scroll} contentContainerStyle={styles.content} enableOnAndroid
      keyboardShouldPersistTaps="handled">
      <View style={styles.hero}>
        {onBack && <Pressable accessibilityRole="button" accessibilityLabel={localizedText("Wróć", "Back")} onPress={onBack} style={styles.back}>
          <MaterialCommunityIcons name="arrow-left" size={23} color="white" />
        </Pressable>}
        <View style={styles.mark}><MaterialCommunityIcons name="calendar-week-outline" size={29} color="white" /></View>
        <Text style={[styles.brand, { fontSize: 22 + fontIncrement }]}>Congregation Planner</Text>
        <Text accessibilityRole="header" style={[styles.title, { fontSize: 29 + fontIncrement }]}>{title}</Text>
        {onLogin && <Pressable accessibilityRole="button" onPress={onLogin} style={({ pressed }) => [styles.login, pressed && styles.pressed]}>
          <MaterialCommunityIcons name="login" size={20} color="white" />
          <Text style={[styles.loginText, { fontSize: 14 + fontIncrement }]}>
            {localizedText("Mam już konto – zaloguj mnie", "I already have an account – sign in")}
          </Text>
        </Pressable>}
      </View>
      <View style={styles.sheet}>
        <View style={styles.body}>
          {step && <View accessibilityLabel={localizedText("Krok %{step} z 4: %{label}", "Step %{step} of 4: %{label}", { step, label: labels[step - 1] })} style={styles.steps}>
            {labels.map((label, index) => {
              const number = index + 1;
              return <View key={label} style={styles.step}>
                <View style={styles.markerRow}>
                  {index > 0 && <View style={[styles.connector, styles.leftConnector, number <= step && { backgroundColor: fill }]} />}
                  {index < labels.length - 1 && <View style={[styles.connector, styles.rightConnector, number < step && { backgroundColor: fill }]} />}
                  <View style={[styles.stepMarker, number <= step && { backgroundColor: fill }]}>
                    {number < step ? <MaterialCommunityIcons name="check" color="white" size={16} /> :
                      <Text style={[styles.stepNumber, number === step && { color: "white" }]}>{number}</Text>}
                  </View>
                </View>
                <Text style={[styles.stepLabel, number === step && styles.activeLabel]}>{label}</Text>
              </View>;
            })}
          </View>}
          {children}
        </View>
      </View>
    </KeyboardAwareScrollView>
  </SafeAreaView>;
}

const useStyles = themedStyles(palette => StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flex: 1 },
  content: { flexGrow: 1 },
  hero: { width: "100%", maxWidth: 690, alignSelf: "center", paddingHorizontal: 24, paddingTop: 16, paddingBottom: 28, gap: 7 },
  back: { width: 44, height: 44, borderRadius: 13, backgroundColor: "#ffffff22", alignItems: "center", justifyContent: "center", marginBottom: 5 },
  mark: { width: 51, height: 51, borderRadius: 15, backgroundColor: "#ffffff22", alignItems: "center", justifyContent: "center", marginBottom: 3 },
  brand: { color: "#fff", fontFamily: "SatisfyRegular" },
  title: { color: "#fff", fontFamily: "InterSemiBold", letterSpacing: -0.5 },
  login: { minHeight: 44, alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#ffffff22", borderRadius: 22, paddingHorizontal: 14, marginTop: 10 },
  loginText: { color: "#fff", fontFamily: "InterSemiBold", flexShrink: 1 },
  pressed: { opacity: 0.7 },
  sheet: { flexGrow: 1, backgroundColor: palette.surface, borderTopLeftRadius: 25, borderTopRightRadius: 25 },
  body: { width: "100%", maxWidth: 690, alignSelf: "center", paddingHorizontal: 22, paddingTop: 20, paddingBottom: 42, gap: 10 },
  steps: { width: "100%", flexDirection: "row", paddingBottom: 14 },
  step: { flex: 1, minWidth: 0, gap: 7 },
  markerRow: { height: 28, alignItems: "center", justifyContent: "center" },
  connector: { position: "absolute", top: 13, height: 2, width: "50%", backgroundColor: palette.border },
  leftConnector: { left: 0 },
  rightConnector: { right: 0 },
  activeLabel: { color: palette.text },
  stepMarker: { width: 28, flexShrink: 0, height: 28, borderRadius: 14, backgroundColor: palette.field, alignItems: "center", justifyContent: "center" },
  stepNumber: { color: palette.muted, fontFamily: "InterSemiBold" },
  stepLabel: { paddingHorizontal: 2, color: palette.muted, textAlign: "center", fontSize: 11, fontFamily: "InterSemiBold" },
}));
