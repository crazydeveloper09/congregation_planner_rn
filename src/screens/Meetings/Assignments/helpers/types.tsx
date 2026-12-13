import { accentTint, darkPalette, lightPalette } from "../../../../helpers/appearance";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ReactElement } from "react";

export const chooseFontColorAndIcon = (type: string, fontIncrement: number = 0, dark = false): { icon: ReactElement, fontColor: string, backgroundColor: string, foregroundColor: string, role: string } => {
    const palette = dark ? darkPalette : lightPalette;
    const foregroundColor = type === "bibleTalk" ? palette.text : "white";
    let backgroundColor: string | undefined;
    let fontColor: string;
    let icon: ReactElement;
    let role: string;
    switch (type) {
        case "watchtowerStudy": {
          fontColor = "#588D3F";
          icon = <MaterialCommunityIcons
              name="book-open-blank-variant"
              size={21 + fontIncrement}
              color={foregroundColor}
            />;
          role = "can_do_watchtower";
          break;
        }
        case "bibleTalk": {
          fontColor = palette.muted;
          backgroundColor = accentTint(fontColor, palette.surface, 18);
          icon = (
            <MaterialCommunityIcons
              name="book-education"
              size={21 + fontIncrement}
              color={foregroundColor}
            />
          );
          role = "can_do_talk";
          break;
        }
        case "treasuresFromGodsWord": {
          fontColor = "#2A6B77";
          icon = (
            <MaterialCommunityIcons
              name="diamond-stone"
              size={21 + fontIncrement}
              color={foregroundColor}
            />
          );
          role = "can_do_treasures";
          break;
        }
        case "applyYourselfToMinistry": {
          fontColor = "#9B6D17";
          icon = (
            <MaterialCommunityIcons
              name="briefcase-upload"
              size={21 + fontIncrement}
              color={foregroundColor}
            />
          );
          role = "can_do_exercise";
          break;
        }

        case "livingAsChristians": {
          fontColor = "#942926";
          icon = <MaterialCommunityIcons name="sheep" size={21 + fontIncrement} color={foregroundColor} />;
          role = "can_do_las"
          break;
        }
        default: {
          break;
        }
      }
      return { icon, fontColor, backgroundColor: backgroundColor || fontColor || "#435566", foregroundColor, role };
}