import { createContext, PropsWithChildren, useContext, useState } from "react";
import { addDays, parse, startOfWeek } from "date-fns";

const ScheduleDateContext = createContext<{ date: Date; setDate: (date: Date) => void; scheduleRevision: number; refreshSchedule: () => void } | null>(null);

export function ScheduleDateProvider({ children }: PropsWithChildren) {
  const [date, setDate] = useState(() => new Date());
  const [scheduleRevision, setScheduleRevision] = useState(0);
  const refreshSchedule = () => setScheduleRevision(value => value + 1);
  return <ScheduleDateContext.Provider value={{ date, setDate, scheduleRevision, refreshSchedule }}>{children}</ScheduleDateContext.Provider>;
}

export function useScheduleDate() {
  return useContext(ScheduleDateContext)!;
}

export function scheduleWeek(date: Date) {
  return startOfWeek(date, { weekStartsOn: 1 });
}

export function scheduleDate(value?: string | Date) {
  if (value instanceof Date) return value;
  if (!value) return new Date(NaN);
  return /^\d{1,2}\.\d{1,2}\.\d{4}$/.test(value)
    ? parse(value, "d.M.yyyy", new Date())
    : /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? parse(value, "yyyy-MM-dd", new Date())
      : new Date(value);
}

export function inScheduleWeek(value: string | Date | undefined, date: Date) {
  const entry = scheduleDate(value);
  const start = scheduleWeek(date);
  return entry >= start && entry < addDays(start, 7);
}
