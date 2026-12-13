import OpenSettings from "./OpenSettings";
import React from "react";
import { View, StyleSheet } from "react-native";

const HeaderRight: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <View style={styles.container}>
            {children}
            <OpenSettings />
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
        marginRight: 5
    }
})

export default HeaderRight;