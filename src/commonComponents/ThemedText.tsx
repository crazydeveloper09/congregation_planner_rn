import { createContext, useContext } from "react";
import { Text, TextProps } from "react-native";
import { useTheme } from "react-native-paper";

const NestedText = createContext(false);

export default function ThemedText({ style, ...props }: TextProps) {
  const { dark, colors } = useTheme();
  const nested = useContext(NestedText);
  if (!dark || nested) return <Text {...props} style={style} />;

  return (
    <NestedText.Provider value>
      <Text {...props} style={[{ color: colors.onSurface }, style]} />
    </NestedText.Provider>
  );
}
