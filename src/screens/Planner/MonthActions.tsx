import { MaterialCommunityIcons } from "@expo/vector-icons";
import { accentTint, usePalette } from "../../helpers/appearance";
import { localizedText } from "../../i18n/text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useIsFocused } from "@react-navigation/native";
import { usePlannerDockInset } from "../../navigators/PlannerTabs";
import { navigate } from "../../RootNavigation";
import { isAxiosError } from "axios";
import { addMonths, format, isSameMonth, startOfMonth } from "date-fns";
import { getLocales } from "expo-localization";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { Button, ActivityIndicator, FAB, IconButton, Portal, Snackbar, Switch, Text, useTheme } from "react-native-paper";
import { changeMonthlyPlan, previewMeetingMonth, type MeetingMonthPreview, type PublicationAvailability, type ScheduleKind } from "../../api/monthlyPlan";
import { useScheduleDate } from "../../contexts/ScheduleDateContext";

type ScheduleAction = { icon: string; label: string; onPress: () => void };

export default function MonthActions({ kind, canDelete, actions }: { kind: ScheduleKind; canDelete: boolean; actions: ScheduleAction[] }) {
  const dockInset = usePlannerDockInset();
  const focused = useIsFocused();
  const [menuOpen, setMenuOpen] = useState(false);
  const theme = useTheme();
  const palette = usePalette();

  useEffect(() => {
    if (!focused) setMenuOpen(false);
  }, [focused]);
  const { date, setDate, scheduleRevision, refreshSchedule } = useScheduleDate();
  const locale = getLocales()[0];
  const [deleteDate, setDeleteDate] = useState<Date>();
  const [generationMonth, setGenerationMonth] = useState<Date>();
  const [allowMissing, setAllowMissing] = useState(false);
  const [preview, setPreview] = useState<{ month: string; data?: MeetingMonthPreview; error?: string }>();
  const [previewAttempt, setPreviewAttempt] = useState(0);
  const previewCache = useRef(new Map<string, { expiresAt: number; data: MeetingMonthPreview }>());
  const [busy, setBusy] = useState<"generate" | "delete">();
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [scheduleShortcut, setScheduleShortcut] = useState(false);
  const range = (deleteDate ?? date).toLocaleDateString(locale.languageTag, { month: "long", year: "numeric" });
  const generate = localizedText("Wygeneruj miesiąc", "Generate month");
  const deleteDescription = {
    meetings: localizedText("Usuniesz zebrania i ich przydziały w tym miesiącu.", "This removes the month's meetings and their assignments."),
    ministry: localizedText("Usuniesz zbiórki z tego miesiąca.", "This removes the month's field service meetings."),
    carts: localizedText("Usuniesz dyżury wózków i ich przydziały w tym miesiącu.", "This removes the month's cart shifts and their assignments."),
  }[kind];
  const remove = localizedText("Usuń miesiąc", "Delete month");
  const monthKey = generationMonth && format(generationMonth, "yyyy-MM");
  const displayedPreview = monthKey && preview?.month === monthKey ? preview : undefined;
  const publications = displayedPreview?.data;
  const missing = publications ? publications.week.missing + publications.weekend.missing : 0;
  const unchecked = publications ? publications.week.unchecked + publications.weekend.unchecked : 0;
  const canGenerate = kind !== "meetings" || Boolean(publications && !unchecked && (!missing || allowMissing));

  useEffect(() => {
    if (!focused) {
      previewCache.current.clear();
      return;
    }
    if (kind !== "meetings" || !monthKey) return;

    const key = `${scheduleRevision}:${monthKey}`;
    const cached = previewCache.current.get(key);
    if (cached && cached.expiresAt > Date.now()) {
      setPreview({ month: monthKey, data: cached.data });
      return;
    }
    const controller = new AbortController();
    setPreview(undefined);
    const timer = setTimeout(() => {
      previewMeetingMonth(monthKey, controller.signal).then(data => {
        if (controller.signal.aborted) return;
        if (data.week.unchecked + data.weekend.unchecked === 0) {
          const now = Date.now();
          for (const [cacheKey, entry] of previewCache.current) {
            if (entry.expiresAt <= now) previewCache.current.delete(cacheKey);
          }
          previewCache.current.set(key, { data, expiresAt: now + 60_000 });
        }
        setPreview({ month: monthKey, data });
      }).catch((cause: unknown) => {
        if (!controller.signal.aborted) setPreview({ month: monthKey, error: previewErrorMessage(cause) });
      });
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [focused, kind, monthKey, previewAttempt, scheduleRevision]);

  function retryPreview() {
    previewCache.current.delete(`${scheduleRevision}:${monthKey}`);
    setPreview(undefined);
    setPreviewAttempt(value => value + 1);
  }

  function selectGenerationMonth(month: Date) {
    setError("");
    setAllowMissing(false);
    setPreview(undefined);
    setGenerationMonth(startOfMonth(month));
  }

  function cancelGeneration() {
    if (busy) return;
    setGenerationMonth(undefined);
    setError("");
  }


  async function submit(operation: "generate" | "delete", monthDate: Date) {
    if (busy) return;
    setBusy(operation);
    setError("");
    setFeedback("");
    setScheduleShortcut(false);
    try {
      await changeMonthlyPlan(kind, format(monthDate, "yyyy-MM"), operation, allowMissing);
      if (operation === "generate") {
        setGenerationMonth(undefined);
        if (!isSameMonth(date, monthDate)) setDate(startOfMonth(monthDate));
      }
      setDeleteDate(undefined);
      refreshSchedule();
      setFeedback(operation === "generate"
        ? (localizedText("Harmonogram miesiąca jest gotowy.", "The monthly schedule is ready."))
        : (localizedText("Usunięto harmonogram miesiąca.", "The monthly schedule was deleted.")));
    } catch (cause) {
      const response = isAxiosError<{ message?: string; code?: string }>(cause) ? cause.response : undefined;
      if (response?.data?.code === "NO_WEEKLY_RULES") {
        setGenerationMonth(undefined);
        setScheduleShortcut(canDelete);
        setError(canDelete
          ? (localizedText("Dodaj terminy tej sekcji w Ustawieniach → Stały plan tygodnia.", "Add times for this section in Settings → Weekly schedule."))
          : (localizedText("Brak terminów w stałym planie tej sekcji. Poproś osobę z dostępem do planu o ich dodanie.", "No weekly times for this section. Ask a weekly plan editor to add them.")));
        return;
      }
      const message = response?.status === 401 || response?.status === 403
        ? (localizedText("Brak uprawnień do tej operacji.", "You do not have permission for this action."))
        : response?.status === 404
          ? (localizedText("To API nie obsługuje jeszcze planów miesięcznych.", "This API does not support monthly schedules yet."))
          : response?.data?.message;
      setError(message || (localizedText("Nie udało się zmienić planu miesiąca. Sprawdź ustawienia i spróbuj ponownie.", "Could not update the month. Check the weekly schedule and try again.")));
    } finally {
      setBusy(undefined);
    }
  }

  const fabActions: ScheduleAction[] = [
    ...actions,
    { icon: "calendar-plus", label: generate, onPress: () => selectGenerationMonth(date) },
    ...(canDelete ? [{
      icon: "trash-can-outline",
      label: remove,
      onPress: () => { setError(""); setDeleteDate(date); },
    }] : []),
  ];

  return <Portal>
    {focused && menuOpen && (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={localizedText("Zamknij akcje harmonogramu", "Close schedule actions")}
        onPress={() => setMenuOpen(false)}
        style={[StyleSheet.absoluteFill, { backgroundColor: theme.dark ? "rgba(17, 24, 32, 0.94)" : "rgba(251, 249, 253, 0.92)", bottom: dockInset }]}
      />
    )}
    {focused && !generationMonth && !deleteDate && <View pointerEvents="box-none" style={[styles.actions, { bottom: dockInset + 12 }]}>
      {menuOpen && fabActions.map(action => {
        const press = () => { setMenuOpen(false); action.onPress(); };
        return <View key={action.icon} pointerEvents="box-none" style={styles.row}>
          <Pressable onPress={press} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.label}>
            <Text variant="labelLarge">{action.label}</Text>
          </Pressable>
          <FAB size="small" icon={action.icon} accessibilityLabel={action.label} onPress={press}
            style={{ backgroundColor: theme.colors.elevation.level2 }} />
        </View>;
      })}
      <FAB icon={menuOpen ? "close" : "pencil-outline"}
        accessibilityLabel={menuOpen ? (localizedText("Zamknij akcje", "Close actions")) : (localizedText("Akcje harmonogramu", "Schedule actions"))}
        accessibilityState={{ expanded: menuOpen, busy: !!busy }}
        disabled={!!busy} onPress={() => setMenuOpen(open => !open)}
        style={{ backgroundColor: theme.colors.secondaryContainer }} />
    </View>}
      <MonthDialog
        visible={focused && !!generationMonth}
        title={generate}
        icon="calendar-plus"
        busy={busy === "generate"}
        disabled={!!busy || !canGenerate}
        onDismiss={cancelGeneration}
        onConfirm={() => { if (generationMonth && canGenerate) void submit("generate", generationMonth); }}
      >
        <View style={[styles.monthSelector, { backgroundColor: accentTint(palette.accent, palette.surface, 9) }]}>
          <IconButton icon="chevron-left" iconColor={palette.accent} disabled={!!busy}
            accessibilityLabel={localizedText("Poprzedni miesiąc", "Previous month")}
            onPress={() => generationMonth && selectGenerationMonth(addMonths(generationMonth, -1))} />
          <Text style={[styles.monthName, { color: palette.text }]} accessibilityLiveRegion="polite">
            {generationMonth?.toLocaleDateString(locale.languageTag, { month: "long", year: "numeric" })}
          </Text>
          <IconButton icon="chevron-right" iconColor={palette.accent} disabled={!!busy}
            accessibilityLabel={localizedText("Następny miesiąc", "Next month")}
            onPress={() => generationMonth && selectGenerationMonth(addMonths(generationMonth, 1))} />
        </View>
        {kind === "meetings" && (
          <>
            {!displayedPreview && <View style={styles.checking}>
              <ActivityIndicator size="small" />
              <Text style={{ color: palette.muted }} accessibilityLiveRegion="polite">
                {localizedText("Sprawdzanie publikacji", "Checking publications")}
              </Text>
            </View>}
            {publications && <View style={[styles.publications, { borderColor: palette.border }]}>
              <PublicationStatus title={localizedText("Strażnica", "The Watchtower")} availability={publications.weekend} />
              <View style={[styles.divider, { backgroundColor: palette.border }]} />
              <PublicationStatus title={localizedText("Chrześcijańskie życie i służba", "Life and Ministry Meeting Workbook")} availability={publications.week} />
            </View>}
            {!!displayedPreview?.error && <Text style={{ color: palette.danger }} accessibilityRole="alert">{displayedPreview.error}</Text>}
            {(displayedPreview?.error || unchecked > 0) && (
              <Button icon="refresh" style={styles.retry} disabled={!!busy}
                onPress={retryPreview}>
                {localizedText("Spróbuj ponownie", "Try again")}
              </Button>
            )}
            {missing > 0 && (
              <View style={[styles.switchRow, { backgroundColor: palette.field }]}>
                <Text style={[styles.switchLabel, { color: palette.text }]}>{localizedText("Wygeneruj mimo brakujących publikacji", "Generate despite missing publications")}</Text>
                <Switch value={allowMissing} disabled={!!busy} onValueChange={setAllowMissing}
                  accessibilityLabel={localizedText("Wygeneruj mimo brakujących publikacji", "Generate despite missing publications")} />
              </View>
            )}
          </>
        )}
        {!!error && <Text style={{ color: palette.danger }} accessibilityRole="alert">{error}</Text>}
      </MonthDialog>
      <MonthDialog
        visible={focused && !!deleteDate}
        title={remove}
        icon="trash-can-outline"
        destructive
        busy={busy === "delete"}
        disabled={!!busy}
        onDismiss={() => { if (!busy) { setDeleteDate(undefined); setError(""); } }}
        onConfirm={() => { if (deleteDate) void submit("delete", deleteDate); }}
      >
        <Text style={[styles.monthName, styles.deleteMonth, { color: palette.text }]}>{range}</Text>
        <Text style={{ color: palette.muted }}>{deleteDescription}</Text>
        {!!error && <Text style={{ color: palette.danger }} accessibilityRole="alert">{error}</Text>}
      </MonthDialog>
      <Snackbar wrapperStyle={{ bottom: dockInset }} visible={focused && !deleteDate && !generationMonth && !!(error || feedback)} onDismiss={() => { setError(""); setFeedback(""); }}
        action={scheduleShortcut ? {
          label: localizedText("Otwórz", "Open"),
          onPress: () => { setFeedback(""); navigate("Settings Navigator", { screen: "ScheduleSettings", initial: false }); },
        } : undefined}>
        {error || feedback}
      </Snackbar>
  </Portal>;
}


function previewErrorMessage(cause: unknown) {
  if (isAxiosError<{ message?: string }>(cause)) {
    const response = cause.response;
    if (response?.status === 404) {
      return localizedText("Uruchomione API nie obsługuje sprawdzania publikacji. Potrzebna jest aktualna wersja API.",
        "The running API does not support publication checks. An updated API is required.");
    }
    if (response?.status === 401 || response?.status === 403) {
      return localizedText("Brak dostępu do sprawdzania publikacji. Sprawdź logowanie i uprawnienia.",
        "Access to publication checks was denied. Check your sign-in and permissions.");
    }
    if (typeof response?.data?.message === "string") return response.data.message;
    if (!response) {
      return localizedText("Nie można połączyć się z API. Sprawdź połączenie i adres serwera.",
        "Could not reach the API. Check the connection and server address.");
    }
  }
  return localizedText("Nie udało się sprawdzić dostępności publikacji.", "Could not check publication availability.");
}

function MonthDialog({ visible, title, icon, destructive, busy, disabled, onDismiss, onConfirm, children }: {
  visible: boolean;
  title: string;
  icon: "calendar-plus" | "trash-can-outline";
  destructive?: boolean;
  busy: boolean;
  disabled: boolean;
  onDismiss: () => void;
  onConfirm: () => void;
  children: ReactNode;
}) {
  const palette = usePalette();
  const theme = useTheme();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const accent = destructive ? palette.danger : palette.accent;
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={() => {
      if (!busy) onDismiss();
    }}>
      <View style={[styles.modalViewport, {
        paddingTop: Math.max(insets.top, 16),
        paddingBottom: Math.max(insets.bottom, 16),
      }]}>
        <Pressable
          style={[StyleSheet.absoluteFill, styles.modalBackdrop]}
          accessible={false}
          disabled={busy}
          onPress={onDismiss}
        />
        <View accessibilityViewIsModal style={[styles.dialog, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.dialogHeader}>
            <View style={[styles.dialogIcon, { backgroundColor: accentTint(accent, palette.surface, 13) }]}>
              <MaterialCommunityIcons name={icon} size={22} color={accent} />
            </View>
            <Text accessibilityRole="header" style={[styles.dialogTitle, { color: palette.text }]}>{title}</Text>
          </View>
          <ScrollView style={{ maxHeight: height * 0.53 }} contentContainerStyle={styles.generationContent}>
            {children}
          </ScrollView>
          <View style={[styles.dialogActions, { borderTopColor: palette.border }]}>
            <Button mode="outlined" style={[styles.dialogButton, { borderColor: palette.border }]}
              disabled={busy} onPress={onDismiss}>{localizedText("Anuluj", "Cancel")}</Button>
            <Button mode="contained" style={styles.dialogButton} buttonColor={destructive ? theme.colors.error : undefined}
              textColor={destructive ? theme.colors.onError : undefined} disabled={disabled} loading={busy} onPress={onConfirm}>
              {title}
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function PublicationStatus({ title, availability }: { title: string; availability: PublicationAvailability }) {
  const palette = usePalette();
  const { available, missing, unchecked } = availability;
  const status = unchecked > 0
    ? localizedText("Nie udało się sprawdzić wszystkich terminów", "Could not check all dates")
    : missing > 0
      ? localizedText("Dostępne dla %{available} z %{total} terminów", "Available for %{available} of %{total} dates", { available, total: available + missing })
      : available > 0
        ? localizedText("Dostępna dla wszystkich terminów", "Available for all dates")
        : localizedText("Brak terminów tego typu", "No dates of this type");
  const icon = unchecked > 0 || missing > 0 ? "alert-circle-outline" : available > 0 ? "check-circle-outline" : "minus-circle-outline";
  const color = unchecked > 0 || missing > 0 ? palette.danger : available > 0 ? palette.accent : palette.muted;
  return <View style={styles.publication}>
    <MaterialCommunityIcons name={icon} color={color} size={20} />
    <View style={styles.publicationCopy}>
      <Text style={[styles.publicationTitle, { color: palette.text }]}>{title}</Text>
      <Text variant="bodySmall" style={{ color: palette.muted }} accessibilityLiveRegion="polite">{status}</Text>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  modalViewport: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 16 },
  modalBackdrop: { backgroundColor: "rgba(10, 19, 28, 0.55)" },
  dialog: {
    width: "100%", maxWidth: 470, flexShrink: 1, borderWidth: 1, borderRadius: 20,
    elevation: 8, shadowColor: "#0a131c", shadowOpacity: 0.22, shadowRadius: 16, shadowOffset: { width: 0, height: 7 },
  },
  dialogHeader: { flexDirection: "row", alignItems: "center", gap: 12, padding: 18 },
  dialogIcon: { width: 42, height: 42, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  dialogTitle: { flex: 1, fontFamily: "InterSemiBold", fontSize: 20 },
  generationContent: { gap: 12, paddingHorizontal: 18, paddingBottom: 16 },
  monthSelector: { minHeight: 50, flexDirection: "row", alignItems: "center", borderRadius: 13 },
  monthName: { flex: 1, textAlign: "center", fontFamily: "InterSemiBold", fontSize: 16 },
  deleteMonth: { textAlign: "left" },
  checking: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8 },
  publications: { borderWidth: 1, borderRadius: 13 },
  publication: { flexDirection: "row", gap: 10, padding: 12 },
  publicationCopy: { flex: 1, gap: 3 },
  publicationTitle: { fontFamily: "InterSemiBold" },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: 12 },
  retry: { alignSelf: "flex-start" },
  switchRow: { flexDirection: "row", alignItems: "center", gap: 12, borderRadius: 13, padding: 12 },
  dialogActions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: 8, padding: 16, borderTopWidth: StyleSheet.hairlineWidth },
  dialogButton: { borderRadius: 10 },
  switchLabel: { flex: 1 },
  actions: { position: "absolute", right: 16, maxWidth: "90%", alignItems: "flex-end", gap: 20 },
  row: { flexDirection: "row", alignItems: "center", gap: 18, paddingRight: 6 },
  label: { flexShrink: 1, paddingVertical: 8, paddingHorizontal: 6 },
});
