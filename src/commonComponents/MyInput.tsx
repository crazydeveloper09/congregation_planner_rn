import { themedStyles, usePalette } from "../helpers/appearance";
import { Input, InputProps } from "@rneui/base";
import React, { useContext, useState } from "react";
import { StyleSheet } from "react-native";
import Label from "./Label";
import { Context as SettingsContext } from "../contexts/SettingsContext";

interface MyInputProps extends Omit<InputProps, "ref"> {
    error?: string;
}

const MyInput: React.FC<MyInputProps> = (props) => {
    const styles = useStyles();
    const palette = usePalette();
    const settingsContext = useContext(SettingsContext);

    const [focused, setFocused] = useState(false);

    return (
        <Input
            {...props}
            value={props.value}
            onChangeText={props.onChangeText}
            label={<Label text={props.label as string} />}
            inputContainerStyle={[
                styles.inputContainer,
                focused && { borderColor: palette.accent },
                props.inputContainerStyle,
                (props.error ?? props.errorMessage) && { borderColor: palette.danger },
            ]}
            containerStyle={[styles.containerInput, props.containerStyle]}
            keyboardType={props.keyboardType}
            inputStyle={[styles.text, { fontSize: 16 + settingsContext.state.fontIncrement }, props.inputStyle]}
            onFocus={event => { setFocused(true); props.onFocus?.(event); }}
            onBlur={event => { setFocused(false); props.onBlur?.(event); }}
            placeholder={props.placeholder}
            placeholderTextColor={props.placeholderTextColor ?? (palette.dark ? palette.muted : undefined)}
            secureTextEntry={props.secureTextEntry}
            autoCorrect={props.autoCorrect}
            autoCapitalize={props.autoCapitalize}
            multiline={props.multiline}
            numberOfLines={props.numberOfLines}
            renderErrorMessage={Boolean(props.error ?? props.errorMessage)}
            errorMessage={props.error ?? props.errorMessage}
            errorStyle={[styles.errorStyle, props.errorStyle]}
        />
    );
};

const useStyles = themedStyles(palette => StyleSheet.create({
    inputContainer: {
        backgroundColor: palette.field,
        minHeight: 50,
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderColor: palette.border,
    },
    text: { fontFamily: "InterRegular", color: palette.text },
    containerInput: {
        paddingHorizontal: 0,
        paddingVertical: 0,
        marginBottom: 10,
    },
    errorStyle: {
        color: palette.danger,
        fontFamily: "PoppinsRegular",
        fontSize: 13,
        marginVertical: 6,
        marginLeft: 4,
    },
}));

export default MyInput;
