import { themedStyles, usePalette } from "../../helpers/appearance";
import AuthLayout from "./components/AuthLayout";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import React, { useContext } from "react";
import { Platform, StyleSheet, View } from "react-native";
import Text from "../../commonComponents/ThemedText";
import { Formik } from "formik";
import * as Yup from "yup";

import { Context as AuthContext } from "../../contexts/AuthContext";
import { Context as SettingsContext } from "../../contexts/SettingsContext";
import ButtonC from "../../commonComponents/Button";
import AuthInput from "../../commonComponents/OutlinedFormInput";
import useLocaLization from "../../hooks/useLocalization";
import { authTranslations } from "./translations";
import { mainTranslations } from "../../../localization";
import { Checkbox } from 'react-native-paper';

const CongregationRegisterScreen: React.FC = () => {
    const styles = useStyles();
    const palette = usePalette();
    const { registerCongregation, state } = useContext(AuthContext);
    const settingsContext = useContext(SettingsContext)
    const authTranslate = useLocaLization(authTranslations);
    const mainTranslate = useLocaLization(mainTranslations);
    const navigation = useNavigation<NavigationProp<any>>();

    const validationSchema = Yup.object().shape({
        congName: Yup.string().required(mainTranslate.t("emptyField")),
        mainAdminEmail: Yup.string()
            .email(mainTranslate.t("invalidEmail"))
            .required(mainTranslate.t("emptyField")),
        secondAdminEmail: Yup.string()
            .email(mainTranslate.t("invalidEmail")),
        password: Yup.string().required(mainTranslate.t("emptyField")),
        repeatPassword: Yup.string()
            .oneOf([Yup.ref('password')], authTranslate.t("passwordsDontMatch"))
            .required(mainTranslate.t("emptyField")),
        termsAccepted: Yup.boolean()
            .oneOf([true], mainTranslate.t("mustAcceptTerms"))
            .required(mainTranslate.t("mustAcceptTerms")),
    });

    return (
        <AuthLayout step={1} title={authTranslate.t("registerLabel")}
            onBack={navigation.canGoBack() ? () => navigation.goBack() : undefined} onLogin={() => navigation.navigate("Log in")}>
            <Formik
                initialValues={{ congName: "", mainAdminEmail: "", secondAdminEmail: "", password: "", repeatPassword: "", termsAccepted: false }}
                validationSchema={validationSchema}
                onSubmit={(values) => {
                    registerCongregation(values.congName, values.mainAdminEmail, values.secondAdminEmail, values.password);
                }}
            >
                {({ handleChange, handleBlur, handleSubmit, values, errors, touched, setFieldValue }) => (
                    <>
                        { state.errMessage && <Text style={styles.errMessage}>{state.errMessage}</Text> }
                        { state.successMessage && <Text style={styles.successMessage}>{state.successMessage}</Text> }
                        <AuthInput icon="email-outline"
                            label={authTranslate.t("adminLabel")}
                            placeholder={authTranslate.t("adminPlaceholder")}
                            value={values.mainAdminEmail}
                            onChangeText={handleChange("mainAdminEmail")}
                            onBlur={handleBlur("mainAdminEmail")}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            error={touched.mainAdminEmail && errors.mainAdminEmail ? errors.mainAdminEmail : undefined}
                        />
                        <AuthInput icon="email-outline"
                            label={authTranslate.t("secondAdminLabel")}
                            placeholder={authTranslate.t("secondAdminPlaceholder")}
                            value={values.secondAdminEmail}
                            onChangeText={handleChange("secondAdminEmail")}
                            onBlur={handleBlur("secondAdminEmail")}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            error={touched.secondAdminEmail && errors.secondAdminEmail ? errors.secondAdminEmail : undefined}
                        />
                        <AuthInput icon="lock-outline"
                            label={authTranslate.t('passwordLabel')}
                            placeholder={authTranslate.t('passwordPlaceholder')}
                            value={values.password}
                            onChangeText={handleChange("password")}
                            onBlur={handleBlur("password")}
                            secureTextEntry
                            autoCapitalize='none'
                            autoCorrect={false}
                            error={touched.password && errors.password ? errors.password : undefined}
                        />
                        <AuthInput icon="lock-check-outline"
                            label={authTranslate.t('repeatPasswordLabel')}
                            placeholder={authTranslate.t('repeatPasswordPlaceholder')}
                            value={values.repeatPassword}
                            onChangeText={handleChange("repeatPassword")}
                            onBlur={handleBlur("repeatPassword")}
                            secureTextEntry
                            autoCapitalize='none'
                            autoCorrect={false}
                            error={touched.repeatPassword && errors.repeatPassword ? errors.repeatPassword : undefined}
                        />
                        <AuthInput icon="account-outline"
                            label={authTranslate.t("usernameLabel")}
                            placeholder={authTranslate.t("congNamePlaceholder")}
                            value={values.congName}
                            onChangeText={handleChange("congName")}
                            onBlur={handleBlur("congName")}
                            error={touched.congName && errors.congName ? errors.congName : undefined}
                        />
                        <View style={styles.consent}>
                            <View
                                style={[
                                styles.checkboxWrapper,
                                Platform.OS === 'ios' && styles.iosBorder,
                                ]}
                            >
                                <Checkbox
                                    status={values.termsAccepted ? 'checked' : 'unchecked'}
                                    onPress={() => setFieldValue('termsAccepted', !values.termsAccepted)}
                                    color={palette.accent} // tick color
                                    uncheckedColor={palette.accent} // outline color when unchecked
                                  
                                />
                            </View>

                            <Text style={styles.consentCopy}>
                                {authTranslate.t("privacyAccept")}
                                <Text accessibilityRole="link" style={{ color: palette.accent }}
                                    onPress={() => navigation.navigate(`Policy_${mainTranslate.locale === "pl" ? "pl" : "en"}`)}>
                                    {authTranslate.t("privacyPolicy")}
                                </Text>
                            </Text>
                        </View>
                        {touched.termsAccepted && errors.termsAccepted && (
                        <Text style={{ color: palette.danger }}>{errors.termsAccepted}</Text>
                        )}
                                    
                        <ButtonC
                            title={authTranslate.t("registerLabel")}
                    
                            isLoading={state.isLoading}
                            onPress={handleSubmit as any}
                        />
                    </>
                )}
            </Formik>
        </AuthLayout>
    );
};

const useStyles = themedStyles(palette => StyleSheet.create({
    container: {
        backgroundColor: palette.background,
        padding: 15,
    },
    errMessage: {
        color: palette.danger,
        fontSize: 20,
        textAlign: 'center',
        marginBottom: 15
    },
    successMessage: {
        color: 'green',
        fontSize: 20,
        textAlign: 'center',
        marginBottom: 15
    },
    consent: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10 },
    consentCopy: { flex: 1, minWidth: 0, color: palette.text, fontFamily: "InterRegular", lineHeight: 21 },
    checkboxWrapper: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    iosBorder: {
        borderWidth: 1,
        borderColor: palette.text, // or palette.accent
        borderRadius: 2,
    },
}));

export default CongregationRegisterScreen;
