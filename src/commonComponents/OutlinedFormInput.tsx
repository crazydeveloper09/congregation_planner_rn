import { usePalette } from "../helpers/appearance";
import { ComponentProps, useContext } from "react";
import { StyleSheet, View } from "react-native";
import { HelperText, TextInput } from "react-native-paper";
import tinycolor from "tinycolor2";
import { Context as SettingsContext } from "../contexts/SettingsContext";

export default function OutlinedFormInput({ icon, error, ...props }: Omit<ComponentProps<typeof TextInput>, "error"> & {
  icon: string;
  error?: string;
}) {
  const palette = usePalette();
  const { state: { mainColor, fontIncrement } } = useContext(SettingsContext);
  const accent = palette.dark ? palette.accent : tinycolor.mix(mainColor, "#142533", 26).toHexString();

  return (
    <View style={styles.field}>
      <TextInput {...props} mode="outlined" error={!!error}
        left={<TextInput.Icon icon={icon} color={accent} />}
        outlineColor={palette.border} activeOutlineColor={accent}
        outlineStyle={styles.outline}
        style={[styles.input, { fontSize: 16 + fontIncrement, backgroundColor: palette.field }]} />
      {!!error && <HelperText type="error" visible accessibilityRole="alert">{error}</HelperText>}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: 8 },
  input: { fontFamily: "InterRegular" },
  outline: { borderRadius: 14 },
});
