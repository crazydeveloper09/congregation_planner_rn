import AuthLayout from "./components/AuthLayout";
import { useNavigation } from "@react-navigation/native";
import React, { useContext, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '@rneui/themed';
import { Context as AuthContext } from '../../contexts/AuthContext';
import ButtonC from '../../commonComponents/Button';
import AuthInput from "../../commonComponents/OutlinedFormInput";
import useLocaLization from '../../hooks/useLocalization';
import { authTranslations } from './translations';

const CongregationsTwoFactorScreen: React.FC = () => {
    const [code, setCode] = useState("");
    const navigation = useNavigation();
    const { state, verifyUser } = useContext(AuthContext)
    const i18n = useLocaLization(authTranslations);

    return (
        <AuthLayout title={i18n.t("twoFactorHeading")} onBack={() => navigation.goBack()}>
            { state.errMessage && <Text style={styles.errMessage}>{state.errMessage}</Text> }
            { state.successMessage && <Text style={styles.successMessage}>{state.successMessage}</Text> }
            <AuthInput icon="shield-check-outline"
                label={i18n.t('codeLabel')}
                placeholder={i18n.t('codePlaceholder')}
                value={code}
                onChangeText={value => setCode(value.replace(/\D/g, ""))}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                maxLength={6}
            />
            <ButtonC 
                title={i18n.t('twoFactorButtonText')}
                onPress={() => { if (/^\d{6}$/.test(code)) verifyUser({ code, userID: state.userID }); }}
                isLoading={state.isLoading}
            />
        </AuthLayout>
    )
}

const styles = StyleSheet.create({
    errMessage: {
        color: 'red',
        fontSize: 20,
        textAlign: 'center',
        marginBottom: 15
    },
    successMessage: {
        color: 'green',
        fontSize: 20,
        textAlign: 'center',
        marginBottom: 15
    }
})

export default CongregationsTwoFactorScreen;