import { usePalette } from "../../helpers/appearance";
import { ministryPlaceLabel } from "../../i18n/scheduleLabels";
import { useScheduleCardStyles } from "../../commonComponents/scheduleCardStyles";
import MeetingPartHeading from "../Meetings/components/MeetingPartHeading";
import { scheduleIcons } from "../../helpers/scheduleIcons";
import { meetingAssignmentTranslations } from "../Meetings/Assignments/translations";
import { usePlannerDockInset } from "../../navigators/PlannerTabs";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { isSameDay } from "date-fns";
import { useIsFocused } from "@react-navigation/native";
import { useContext, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import Text from "../../commonComponents/ThemedText";
import { getLocales } from "expo-localization";
import { fetchCartWeek, fetchMeetings, fetchMinistryMeetings } from "../../api/schedule";
import WeekPicker from "../../commonComponents/WeekPicker";
import { Context as AuthContext } from "../../contexts/AuthContext";
import { Context as PreachersContext } from "../../contexts/PreachersContext";
import { Context as SettingsContext } from "../../contexts/SettingsContext";
import { ICartDay, IMeeting, IMinistryMeeting } from "../../contexts/interfaces";
import { scheduleDate, scheduleWeek, useScheduleDate } from "../../contexts/ScheduleDateContext";
import useLocaLization from "../../hooks/useLocalization";
import { useResponsive } from "../../hooks/useResponsive";
import { convertTo12HourRange } from "../CartsSchedule/helpers/time";
import { cartScheduleTranslations } from "../CartsSchedule/translations";
import { audioVideoTranslations } from "../AudioVideo/translations";
import { attendantTranslations } from "../AudioVideo/Attendants/translations";
import { meetingsTranslations } from "../Meetings/translations";
import { ministryMeetingsTranslations } from "../MinistryMeeting/translations";
import { plannerTranslations } from "./translations";

type Snapshot = {
  key: string;
  meetings: IMeeting[];
  ministry: IMinistryMeeting[];
  carts: { date: Date; places: ICartDay[] }[];
  failed: boolean;
};

const labeled = (label: string, value?: string | number) => value ? `${label} · ${value}` : undefined;

const names = (...values: (string | undefined)[]) => values.filter(Boolean).join(" · ");

export default function PlannerScreen() {
  const dockInset = usePlannerDockInset();
  const { date, scheduleRevision } = useScheduleDate();
  const scheduleCardStyles = useScheduleCardStyles();
  const palette = usePalette();
  const { state: auth } = useContext(AuthContext);
  const { state: { preacher } } = useContext(PreachersContext);
  const { state: { mainColor, fontIncrement, format12h } } = useContext(SettingsContext);
  const t = useLocaLization(plannerTranslations);
  const assignmentT = useLocaLization(meetingAssignmentTranslations);
  const meetingsT = useLocaLization(meetingsTranslations);
  const ministryT = useLocaLization(ministryMeetingsTranslations);
  const audioT = useLocaLization(audioVideoTranslations);
  const attendantsT = useLocaLization(attendantTranslations);
  const cartsT = useLocaLization(cartScheduleTranslations);
  const { isDesktop } = useResponsive();
  const focused = useIsFocused();
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ meetings: true, ministry: true, carts: true });
  const admin = auth.whoIsLoggedIn === "admin";
  const seeMeetings = admin || Boolean(preacher?.roles?.includes("can_see_meetings"));
  const seeAudio = admin || Boolean(preacher?.roles?.includes("can_see_audio_video"));
  const seeMinistry = admin || Boolean(preacher?.roles?.includes("can_see_minimeetings"));
  const seeCarts = admin || Boolean(preacher?.roles?.includes("can_see_cartSchedule"));
  const week = scheduleWeek(date).getTime();
  const key = [week, seeMeetings, seeAudio, seeMinistry, seeCarts].join(":");

  useEffect(() => {
    if (!focused) return;
    let cancelled = false;
    setLoading(true);
    Promise.all([
      Promise.allSettled([
        seeMeetings || seeAudio ? fetchMeetings() : Promise.resolve([]),
        seeMinistry ? fetchMinistryMeetings() : Promise.resolve([]),
      ] as const),
      seeCarts ? fetchCartWeek(new Date(week)) : Promise.resolve([]),
    ]).then(([[meetings, ministry], carts]) => {
      if (cancelled) return;
      setSnapshot({
        key,
        meetings: meetings.status === "fulfilled" ? meetings.value ?? [] : [],
        ministry: ministry.status === "fulfilled" ? ministry.value ?? [] : [],
        carts: carts.flatMap(result => result.status === "fulfilled" ? [result.value] : []),
        failed: meetings.status === "rejected" || ministry.status === "rejected" || carts.some(result => result.status === "rejected"),
      });
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [focused, key, week, seeMeetings, seeAudio, seeMinistry, seeCarts, refresh, scheduleRevision]);

  const data = snapshot?.key === key ? snapshot : undefined;
  const locale = getLocales()[0].languageTag;
  const time = (value: Date) => value.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", hour12: format12h });
  const dayMeetings = data?.meetings.filter(item => isSameDay(scheduleDate(item.date), date)) ?? [];
  const dayMinistry = data?.ministry.filter(item => isSameDay(scheduleDate(item.date), date)) ?? [];
  const dayCarts = data?.carts.find(item => isSameDay(item.date, date))?.places ?? [];
  const markedDates = data ? [
    ...data.meetings.filter(item => seeMeetings || (seeAudio && (item.audioVideo || item.ordinal))).map(item => scheduleDate(item.date)),
    ...data.ministry.map(item => scheduleDate(item.date)),
    ...data.carts.filter(item => item.places.length).map(item => item.date),
  ] : [];

  const rows = [
    ...dayMeetings.flatMap(item => {
      const start = scheduleDate(item.date);
      return [
        ...(seeMeetings ? [{
          kind: "meetings", key: `meeting-${item._id}`, order: start.getHours() * 60 + start.getMinutes(), hour: time(start),
          title: item.type || meetingsT.t("sectionText"),
          details: [
            labeled(meetingsT.t("leadLabel"), item.lead?.name),
            labeled(meetingsT.t("beginSongLabel"), item.beginSong),
            labeled(meetingsT.t("beginPrayerLabel"), item.beginPrayer?.name),
            ...(item.assignments ?? []).flatMap((assignment, index, assignments) => {
              const previousType = assignments[index - 1]?.type;
              const newPart = previousType !== assignment.type;
              const part = newPart
                ? assignmentT.t(assignment.type, { defaultValue: assignment.type })
                : undefined;
              const title = assignment.topic || assignment.defaultTopic || part;
              const person = names(assignment.participant?.name || assignment.otherParticipant,
                labeled(assignmentT.t("readerLabel"), assignment.reader?.name),
                labeled(assignmentT.t("helperLabel"), assignment.helper?.name));
              const middleSong = newPart && ["livingAsChristians", "watchtowerStudy"].includes(assignment.type);
              return [
                middleSong ? labeled(meetingsT.t("midSongLabel"), item.midSong) : undefined,
                newPart ? { part: assignment.type } : undefined,
                names(title === part ? undefined : title, person),
              ];
            }),
            !(item.assignments ?? []).some(assignment => ["livingAsChristians", "watchtowerStudy"].includes(assignment.type))
              ? labeled(meetingsT.t("midSongLabel"), item.midSong) : undefined,
            labeled(meetingsT.t("endSongLabel"), item.endSong),
            labeled(meetingsT.t("endPrayerLabel"), item.endPrayer?.name || item.otherEndPrayer),
            labeled(meetingsT.t("cleaningLabel"), item.cleaningGroup?.name)],
        }] : []),
        ...(seeAudio && item.audioVideo ? [{
          kind: "audio", key: `audio-${item._id}`, order: start.getHours() * 60 + start.getMinutes(), hour: time(start),
          title: t.t("audioVideo"),
          details: [
            labeled(audioT.t("audioOperatorLabel"), item.audioVideo?.audioOperator?.name),
            labeled(audioT.t("videoOperatorLabel"), item.audioVideo?.videoOperator?.name),
            labeled(audioT.t("mic1Label"), item.audioVideo?.microphone1Operator?.name),
            labeled(audioT.t("mic2Label"), item.audioVideo?.microphone2Operator?.name),
          ],
        }] : []),
        ...(seeAudio && item.ordinal ? [{
          kind: "attendants", key: `attendants-${item._id}`, order: start.getHours() * 60 + start.getMinutes(), hour: time(start),
          title: attendantsT.t("sectionText"),
          details: [
            labeled(attendantsT.t("auditoriumLabel"), item.ordinal?.auditorium?.name),
            labeled(attendantsT.t("hallwayLabel"), item.ordinal?.hallway1?.name),
            labeled(attendantsT.t("hallway2Label"), item.ordinal?.hallway2?.name),
            labeled(attendantsT.t("parkingLabel"), item.ordinal?.parking?.name),
            labeled(attendantsT.t("zoomLabel"), item.ordinal?.zoom?.name),
          ],
        }] : []),
      ];
    }),
    ...dayMinistry.map(item => ({
      kind: "ministry", key: `ministry-${item._id}`, order: minuteOfDay(item.hour), hour: displayHour(item.hour, date, time),
      title: ministryT.t("navText"),
      details: [
        labeled(ministryT.t("placeLabel"), item.place || ministryPlaceLabel(item.defaultPlace)),
        labeled(ministryT.t("leadLabel"), item.lead?.name),
        labeled(ministryT.t("topicLabel"), item.topic),
      ],
    })),
    ...dayCarts.flatMap(place => {
      const slots = place.hours ?? [];
      return slots.length ? slots.map(slot => ({
        kind: "carts", key: `cart-${place._id}-${slot._id}`, order: minuteOfDay(slot.timeDescription),
        hour: format12h && slot.timeDescription?.includes(" - ") ? convertTo12HourRange(slot.timeDescription) : slot.timeDescription,
        title: place.place || cartsT.t("navText"),
        details: [
          slot.preacher1?.name || slot.otherPreacher1 || cartsT.t("freeSpot"),
          slot.preacher2?.name || slot.otherPreacher2 || cartsT.t("freeSpot"),
        ],
      })) : [{ kind: "carts", key: `cart-${place._id}`, order: Infinity, hour: "", title: place.place || cartsT.t("navText"), details: [] }];
    }),
  ].sort((left, right) => left.order - right.order);

  const groups = [
    { kind: "meetings", title: meetingsT.t("sectionText"), icon: scheduleIcons.meetings },
    { kind: "ministry", title: ministryT.t("navText"), icon: scheduleIcons.ministry },
    { kind: "carts", title: cartsT.t("sectionText"), icon: scheduleIcons.carts },
    { kind: "audio", title: t.t("audioVideo"), icon: scheduleIcons.audio },
    { kind: "attendants", title: attendantsT.t("sectionText"), icon: scheduleIcons.attendants },
  ] as const;

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: dockInset }} refreshControl={<RefreshControl refreshing={loading && !!data} onRefresh={() => setRefresh(value => value + 1)} />}>
      <View style={styles.page}>
        <WeekPicker showDays markedDates={markedDates} alignToContent />
        {!data && <ActivityIndicator color={palette.dark ? palette.accent : mainColor} />}
        {data?.failed && <Text accessibilityRole="alert" style={[scheduleCardStyles.caption, styles.caption]}>{t.t("loadError")}</Text>}
        {data && !data.failed && rows.length === 0 && <Text style={[scheduleCardStyles.caption, styles.caption]}>{t.t("emptyDay")}</Text>}
        <View style={[styles.rows, isDesktop && styles.columns]}>
          {groups.map(group => {
            const entries = rows.filter(row => row.kind === group.kind);
            if (!entries.length) return null;
            const open = !!expanded[group.kind];
            return (
              <View key={group.kind} style={[scheduleCardStyles.card, isDesktop && styles.column]}>
                <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }}
                  style={[scheduleCardStyles.header, { borderLeftColor: mainColor }]}
                  onPress={() => setExpanded(current => ({ ...current, [group.kind]: !current[group.kind] }))}>
                  <MaterialCommunityIcons name={group.icon} color={palette.dark ? palette.accent : mainColor} size={22} />
                  <Text style={[scheduleCardStyles.heading, styles.groupTitle, { fontSize: 17 + fontIncrement }]}>{group.title}</Text>
                  <MaterialCommunityIcons name={open ? "chevron-up" : "chevron-down"} color="#435566" size={22} />
                </Pressable>
                {open && entries.map(row => (
                  <View key={row.key} style={[scheduleCardStyles.body, scheduleCardStyles.separator, styles.row]}>
                    <View style={styles.rowHeading}>
                      {!!row.hour && <Text style={[styles.hour, { color: palette.dark ? palette.accent : mainColor, fontSize: 14 + fontIncrement }]}>{row.hour}</Text>}
                      {row.title !== group.title && <Text style={[scheduleCardStyles.heading, { fontSize: 15 + fontIncrement }]}>{row.title}</Text>}
                    </View>
                    {row.details.map((detail, index) => {
                      if (!detail) return null;
                      return typeof detail === "string"
                        ? <Text key={index} style={[scheduleCardStyles.caption, { fontSize: 14 + fontIncrement }]}>{detail}</Text>
                        : <MeetingPartHeading key={index} type={detail.part} />;
                    })}
                  </View>
                ))}
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

function minuteOfDay(value?: string) {
  const match = value?.match(/(\d{1,2}):(\d{2})/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : Infinity;
}

function displayHour(value: string, date: Date, format: (date: Date) => string) {
  const minutes = minuteOfDay(value);
  if (!Number.isFinite(minutes)) return value;
  const result = new Date(date);
  result.setHours(Math.floor(minutes / 60), minutes % 60);
  return format(result);
}

const styles = StyleSheet.create({
  page: { width: "100%", maxWidth: 950, alignSelf: "center", padding: 20, gap: 6 },
  caption: { fontSize: 14 },
  rows: { gap: 10 },
  columns: { flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start" },
  groupTitle: { flex: 1 },
  row: { gap: 7 },
  rowHeading: { flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", gap: 8 },
  column: { flexBasis: "47%", flexGrow: 1 },
  hour: { fontFamily: "InterSemiBold", fontVariant: ["tabular-nums"] },
});
