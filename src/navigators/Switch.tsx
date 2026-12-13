import { Platform } from "react-native";
import RegistrationSetup from "../screens/Congregation/RegistrationSetup";
import React, { useContext, useEffect } from "react";
import { Context as AuthContext } from "../contexts/AuthContext";
import { Context as PreachersContext } from "../contexts/PreachersContext";
import MainNavigator from "./Main";
import AuthNavigator from "./Auth";
import * as LocalAuthentication from 'expo-local-authentication';
import useLocaLization from "../hooks/useLocalization";
import { mainTranslations } from "../../localization";

const SwitchNavigator = () => {
    const { state, tryLocalSignIn, signOut } = useContext(AuthContext);
    const preachersContext = useContext(PreachersContext)
    const mainTranslate = useLocaLization(mainTranslations)

    const checkIdentity = () => {
        LocalAuthentication
            .authenticateAsync({
                promptMessage: mainTranslate.t("confirmIdentity")
            })
            .then((result) => {
                tryLocalSignIn()
                preachersContext.loadPreacherInfo(state.preacherID)
            })
            .catch((err) => {
                console.log(err)
                signOut()
            })
    } 

    useEffect(() => {
        if (Platform.OS === "web") void tryLocalSignIn();
        else checkIdentity()
    }, [])

    if (!state.token) return <AuthNavigator />;
    return state.registrationStep ? <RegistrationSetup step={state.registrationStep} /> : <MainNavigator />;
}

export default SwitchNavigator;