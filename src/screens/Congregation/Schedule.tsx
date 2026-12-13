import { localizedText } from "../../i18n/text";
import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import Text from "../../commonComponents/ThemedText";
import { getScheduleRules, saveScheduleRules, ScheduleRule, validScheduleRules } from "../../api/monthlyPlan";
import Button from "../../commonComponents/Button";
import Loading from "../../commonComponents/Loading";
import { useFormStyles } from "../defaultStyles";
import ScheduleFields from "./components/ScheduleFields";

export default function ScheduleSettings() {
    const formStyles = useFormStyles();
  const [rules, setRules] = useState<ScheduleRule[]>();
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    getScheduleRules().then(result => { if (mounted) setRules(result); })
      .catch(() => { if (mounted) setMessage(localizedText("Nie udało się wczytać planu.", "Could not load the schedule.")); });
    return () => { mounted = false; };
  }, []);

  async function save() {
    if (!rules || !validScheduleRules(rules)) {
      setMessage(localizedText("Uzupełnij miejsca i godziny w formacie HH:MM.", "Enter locations and times in HH:MM format."));
      return;
    }
    setSaving(true);
    try {
      await saveScheduleRules(rules);
      setMessage(localizedText("Zapisano plan tygodnia.", "Weekly schedule saved."));
    } catch (error) {
      const response = isAxiosError<{ message?: string }>(error) ? error.response : undefined;
      setMessage(response?.data?.message || (localizedText("Nie udało się zapisać planu.", "Could not save the schedule.")));
    } finally {
      setSaving(false);
    }
  }

  return <ScrollView style={[formStyles.surface, styles.screen]} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    {!rules && !message && <Loading />}
    {rules && <><ScheduleFields rules={rules} onChange={setRules} /><Button title={localizedText("Zapisz plan tygodnia", "Save weekly schedule")} onPress={save} isLoading={saving} /></>}
    {!!message && <Text accessibilityLiveRegion="polite">{message}</Text>}
  </ScrollView>;
}

const styles = StyleSheet.create({ screen: { paddingHorizontal: 14 }, content: { width: "100%", maxWidth: 680, alignSelf: "center", paddingBottom: 24 } });
