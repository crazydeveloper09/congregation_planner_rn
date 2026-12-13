import { usePalette } from "../helpers/appearance";
import React, { useContext } from "react";
import { StyleSheet, TextStyle } from "react-native";
import Text from "./ThemedText";
import { Context as SettingsContext } from "../contexts/SettingsContext";

const Label: React.FC<{ text: string, style?: TextStyle }> = ({ text, style }) => {
    const palette = usePalette();
    const settingsContext = useContext(SettingsContext);
    return (
        <Text style={[styles.text, { fontSize: 15 + settingsContext.state.fontIncrement, color: palette.dark ? palette.text : "#263849" }, style]}>{text}</Text>
    )
}

const styles = StyleSheet.create({
    text: {
        fontFamily: 'InterSemiBold',
        marginVertical: 8,
        fontSize: 15,
        marginTop: 10
    }
})

export default Label