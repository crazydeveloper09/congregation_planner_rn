import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useContext, type ReactNode } from "react";
import { Platform, StyleSheet, TouchableOpacity, View } from "react-native";
import DropDownPicker, { DropDownPickerProps, ItemType, RenderListItemPropsInterface, ValueType } from "react-native-dropdown-picker";
import { accentTint, usePalette } from "../helpers/appearance";
import { localizedText } from "../i18n/text";
import Text from "./ThemedText";
import { Context as SettingsContext } from "../contexts/SettingsContext";

export default function ThemedDropdown<T extends ValueType>({ active = false, ...picker }: DropDownPickerProps<T> & { active?: boolean }) {
  const palette = usePalette();
  const modal = picker.listMode === "MODAL";
  const hasDescriptions = modal && picker.items.some(item => !!optionDescription(item));
  const darkText = palette.dark ? { color: palette.text } : undefined;
  const borderColor = active ? palette.accent : palette.border;
  const row = { backgroundColor: palette.surface, borderColor: palette.border };
  const selected = { backgroundColor: accentTint(palette.accent, palette.surface, 12) };

  return (
    <DropDownPicker<T>
      {...picker}
      theme={palette.dark ? "DARK" : picker.theme}
      renderListItem={picker.renderListItem ?? (hasDescriptions ? renderDescribedOption : undefined)}
      style={[picker.style, palette.dark && { backgroundColor: palette.field, borderColor }]}
      labelStyle={[picker.labelStyle, darkText]}
      textStyle={[picker.textStyle, darkText]}
      placeholderStyle={[picker.placeholderStyle, palette.dark && { backgroundColor: palette.field, color: palette.muted }]}
      listItemLabelStyle={[picker.listItemLabelStyle, modal && styles.optionLabel, darkText]}
      searchTextInputStyle={[
        picker.searchTextInputStyle,
        (modal || palette.dark) && { backgroundColor: palette.field, borderColor: palette.border, color: palette.text },
        modal && styles.search,
      ]}
      {...(modal && {
        modalAnimationType: picker.modalAnimationType ?? "slide",
        modalProps: {
          presentationStyle: Platform.OS === "ios" ? "formSheet" : "fullScreen",
          ...picker.modalProps,
        },
        modalContentContainerStyle: [
          picker.modalContentContainerStyle,
          styles.modal,
          { backgroundColor: palette.background },
        ],
        modalTitleStyle: [picker.modalTitleStyle, styles.title, { color: palette.text }],
        searchContainerStyle: [picker.searchContainerStyle, styles.header],
        searchPlaceholder: picker.searchPlaceholder ?? localizedText("Szukaj", "Search"),
        searchPlaceholderTextColor: picker.searchPlaceholderTextColor ?? palette.muted,
        searchTextInputProps: {
          accessibilityLabel: [localizedText("Szukaj", "Search"), picker.modalTitle].filter(Boolean).join(" · "),
          ...picker.searchTextInputProps,
        },
        closeIconContainerStyle: [
          picker.closeIconContainerStyle, styles.close, { backgroundColor: palette.field, borderColor: palette.border },
        ],
        CloseIconComponent: picker.CloseIconComponent ?? (() =>
          <MaterialCommunityIcons name="close" size={22} color={palette.text} />
        ),
        TickIconComponent: picker.TickIconComponent ?? (() =>
          <MaterialCommunityIcons name="check" size={20} color={palette.accent} />
        ),
        listItemContainerStyle: [picker.listItemContainerStyle, styles.option, row],
        selectedItemContainerStyle: [picker.selectedItemContainerStyle, selected],
        selectedItemLabelStyle: [picker.selectedItemLabelStyle, styles.selectedLabel],
        listParentLabelStyle: [picker.listParentLabelStyle, styles.selectedLabel],
        listMessageTextStyle: [picker.listMessageTextStyle, styles.optionLabel, { color: palette.muted }],
        flatListProps: {
          keyboardShouldPersistTaps: "handled",
          ...picker.flatListProps,
          contentContainerStyle: [styles.list, picker.flatListProps?.contentContainerStyle],
          ListHeaderComponent: picker.flatListProps?.ListHeaderComponent ?? (
            picker.searchable && picker.modalTitle
              ? <Text accessibilityRole="header" style={[styles.title, styles.searchTitle, { color: palette.text }]}>{picker.modalTitle}</Text>
              : undefined
          ),
        },
      })}
    />
  );
}

function optionDescription<T extends ValueType>(item: ItemType<T>) {
  return (item as ItemType<T> & { description?: string }).description;
}

function renderDescribedOption<T extends ValueType>(props: RenderListItemPropsInterface<T>) {
  return <DescribedOption {...props} />;
}

function DescribedOption<T extends ValueType>(option: RenderListItemPropsInterface<T>) {
  const palette = usePalette();
  const { state: { fontIncrement } } = useContext(SettingsContext);
  const description = optionDescription(option.item);
  const unavailable = option.disabled || option.selectable === false ||
    (option.parent == null && !option.categorySelectable && option.selectable !== true);
  // The library supplies an item callback, although its declaration names a value callback.
  const selectItem = option.onPress as unknown as (item: ItemType<T>, custom: boolean) => void;

  return (
    <TouchableOpacity
      {...option.props}
      style={[
        option.listItemContainerStyle, option.containerStyle,
        option.isSelected && option.selectedItemContainerStyle,
        unavailable && option.disabledItemContainerStyle,
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected: option.isSelected, disabled: unavailable }}
      disabled={unavailable}
      onPress={() => selectItem(option.item, option.custom)}
      onLayout={event => {
        option.setPosition(option.value, event.nativeEvent.layout.y);
        option.props.onLayout?.(event);
      }}
    >
      {option.IconComponent as unknown as ReactNode}
      <View style={styles.optionCopy}>
        <Text style={[
          option.listItemLabelStyle, option.labelStyle,
          option.isSelected && option.selectedItemLabelStyle,
          unavailable && option.disabledItemLabelStyle,
          { fontSize: 15 + fontIncrement },
        ]}>{option.label}</Text>
        {!!description && <Text style={[styles.optionDescription, { color: palette.muted, fontSize: 12 + fontIncrement }]}>
          {description}
        </Text>}
      </View>
      {option.isSelected && <option.TickIconComponent />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  modal: { flex: 1 },
  header: {
    width: "100%", maxWidth: 620, alignSelf: "center",
    minHeight: 68, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 0,
  },
  title: { fontFamily: "InterSemiBold", fontSize: 18 },
  searchTitle: { marginBottom: 8, marginTop: 2 },
  search: { fontFamily: "InterRegular", fontSize: 16, minHeight: 46, borderRadius: 13, paddingHorizontal: 12 },
  close: {
    width: 44, height: 44, borderRadius: 13, borderWidth: 1,
    alignItems: "center", justifyContent: "center",
  },
  list: { width: "100%", maxWidth: 620, alignSelf: "center", paddingHorizontal: 16, paddingBottom: 24 },
  option: {
    height: "auto", minHeight: 48, paddingVertical: 9, paddingHorizontal: 12,
    borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, marginBottom: 6,
  },
  optionCopy: { flex: 1, minWidth: 0, gap: 3 },
  optionDescription: { fontFamily: "InterRegular" },
  optionLabel: { fontFamily: "InterRegular" },
  selectedLabel: { fontFamily: "InterSemiBold" },
});
