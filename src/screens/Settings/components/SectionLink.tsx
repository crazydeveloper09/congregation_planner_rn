import { navigate } from "../../../RootNavigation";
import SectionButton, { SectionIcon } from "./SectionButton";

export default function SectionLink({ iconName, description, screen, params }: {
  iconName: SectionIcon;
  description: string;
  screen: string;
  params?: object;
}) {
  return <SectionButton iconName={iconName} description={description} onPress={() => navigate(screen, params)} />;
}
