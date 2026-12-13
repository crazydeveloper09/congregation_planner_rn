import { accentTint, themedStyles, usePalette } from "../../../helpers/appearance";
import { localizedText } from "../../../i18n/text";
import { scheduleIcons } from "../../../helpers/scheduleIcons";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getLocales } from "expo-localization";
import { useContext, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import Text from "../../../commonComponents/ThemedText";
import tinycolor from "tinycolor2";
import { normalizeScheduleTime, ScheduleKind, ScheduleRule } from "../../../api/monthlyPlan";
import Button from "../../../commonComponents/Button";
import MyInput from "../../../commonComponents/MyInput";
import { Context as SettingsContext } from "../../../contexts/SettingsContext";

const sections = [
  { kind: "meetings", pl: "Zebrania", en: "Meetings", icon: scheduleIcons.meetings },
  { kind: "ministry", pl: "Zbiórki", en: "Field service meetings", icon: scheduleIcons.ministry },
  { kind: "carts", pl: "Wózki", en: "Carts", icon: scheduleIcons.carts },
] as const;

const days = [1, 2, 3, 4, 5, 6, 0];
type Draft = { rule: ScheduleRule; index?: number };
type Errors = { start?: string; end?: string; place?: string; duplicate?: string };

export default function ScheduleFields({ rules, onChange }: { rules: ScheduleRule[]; onChange: (rules: ScheduleRule[]) => void }) {
  const styles = useStyles();
  const palette = usePalette();
  const { state: { mainColor, fontIncrement } } = useContext(SettingsContext);
  const accent = palette.dark ? palette.accent : tinycolor.mix(mainColor, "#13232e", 33).toHexString();
  const tint = accentTint(palette.dark ? palette.accent : mainColor, palette.surface, 13);
  const locale = getLocales()[0];
  const weekday = (day: number, width: "short" | "long") => new Intl.DateTimeFormat(locale.languageTag, {
    weekday: width, timeZone: "UTC",
  }).format(new Date(Date.UTC(2026, 0, 4 + day)));
  const meetingName = (type: ScheduleRule["meetingType"]) => type === "weekend"
    ? (localizedText("Weekendowe", "Weekend"))
    : (localizedText("W tygodniu", "Midweek"));
  const [draft, setDraft] = useState<Draft>();
  const [errors, setErrors] = useState<Errors>({});

  function open(kind: ScheduleKind, index?: number) {
    setErrors({});
    const rule: ScheduleRule = index === undefined
      ? { kind, weekday: 1, start: "", ...(kind === "meetings" && { meetingType: "midweek" }) }
      : { ...rules[index] };
    setDraft({ rule, index });
  }

  function update(patch: Partial<ScheduleRule>) {
    setDraft(current => current && { ...current, rule: { ...current.rule, ...patch } });
    setErrors({});
  }

  function commit() {
    if (!draft) return;
    const { rule, index } = draft;
    const start = normalizeScheduleTime(rule.start);
    const end = normalizeScheduleTime(rule.end);
    const place = rule.place?.trim() ?? "";
    const nextErrors: Errors = {};
    if (!start) nextErrors.start = localizedText("Wpisz poprawną godzinę, np. 9:00.", "Enter a valid time, e.g. 9:00.");
    if (rule.kind !== "meetings" && !place) nextErrors.place = localizedText("Wpisz nazwę miejsca.", "Enter the location.");
    if (rule.kind === "carts") {
      if (!end) nextErrors.end = localizedText("Wpisz poprawną godzinę, np. 11:30.", "Enter a valid time, e.g. 11:30.");
      else if (start && end <= start) nextErrors.end = localizedText("Koniec musi być później niż początek.", "End time must be after start time.");
    }
    const duplicate = rules.some((existing, position) => {
      if (position === index || existing.kind !== rule.kind || existing.weekday !== rule.weekday) return false;
      const samePlace = existing.place?.trim().toLowerCase() === place.toLowerCase();
      if (rule.kind === "carts") return samePlace;
      if (normalizeScheduleTime(existing.start) !== start) return false;
      return rule.kind === "meetings" ? existing.meetingType === rule.meetingType : samePlace;
    });
    if (duplicate) nextErrors.duplicate = rule.kind === "carts"
      ? (localizedText("To miejsce ma już termin w tym dniu.", "This location already has a time on this day."))
      : (localizedText("Ten termin jest już na liście.", "This time is already listed."));
    if (!start || Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    const entry = { ...rule, start, ...(rule.kind === "carts" && { end }), ...(rule.kind !== "meetings" && { place }) };
    onChange(index === undefined ? [...rules, entry] : rules.map((existing, position) => position === index ? entry : existing));
    setDraft(undefined);
  }

  return (
    <View style={styles.root}>
      {sections.map(section => (
        <View key={section.kind} style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.symbol, { backgroundColor: tint }]}>
              <MaterialCommunityIcons name={section.icon} size={21} color={accent} />
            </View>
            <Text accessibilityRole="header" style={[styles.sectionTitle, { fontSize: 17 + fontIncrement }]}>{localizedText(section.pl, section.en)}</Text>
          </View>
          {rules.map((rule, index) => rule.kind === section.kind && (
            <Pressable key={index} accessibilityRole="button" onPress={() => open(rule.kind, index)}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: tint }]}>
              <View style={styles.rowCopy}>
                <Text style={[styles.rowTitle, { fontSize: 15 + fontIncrement }]}>
                  {weekday(rule.weekday, "long")} · {rule.start}{rule.end ? `–${rule.end}` : ""}
                </Text>
                <Text style={styles.rowDetail}>{rule.kind === "meetings" ? meetingName(rule.meetingType) : rule.place}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={22} color={accent} />
            </Pressable>
          ))}
          <Pressable accessibilityRole="button" onPress={() => open(section.kind)} style={styles.add}>
            <MaterialCommunityIcons name="plus" color={accent} size={19} />
            <Text style={[styles.addText, { color: accent }]}>{localizedText("Dodaj termin", "Add time")}</Text>
          </Pressable>
        </View>
      ))}

      <Modal visible={!!draft} transparent animationType="fade" onRequestClose={() => setDraft(undefined)}>
        <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          {draft && <View style={styles.editor} accessibilityViewIsModal>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.editorContent}>
              <View style={styles.editorHeader}>
                <Text accessibilityRole="header" style={[styles.title, { fontSize: 22 + fontIncrement }]}>
                  {draft.index === undefined ? (localizedText("Nowy termin", "New time")) : (localizedText("Edytuj termin", "Edit time"))}
                </Text>
                <Pressable accessibilityRole="button" accessibilityLabel={localizedText("Anuluj", "Cancel")} onPress={() => setDraft(undefined)} style={styles.close}>
                  <MaterialCommunityIcons name="close" size={23} color="#445764" />
                </Pressable>
              </View>
              <Text style={styles.fieldLabel}>{localizedText("Dzień tygodnia", "Day of week")}</Text>
              <View style={styles.options}>
                {days.map(day => {
                  const selected = day === draft.rule.weekday;
                  return <Pressable key={day} accessibilityRole="button" accessibilityLabel={weekday(day, "long")}
                    accessibilityState={{ selected }} onPress={() => update({ weekday: day })}
                    style={[styles.option, selected && { backgroundColor: tint, borderColor: accent }]}>
                    <Text style={selected ? { color: accent } : styles.rowDetail}>{weekday(day, "short")}</Text>
                  </Pressable>;
                })}
              </View>
              {draft.rule.kind === "meetings" ? <>
                <Text style={styles.fieldLabel}>{localizedText("Rodzaj zebrania", "Meeting type")}</Text>
                <View style={styles.options}>
                  {(["midweek", "weekend"] as const).map(type => {
                    const selected = type === draft.rule.meetingType;
                    return <Pressable key={type} accessibilityRole="button" accessibilityState={{ selected }}
                      onPress={() => update({ meetingType: type })}
                      style={[styles.option, selected && { backgroundColor: tint, borderColor: accent }]}>
                      <Text style={selected ? { color: accent } : styles.rowDetail}>{meetingName(type)}</Text>
                    </Pressable>;
                  })}
                </View>
              </> : <MyInput label={localizedText("Miejsce", "Location")} value={draft.rule.place ?? ""} maxLength={160}
                error={errors.place} onChangeText={place => update({ place })} />}
              <View style={styles.options}>
                <View style={styles.field}><MyInput label={localizedText("Początek", "Start")} placeholder="9:00" value={draft.rule.start}
                  error={errors.start} onChangeText={start => update({ start })} /></View>
                {draft.rule.kind === "carts" && <View style={styles.field}><MyInput label={localizedText("Koniec", "End")} placeholder="11:30"
                  value={draft.rule.end ?? ""} error={errors.end} onChangeText={end => update({ end })} /></View>}
              </View>
              {!!errors.duplicate && <Text accessibilityRole="alert" style={styles.error}>{errors.duplicate}</Text>}
              <Button title={draft.index === undefined ? (localizedText("Dodaj do planu", "Add to schedule")) : (localizedText("Zatwierdź termin", "Apply changes"))} onPress={commit} />
              {draft.index !== undefined && <Pressable accessibilityRole="button" style={styles.remove} onPress={() => {
                onChange(rules.filter((_, position) => position !== draft.index));
                setDraft(undefined);
              }}><Text style={styles.error}>{localizedText("Usuń termin z planu", "Remove from schedule")}</Text></Pressable>}
            </ScrollView>
          </View>}
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const useStyles = themedStyles(palette => StyleSheet.create({
  root: { paddingVertical: 12, gap: 12 },
  section: { backgroundColor: palette.surface, borderRadius: 16, borderWidth: 1, borderColor: palette.border, paddingHorizontal: 13 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12 },
  symbol: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  sectionTitle: { flex: 1, color: palette.text, fontFamily: "InterSemiBold" },
  row: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 52, borderTopWidth: 1, borderColor: "#eef2f4", paddingVertical: 9 },
  rowCopy: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: "InterSemiBold", color: palette.text },
  rowDetail: { color: palette.muted, fontFamily: "InterRegular" },
  add: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44 },
  addText: { fontFamily: "InterSemiBold" },
  backdrop: { flex: 1, justifyContent: "center", padding: 18, backgroundColor: "#12273588" },
  editor: { backgroundColor: palette.surface, borderRadius: 20, alignSelf: "center", width: "100%", maxWidth: 520, maxHeight: "94%" },
  editorContent: { padding: 18, gap: 8 },
  editorHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", gap: 8 },
  title: { color: palette.text, fontFamily: "InterSemiBold", flex: 1 },
  close: { width: 44, height: 44, justifyContent: "center", alignItems: "center" },
  fieldLabel: { color: palette.text, fontFamily: "InterSemiBold", marginTop: 4 },
  options: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  option: { minHeight: 44, paddingHorizontal: 9, justifyContent: "center", borderRadius: 9, borderWidth: 1, borderColor: palette.border },
  field: { flexGrow: 1, flexBasis: 125 },
  remove: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  error: { color: palette.danger, fontFamily: "InterSemiBold" },
}));
