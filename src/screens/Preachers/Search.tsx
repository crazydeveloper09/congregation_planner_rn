import { themedStyles } from "../../helpers/appearance";
import { Input } from "@rneui/themed";
import React, { useContext, useEffect, useState } from "react";
import { View, StyleSheet, ScrollView, FlatList, Alert } from "react-native";
import Text from "../../commonComponents/ThemedText";
import { Context as PreachersContext } from "../../contexts/PreachersContext";
import Loading from "../../commonComponents/Loading";
import { Entypo, FontAwesome } from "@expo/vector-icons";
import Preacher from "./components/Preacher";
import { Context as SettingsContext } from "../../contexts/SettingsContext";
import useLocaLization from "../../hooks/useLocalization";
import { preachersTranslations } from "./translations";
import { useResponsive } from "../../hooks/useResponsive";

const PreachersSearchScreen: React.FC = () => {
    const styles = useStyles();
  const { isDesktop } = useResponsive();
  const [param, setParam] = useState("");
  const { loadAllPreachers, state } = useContext(PreachersContext);
  const preacherTranslate = useLocaLization(preachersTranslations);
  const settingsContext = useContext(SettingsContext);

  useEffect(() => {
    loadAllPreachers(); 
  }, []);

  if (state.errMessage) {
    Alert.alert("Server error", state.errMessage);
  }

  const filteredPreachers =
    param.trim().length === 0
      ? state.allPreachers || []
      : (state.allPreachers || []).filter((p) =>
          (p.name ?? "").toLowerCase().includes(param.toLowerCase())
        );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={
        isDesktop && { width: "50%", marginHorizontal: "auto" }
      }
    >
      <Input
        placeholder={preacherTranslate.t("nameLabel")}
        value={param}
        onChangeText={setParam}
        inputContainerStyle={styles.inputContainer}
        containerStyle={styles.containerInput}
      />

      {state.isLoading ? (
        <Loading />
      ) : filteredPreachers.length === 0 ? (
        <View style={styles.noParamContainer}>
          {param.trim().length === 0 ? (
            <>
              <FontAwesome
                name="search"
                size={45 + settingsContext.state.fontIncrement}
              />
              <Text
                style={[
                  styles.noParamText,
                  { fontSize: 18 + settingsContext.state.fontIncrement },
                ]}
              >
                {preacherTranslate.t("searchPlaceholderText")}
              </Text>
            </>
          ) : (
            <>
              <Entypo
                name="emoji-sad"
                size={45 + settingsContext.state.fontIncrement}
              />
              <Text
                style={[
                  styles.noParamText,
                  { fontSize: 18 + settingsContext.state.fontIncrement },
                ]}
              >
                {preacherTranslate.t("noEntryFoundText")}
              </Text>
            </>
          )}
        </View>
      ) : (
        <View style={styles.resultsContainer}>
          <Text
            style={[
              styles.resultsText,
              { fontSize: 18 + settingsContext.state.fontIncrement },
            ]}
          >
            {preacherTranslate.t("resultsLabelText")}: {filteredPreachers.length}
          </Text>
          <FlatList
            keyExtractor={(p) => p._id}
            data={filteredPreachers}
            renderItem={({ item }) => <Preacher preacher={item} />}
            scrollEnabled={false}
          />
        </View>
      )}
    </ScrollView>
  );
};

const useStyles = themedStyles(palette => StyleSheet.create({
  container: {
    padding: 15,
    flex: 1,
  },
  inputContainer: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderRadius: 6,
    padding: 5,
    borderColor: "black",
  },
  containerInput: {
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  noParamContainer: {
    marginTop: 65,
    justifyContent: "center",
    alignItems: "center",
    flex: 1,
  },
  noParamText: {
    marginTop: 15,
    fontSize: 18,
    textAlign: "center",
    fontFamily: "PoppinsRegular",
  },
  resultsContainer: {
    marginTop: 20,
  },
  resultsText: {
    fontSize: 18,
    textAlign: "center",
    fontFamily: "PoppinsRegular",
    marginBottom: 20,
  },
}));

export default PreachersSearchScreen;
