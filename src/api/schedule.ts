import { addDays } from "date-fns";
import { ICartDay, IMeeting, IMinistryMeeting } from "../contexts/interfaces";
import { storage } from "../helpers/storage";
import territories from "./territories";

async function load<T>(path: string, congregationScoped = false) {
  const token = await storage.getItem("token", "session");
  const congregationID = congregationScoped ? await storage.getItem("congregationID") : undefined;
  const { data } = await territories.get<T>(path, {
    headers: { Authorization: `bearer ${token}` },
    params: congregationScoped ? { congregationID } : undefined,
  });
  return data;
}

export const fetchMeetings = () => load<IMeeting[]>("/meetings", true);
export const fetchMinistryMeetings = () => load<IMinistryMeeting[]>("/ministryMeetings", true);
export const fetchCartDay = (date: string) => load<ICartDay | ICartDay[] | null>(`/cartsSchedule?date=${date}`);

export function cartLocations(value?: ICartDay | ICartDay[] | null): ICartDay[] {
  return Array.isArray(value) ? value : value?._id ? [value] : [];
}

export function fetchCartWeek(weekStart: Date) {
  const dates = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  return Promise.allSettled(dates.map(async date => ({
    date,
    places: cartLocations(await fetchCartDay(date.toLocaleDateString("pl-PL"))),
  })));
}
