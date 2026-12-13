import { usePalette } from "../helpers/appearance";
import { useContext, useState } from "react";
import { StyleSheet, View } from "react-native";
import Text from "./ThemedText";
import { DropDownPickerProps, ValueType } from "react-native-dropdown-picker";
import ThemedDropdown from "./ThemedDropdown";
import tinycolor from "tinycolor2";
import { Context as SettingsContext } from "../contexts/SettingsContext";

export default function OutlinedFormSelect<T extends ValueType>(picker: DropDownPickerProps<T> & {
  modalTitle: string;
}) {
  const palette = usePalette();
  const { state: { mainColor, fontIncrement } } = useContext(SettingsContext);
  const [focused, setFocused] = useState(false);
  const active = focused || picker.open;
  const hasValue = Array.isArray(picker.value) ? picker.value.length > 0 : picker.value != null && picker.value !== "";
  const floating = active || hasValue;
  const accent = palette.dark ? palette.accent : tinycolor.mix(mainColor, "#142533", 26).toHexString();
  const controlProps = picker.props;

  return (
    <View style={styles.field}>
      <ThemedDropdown<T>
        {...picker}
        active={active}
        zIndex={0}
        zIndexInverse={0}
        placeholder={floating ? picker.placeholder : picker.modalTitle}
        style={[picker.style, active && { borderColor: accent, borderWidth: 2 }]}
        props={{
          accessibilityLabel: picker.modalTitle,
          ...controlProps,
          onFocus: event => {
            setFocused(true);
            controlProps?.onFocus?.(event);
          },
          onBlur: event => {
            setFocused(false);
            controlProps?.onBlur?.(event);
          },
        }}
      />
      {floating && (
        <View pointerEvents="none" style={[styles.label, { top: -(7 + fontIncrement / 2) }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text numberOfLines={1} style={[styles.labelText, { color: active ? accent : palette.muted, fontSize: 12 + fontIncrement }]}>
            {picker.modalTitle}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginTop: 10, marginBottom: 8 },
  label: {
    position: "absolute",
    zIndex: 1,
    left: 12,
    maxWidth: "90%",
    paddingHorizontal: 4,
  },
  labelText: { fontFamily: "InterRegular" },
});
