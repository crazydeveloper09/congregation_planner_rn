import { Button as PaperButton, HelperText } from "react-native-paper";
import { usePalette } from "../../helpers/appearance";
import { localizedText } from "../../i18n/text";
import { isAxiosError } from "axios";
import { useContext, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Text from "../../commonComponents/ThemedText";
import { changeMonthlyPlan, getScheduleRules, saveScheduleRules, ScheduleRule, validScheduleRules } from "../../api/monthlyPlan";
import Button from "../../commonComponents/Button";
import Loading from "../../commonComponents/Loading";
import { useScheduleCardStyles } from "../../commonComponents/scheduleCardStyles";
import { Context as AuthContext } from "../../contexts/AuthContext";
import { Context as PreachersContext } from "../../contexts/PreachersContext";
import { PreacherEntryForm } from "../Preachers/New";
import AuthLayout from "./components/AuthLayout";
import ScheduleFields from "./components/ScheduleFields";

export default function RegistrationSetup({ step }: { step: 3 | 4 }) {
  return step === 3 ? <ScheduleStep /> : <PreachersStep />;
}

function ScheduleStep() {
  const scheduleCardStyles = useScheduleCardStyles();
  const { advanceRegistration } = useContext(AuthContext);
  const [rules, setRules] = useState<ScheduleRule[]>();
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [readRevision, setReadRevision] = useState(0);

  useEffect(() => {
    let current = true;
    getScheduleRules().then(result => { if (current) setRules(result); })
      .catch(() => { if (current) setMessage(localizedText("Nie udało się wczytać stałego planu.", "Could not load the weekly schedule.")); });
    return () => { current = false; };
  }, [readRevision]);

  async function submit() {
    if (saving || !rules || !validScheduleRules(rules)) return;
    setSaving(true);
    setMessage("");
    try {
      await saveScheduleRules(rules);
      const month = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Europe/Warsaw", year: "numeric", month: "2-digit",
      }).formatToParts(new Date());
      const year = month.find(part => part.type === "year")?.value;
      const number = month.find(part => part.type === "month")?.value;
      for (const kind of new Set(rules.map(rule => rule.kind))) {
        await changeMonthlyPlan(kind, `${year}-${number}`, "generate");
      }
      await advanceRegistration();
    } catch (error) {
      const response = isAxiosError<{ message?: string }>(error) ? error.response : undefined;
      setMessage(response?.data?.message || (localizedText("Nie udało się przygotować pierwszego miesiąca. Spróbuj ponownie.", "Could not prepare the first month. Try again.")));
    } finally {
      setSaving(false);
    }
  }

  return <AuthLayout step={3} title={localizedText("Stały plan tygodnia", "Weekly schedule")}>
    {!!message && <Text accessibilityRole="alert" style={styles.error}>{message}</Text>}
    {rules ? <>
      <Text style={scheduleCardStyles.caption}>{localizedText("Z zapisanych terminów utworzymy harmonogram na bieżący miesiąc.", "We’ll use these recurring times to create this month’s schedule.")}</Text>
      <View pointerEvents={saving ? "none" : "auto"}>
        <ScheduleFields rules={rules} onChange={setRules} />
      </View>
      <Button title={localizedText("Zapisz i przejdź dalej", "Save and continue")} onPress={submit} isLoading={saving} />
    </> : message ? <Button title={localizedText("Spróbuj ponownie", "Try again")} onPress={() => {
      setMessage("");
      setReadRevision(value => value + 1);
    }} /> : <Loading />}
  </AuthLayout>;
}

function PreachersStep() {
  const palette = usePalette();
  const scheduleCardStyles = useScheduleCardStyles();
  const { finishRegistration } = useContext(AuthContext);
  const { state, loadAllPreachers } = useContext(PreachersContext);
  const [read, setRead] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    Promise.resolve(loadAllPreachers()).finally(() => { if (current) setRead(true); });
    return () => { current = false; };
  }, []);

  async function finish() {
    if (state.isLoading || finishing) return;
    setFinishing(true);
    try {
      await finishRegistration();
    } catch {
      setError(localizedText("Nie udało się zakończyć konfiguracji. Spróbuj ponownie.", "Could not finish setup. Try again."));
      setFinishing(false);
    }
  }

  const preachers = state.allPreachers ?? [];
  return <AuthLayout step={4} title={localizedText("Dodaj głosicieli", "Add publishers")}>
    <Text style={scheduleCardStyles.caption}>{localizedText("Głosicieli możesz też dodać później w ustawieniach zboru.", "You can also add publishers later in congregation settings.")}</Text>
    {read && preachers.length > 0 && <View style={[scheduleCardStyles.card, styles.list, { borderColor: palette.border }]}>
      {preachers.map(preacher => <Text key={preacher._id} style={[scheduleCardStyles.heading, styles.person]}>{preacher.name}</Text>)}
    </View>}
    <PreacherEntryForm onAdded={() => { void loadAllPreachers(); }} />
    {!!error && <HelperText type="error" visible accessibilityRole="alert">{error}</HelperText>}
    <PaperButton mode="outlined" disabled={state.isLoading || finishing} loading={finishing} onPress={finish}
      style={[styles.finish, { borderColor: palette.border }]} contentStyle={styles.finishContent}>
      {localizedText("Zakończ rejestrację", "Finish registration")}
    </PaperButton>
  </AuthLayout>;
}

const styles = StyleSheet.create({
  error: { color: "#a43b30" },
  list: { borderWidth: 1 },
  person: { paddingHorizontal: 12, paddingVertical: 8 },
  finish: { borderRadius: 10, marginTop: 6 },
  finishContent: { minHeight: 48 },
});
