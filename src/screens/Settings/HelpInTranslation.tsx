import React, { useContext, useState } from "react";
import { HelperText } from "react-native-paper";
import { Formik } from "formik";
import * as Yup from "yup";

import OutlinedFormInput from "../../commonComponents/OutlinedFormInput";
import ScheduleForm, { ScheduleFormSection } from "../../commonComponents/ScheduleForm";
import ButtonC from "../../commonComponents/Button";
import useLocaLization from "../../hooks/useLocalization";
import { Context as SettingsContext } from "../../contexts/SettingsContext";
import { authTranslations } from "../Congregation/translations";
import { settingsTranslations } from "./translations";
import { defaultDropdownStyles } from "../defaultStyles";
import OutlinedFormSelect from "../../commonComponents/OutlinedFormSelect";
import { mainTranslations } from "../../../localization";
import InfoText from "../../commonComponents/InfoText";

const HelpInTranslationScreen: React.FC = () => {
    const [primaryLanguageOpen, setPrimaryLanguageOpen] = useState(false);
    const [primaryLanguageItems] = useState([
        { label: 'Polski', value: 'Polski' },
        { label: 'English', value: 'Angielski' },
    ]);

    const authTranslate = useLocaLization(authTranslations);
    const settingsTranslate = useLocaLization(settingsTranslations);
    const mainTranslate = useLocaLization(mainTranslations);
    const { state, helpInTranslation } = useContext(SettingsContext);
    const dropdownStyles = defaultDropdownStyles(state.fontIncrement, state.mainColor);

    const validationSchema = Yup.object().shape({
        name: Yup.string().trim().max(120).required(mainTranslate.t("emptyField")),
        primaryLanguage: Yup.string().required(mainTranslate.t("emptyField")),
        toLang: Yup.string().trim().max(120).required(mainTranslate.t("emptyField")),
        email: Yup.string().trim().max(254)
            .email(mainTranslate.t("invalidEmail"))
            .required(mainTranslate.t("emptyField")),
    });

    return (
        <ScheduleForm>
            <Formik
                initialValues={{
                    name: '',
                    primaryLanguage: '',
                    toLang: '',
                    email: '',
                }}
                validationSchema={validationSchema}
                onSubmit={(values) =>
                    helpInTranslation(
                        values.name,
                        values.primaryLanguage,
                        values.toLang,
                        values.email
                    )
                }
            >
                {({
                    handleChange,
                    handleBlur,
                    handleSubmit,
                    values,
                    errors,
                    touched,
                    setFieldValue,
                }) => (
                    <>
                        <ScheduleFormSection title={settingsTranslate.t("contributionLabel")} icon="translate">
                            <OutlinedFormInput
                                icon="account-outline"
                                label={authTranslate.t("nameLabel")}
                                placeholder={authTranslate.t("namePlaceholder")}
                                value={values.name}
                                maxLength={120}
                                onChangeText={handleChange("name")}
                                onBlur={handleBlur("name")}
                                error={touched.name && errors.name ? errors.name : undefined}
                            />

                            <OutlinedFormSelect
                                value={values.primaryLanguage}
                                setValue={update => {
                                    const language = typeof update === "function" ? update(values.primaryLanguage) : update;
                                    void setFieldValue("primaryLanguage", language ?? "");
                                }}
                                open={primaryLanguageOpen}
                                setOpen={setPrimaryLanguageOpen}
                                items={primaryLanguageItems}
                                listMode="MODAL"
                                placeholder={settingsTranslate.t("primaryLanguagePlaceholder")}
                                modalTitle={settingsTranslate.t("primaryLanguageLabel")}
                                modalTitleStyle={dropdownStyles.text}
                                labelStyle={dropdownStyles.text}
                                placeholderStyle={dropdownStyles.placeholder}
                                style={dropdownStyles.container}
                            />
                            {touched.primaryLanguage && errors.primaryLanguage ? (
                                <HelperText type="error" visible accessibilityRole="alert">{errors.primaryLanguage}</HelperText>
                            ) : null}

                            <OutlinedFormInput
                                icon="translate"
                                label={settingsTranslate.t("toLangLabel")}
                                placeholder={settingsTranslate.t("toLangPlaceholder")}
                                value={values.toLang}
                                maxLength={120}
                                onChangeText={handleChange("toLang")}
                                onBlur={handleBlur("toLang")}
                                error={touched.toLang && errors.toLang ? errors.toLang : undefined}
                            />

                            <OutlinedFormInput
                                icon="email-outline"
                                label={authTranslate.t("emailLabel")}
                                placeholder={authTranslate.t("emailPlaceholder")}
                                value={values.email}
                                maxLength={254}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoComplete="email"
                                onChangeText={handleChange("email")}
                                onBlur={handleBlur("email")}
                                error={touched.email && errors.email ? errors.email : undefined}
                            />
                        </ScheduleFormSection>
                        <ButtonC
                            title={settingsTranslate.t("translateLabel")}
                            isLoading={state.isLoading}
                            onPress={handleSubmit as any}
                        />
                        <InfoText text={settingsTranslate.t("contributionDataInfo")} />
                    </>
                )}
            </Formik>
        </ScheduleForm>
    );
};

export default HelpInTranslationScreen;
