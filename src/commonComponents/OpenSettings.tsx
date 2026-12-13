import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation, NavigationProp } from "@react-navigation/native";
import { Pressable } from "react-native";
import useLocaLization from "../hooks/useLocalization";
import { mainTranslations } from "../../localization";

export default function OpenSettings() {
  const navigation = useNavigation<NavigationProp<{ "Settings Navigator": undefined }>>();
  const t = useLocaLization(mainTranslations);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t.t("settingsLabel")}
      onPress={() => navigation.navigate("Settings Navigator")}
      style={{ width: 44, height: 44, justifyContent: "center", alignItems: "center" }}>
      <MaterialCommunityIcons name="cog-outline" size={23} color="white" />
    </Pressable>
  );
}
