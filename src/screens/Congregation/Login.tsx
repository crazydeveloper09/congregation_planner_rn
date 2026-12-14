import { localizedText } from "../../i18n/text";
import TopMenu from "../../commonComponents/TopMenu";
import AuthLayout from "./components/AuthLayout";
import { NavigationProp } from "@react-navigation/native";
import React, {useContext, useState} from 'react';
import { View, StyleSheet, Linking } from 'react-native';
import { Text } from '@rneui/themed';
import ButtonC from '../../commonComponents/Button';
import { Context as AuthContext } from '../../contexts/AuthContext';
import AuthInput from "../../commonComponents/OutlinedFormInput";
import useLocaLization from '../../hooks/useLocalization';
import { authTranslations } from './translations';
import { Context as SettingsContext } from "../../contexts/SettingsContext";
import InfoText from '../../commonComponents/InfoText';

interface CongregationsLoginScreenProps {
    navigation: NavigationProp<any>;
    route: { params?: { type?: "admin" | "preacher" } };
}

const CongregationsLoginScreen: React.FC<CongregationsLoginScreenProps> = ({ route, navigation }) => {
    const labels = [localizedText("Administrator", "Administrator"), localizedText("Głosiciel", "Publisher")];
    const [mode, setMode] = useState(route.params?.type ?? "admin");
    const { state, signIn, logInPreacher } = useContext(AuthContext);
    const [ username, setUsername ] = useState<string>('');
    const [ password, setPassword ] = useState<string>('');
    const [ link, setLink ] = useState<string>('')
    const authTranslate = useLocaLization(authTranslations);
    const settingsContext = useContext(SettingsContext);

    return (
        <AuthLayout title={authTranslate.t("loginHeaderText")} onBack={() => navigation.goBack()}>
            <TopMenu state={labels[mode === "admin" ? 0 : 1]} data={labels} icons={["shield-account-outline", "account-outline"]} alignToContent
                updateState={selected => { if (!state.isLoading) setMode(selected === labels[0] ? "admin" : "preacher"); }} />
            { state.errMessage && <Text style={styles.errMessage}>{state.errMessage}</Text> }
            { state.successMessage && <Text style={styles.successMessage}>{state.successMessage}</Text> }
            {mode === "admin" ? <>
            <AuthInput icon="account-outline"
                label={authTranslate.t('usernameLabel')}
                placeholder={authTranslate.t('usernamePlaceholder')}
                value={username}
                onChangeText={setUsername}
                autoCapitalize='none'
                autoCorrect={false}
            />
            <AuthInput icon="lock-outline"
                label={authTranslate.t('passwordLabel')}
                placeholder={authTranslate.t('passwordPlaceholder')}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize='none'
                autoCorrect={false}
            />
            
            <ButtonC 
                title={authTranslate.t('loginButtonText')}
                onPress={() => signIn({ username, password })}
                isLoading={state.isLoading}
            />
            <View style={{ marginTop: 10 }}>
                <ButtonC 
                    title={authTranslate.t('forgotPasswordButtonText')}
                    onPress={() => Linking.openURL("https://www.congregationplanner.pl/forgot")}
                    disabled={state.isLoading}
                    color="rgba(0, 0, 0, 0.0)"
                    fontColor={settingsContext.state.mainColor}
                    isTransparent
                />
            </View>
        
            </> : <>
                <AuthInput icon="link-variant"
                    label={authTranslate.t('specialLinkLabel')}
                    placeholder={authTranslate.t('specialLinkPlaceholder')}
                    value={link}
                    onChangeText={setLink}
                    autoCapitalize='none'
                    autoCorrect={false}
                />
        
                
                <ButtonC 
                    title={authTranslate.t('loginButtonText')}
                    onPress={() => logInPreacher(link)}
                    isLoading={state.isLoading}
                />
                <InfoText text={authTranslate.t("specialLinkInstruction", {
                    openLogin: localizedText("Mam już konto – zaloguj mnie", "I already have an account – sign in"),
                    publisher: labels[1],
                    linkField: authTranslate.t("specialLinkLabel"),
                    signIn: authTranslate.t("loginButtonText"),
                })} />
            
            </>}
            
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
    },
    button: {
        backgroundColor: '#28a745'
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

export default CongregationsLoginScreen;
