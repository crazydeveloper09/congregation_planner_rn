import { usePalette, type AppearanceMode } from "../../helpers/appearance";
import TopMenu from "../../commonComponents/TopMenu";
import { localizedText } from "../../i18n/text";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import tinycolor from "tinycolor2";
import { useScheduleCardStyles } from "../../commonComponents/scheduleCardStyles";
import { Context as PreachersContext } from "../../contexts/PreachersContext";
import React, { useContext, useState } from "react";
import { Linking, Platform, Pressable, StyleSheet } from "react-native";
import { Text, View } from "react-native";
import { Context as AuthContext } from "../../contexts/AuthContext";
import packageJson from "../../../package.json";
import useLocaLization from "../../hooks/useLocalization";
import { mainTranslations } from "../../../localization";
import { Context as SettingsContext } from "../../contexts/SettingsContext";
import { Slider, Switch } from "@rneui/base";
import { ScrollView } from "react-native";
import SectionTitle from "./components/SectionTitle";
import SectionLink from "./components/SectionLink";
import SectionButton from "./components/SectionButton";
import { preachersTranslations } from "../Preachers/translations";
import { authTranslations } from "../Congregation/translations";
import { settingsTranslations } from "./translations";
import { requestAppReview } from "../../helpers/review";

const SettingsScreen: React.FC = () => {
  const scheduleCardStyles = useScheduleCardStyles();
  const auth = useContext(AuthContext);
  const { state: { preacher } } = useContext(PreachersContext);
  const canEditWeeklyPlan = auth.state.whoIsLoggedIn === "admin" ||
    (auth.state.whoIsLoggedIn === "preacher" && preacher?.roles?.includes("can_edit_weekly_plans"));
  const mainTranslate = useLocaLization(mainTranslations);
  const preacherTranslate = useLocaLization(preachersTranslations);
  const congregationTranslate = useLocaLization(authTranslations);
  const settingsTranslate = useLocaLization(settingsTranslations);
  const { state, changeMainColor, changeAppearance, incrementFont, changeFormat } =
    useContext(SettingsContext);
  const [fontIncrement, setFontIncrement] = useState<number>(
    state.fontIncrement || 0
  );
  const [format12h, setFormat12h] = useState(state.format12h || false);

  const palette = usePalette();
  const modes: AppearanceMode[] = ["system", "light", "dark"];
  const modeLabels = [
    localizedText("Systemowy", "System"),
    localizedText("Jasny", "Light"),
    localizedText("Ciemny", "Dark"),
  ];

  const availableColors = [
    "#1F8AAD",
    "#847577",
    "#AD1F64",
    "#AD1F1F",
    "#1FAD4F",
    "#A58940",
    "#629B48",
    "#7A6E9B",
    "#662389",
    "#8A2177",
    "#225354",
    "#6D4420",
    "#19482A",
    "#19315C",
  ];

  return (
    <ScrollView contentContainerStyle={styles.page}>
      {canEditWeeklyPlan && (
        <View style={scheduleCardStyles.card}>
          <SectionTitle iconName="calendar-week" value={localizedText("Harmonogramy", "Schedules")} />
          <SectionLink screen="ScheduleSettings" iconName="calendar-clock"
            description={localizedText("Stały plan tygodnia", "Weekly schedule")} />
        </View>
      )}

      <View style={scheduleCardStyles.card}>
        <SectionTitle iconName="account-group-outline" value={congregationTranslate.t("sectionLabel")} />
        <SectionLink screen="Cong" iconName="information-outline" description={settingsTranslate.t("infoLabel")} />
        {auth.state.whoIsLoggedIn === "admin" &&
          <SectionLink screen="Preachers" iconName="account" description={preacherTranslate.t("sectionText")} />}
        {auth.state.userID?.toString().replaceAll("\"", "") === "631272d87f4cd20016d2db19" &&
          auth.state.whoIsLoggedIn === "preacher" && (
            <SectionLink screen="PreacherTerritories" params={{ preacherID: auth.state.preacherID }}
              iconName="map" description={localizedText("Moje tereny", "My territories")} />
          )}
      </View>

      <View style={scheduleCardStyles.card}>
        <SectionTitle iconName="palette-outline" value={settingsTranslate.t("customizeSectionLabel")} />
        <View style={[scheduleCardStyles.body, scheduleCardStyles.separator, styles.control]}>
          <Text style={[scheduleCardStyles.heading, { fontSize: 15 + state.fontIncrement }]}>
            {localizedText("Motyw", "Appearance")}
          </Text>
          <TopMenu
            alignToContent
            state={modeLabels[modes.indexOf(state.appearance)]}
            data={modeLabels}
            icons={["theme-light-dark", "weather-sunny", "weather-night"]}
            updateState={label => changeAppearance(modes[modeLabels.indexOf(label)])}
          />
        </View>
        <View style={[scheduleCardStyles.body, scheduleCardStyles.separator, styles.control]}>
          <Text style={[scheduleCardStyles.heading, { fontSize: 15 + state.fontIncrement }]}>
            {settingsTranslate.t("chooseColor")}
          </Text>
          <View style={styles.swatches}>
            {availableColors.map(color => {
              const selected = state.mainColor?.toLowerCase() === color.toLowerCase();
              return (
                <Pressable key={color} accessibilityRole="button" accessibilityLabel={`${settingsTranslate.t("chooseColor")} ${color}`}
                  accessibilityState={{ selected }} onPress={() => changeMainColor(color)}
                  style={[styles.swatch, selected && { borderColor: color }]}>
                  <View style={[styles.sample, { backgroundColor: color }]}>
                    {selected && <MaterialCommunityIcons name="check" size={19}
                      color={tinycolor.mostReadable(color, ["#fff", "#142533"]).toHexString()} />}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
        <View style={[scheduleCardStyles.body, scheduleCardStyles.separator, styles.control]}>
          <View style={styles.controlRow}>
            <Text style={[scheduleCardStyles.heading, styles.controlLabel, { fontSize: 15 + state.fontIncrement }]}>
              {settingsTranslate.t("fontIncreaseLabel")}
            </Text>
            <Text style={scheduleCardStyles.caption}>+{fontIncrement}</Text>
          </View>
          <Slider value={fontIncrement} onValueChange={setFontIncrement} onSlidingComplete={value => incrementFont(value)}
            step={1} maximumValue={10} thumbTouchSize={{ width: 44, height: 44 }}
            thumbTintColor={palette.accent} minimumTrackTintColor={palette.accent} />
        </View>
        <View style={[scheduleCardStyles.body, scheduleCardStyles.separator, styles.controlRow]}>
          <Text style={[scheduleCardStyles.heading, styles.controlLabel, { fontSize: 15 + state.fontIncrement }]}>
            {settingsTranslate.t("12hFormat")}
          </Text>
          <Switch accessibilityLabel={settingsTranslate.t("12hFormat")} color={palette.accent} value={format12h}
            onValueChange={value => { setFormat12h(value); changeFormat(value); }} />
        </View>
      </View>

      <View style={scheduleCardStyles.card}>
        <SectionTitle iconName="handshake-outline" value={settingsTranslate.t("contributionLabel")} />
        <SectionLink screen="Translate" iconName="google-translate" description={settingsTranslate.t("translateLabel")} />
        <SectionLink screen="Suggestion" iconName="message-reply-text-outline" description={settingsTranslate.t("feedbackLabel")} />
        <SectionLink screen="Error" iconName="bug" description={settingsTranslate.t("issueLabel")} />
        {Platform.OS !== "web" && <SectionButton onPress={() => requestAppReview()}
          iconName="star-outline" description={settingsTranslate.t("rateAppLabel")} />}
        <SectionButton onPress={() => Linking.openURL("https://ko-fi.com/congregationplanner")}
          iconName="coffee-outline" description={settingsTranslate.t("donateLabel")} />
      </View>

      <View style={scheduleCardStyles.card}>
        <SectionTitle iconName="file-document-outline" value={settingsTranslate.t("lawLabel")} />
        <SectionLink screen={`Policy_${mainTranslate.locale === "pl" ? "pl" : "en"}`} iconName="file-document" description={settingsTranslate.t("policyLabel")} />
      </View>
      <View style={scheduleCardStyles.card}>
        <SectionButton iconName="power" description={settingsTranslate.t("logOutLabel")} onPress={() => auth.signOut()} destructive />
      </View>
      <View style={styles.footer}>
        <Text style={[scheduleCardStyles.caption, styles.versionText, { fontSize: 12 + state.fontIncrement }]}>
          {settingsTranslate.t("copyrightLabel")}
        </Text>
        <Text style={[scheduleCardStyles.caption, styles.versionText, { fontSize: 12 + state.fontIncrement }]}>
          {settingsTranslate.t("versionLabel")} {packageJson.version}
        </Text>
      </View>
    </ScrollView>
  );
};

export default SettingsScreen;


const styles = StyleSheet.create({
  page: { width: "100%", maxWidth: 760, alignSelf: "center", paddingHorizontal: 16, paddingTop: 16, paddingBottom: 36, gap: 12 },
  control: { gap: 7 },
  controlRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  controlLabel: { flex: 1 },
  swatches: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  swatch: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: "transparent", alignItems: "center", justifyContent: "center" },
  sample: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  footer: { paddingTop: 6, gap: 4 },
  versionText: { textAlign: "center" },
});
