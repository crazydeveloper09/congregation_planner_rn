import AuthLayout from "./components/AuthLayout";
import React, { useContext, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '@rneui/themed';
import { Context as AuthContext } from '../../contexts/AuthContext';
import ButtonC from '../../commonComponents/Button';
import AuthInput from "../../commonComponents/OutlinedFormInput";
import useLocaLization from '../../hooks/useLocalization';
import { authTranslations } from './translations';

const CongregationsVerificationScreen: React.FC = () => {
    const [code, setCode] = useState("");
    const { state, verifyNewUser } = useContext(AuthContext)
    const authTranslate = useLocaLization(authTranslations);

    return (
        <AuthLayout step={2} title={authTranslate.t("verificationLabel")}>
            { state.errMessage && <Text style={styles.errMessage}>{state.errMessage}</Text> }
            { state.successMessage && <Text style={styles.successMessage}>{state.successMessage}</Text> }
            <AuthInput icon="shield-check-outline"
                label={authTranslate.t('codeLabel')}
                placeholder={authTranslate.t('codePlaceholder')}
                value={code}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                maxLength={6}
                onChangeText={value => setCode(value.replace(/\D/g, ""))}
            />
            <ButtonC 
                title={authTranslate.t('verificationButtonText')}
                onPress={() => { if (/^\d{6}$/.test(code)) verifyNewUser({ code, userID: state.userID }); }}
                isLoading={state.isLoading}
            />
        </AuthLayout>
    )
}

const styles = StyleSheet.create({
    container: {
        padding: 15
    },
    header: {
        marginBottom: 15,
        textAlign: 'center',
        fontFamily: 'MontserratSemiBold',
        color: '#1F8AAD'
    },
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

export default CongregationsVerificationScreen;