import { NavigationProp, useNavigation } from "@react-navigation/native";
import { ICartDay } from "../../../contexts/interfaces";
import useLocaLization from "../../../hooks/useLocalization";
import MonthActions from "../../Planner/MonthActions";
import { cartScheduleTranslations } from "../translations";

type CartActionsRoutes = {
  "Carts Day New": { date: string };
  "Carts Day Edit": { cartDay: ICartDay };
  "Carts Day Delete Confirm": { cartDay: ICartDay };
};

export default function Modification({ cartDay, date, dayItems, canDelete }: {
  cartDay?: ICartDay;
  date: string;
  dayItems: number;
  canDelete: boolean;
}) {
  const navigation = useNavigation<NavigationProp<CartActionsRoutes>>();
  const t = useLocaLization(cartScheduleTranslations);

  return <MonthActions kind="carts" canDelete={canDelete} actions={[
    { icon: "plus", label: t.t(dayItems ? "otherPlace" : "addText"),
      onPress: () => navigation.navigate("Carts Day New", { date }) },
    ...(cartDay ? [
      { icon: "pencil", label: t.t("editText"),
        onPress: () => navigation.navigate("Carts Day Edit", { cartDay }) },
      { icon: "trash-can", label: t.t("deleteText"),
        onPress: () => navigation.navigate("Carts Day Delete Confirm", { cartDay }) },
    ] : []),
  ]} />;
}
