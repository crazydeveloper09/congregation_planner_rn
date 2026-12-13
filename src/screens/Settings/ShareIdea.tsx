import React, { useContext } from "react";
import { Formik } from "formik";
import * as Yup from "yup";

import OutlinedFormInput from "../../commonComponents/OutlinedFormInput";
import ScheduleForm, { ScheduleFormSection } from "../../commonComponents/ScheduleForm";
import ButtonC from "../../commonComponents/Button";
import useLocaLization from "../../hooks/useLocalization";
import { Context as SettingsContext } from "../../contexts/SettingsContext";
import { authTranslations } from "../Congregation/translations";
import { settingsTranslations } from "./translations";
import { mainTranslations } from "../../../localization";
import InfoText from "../../commonComponents/InfoText";

const ShareIdeaScreen: React.FC = () => {
    const authTranslate = useLocaLization(authTranslations);
    const settingsTranslate = useLocaLization(settingsTranslations);
    const mainTranslate = useLocaLization(mainTranslations);
    const { state, shareIdea } = useContext(SettingsContext);

    const validationSchema = Yup.object().shape({
        name: Yup.string().trim().max(120).required(mainTranslate.t("emptyField")),
        shortDescription: Yup.string().trim().max(120).required(mainTranslate.t("emptyField")),
        detailedDescription: Yup.string().trim().max(3000).required(mainTranslate.t("emptyField")),
        email: Yup.string().trim().max(254)
            .email(mainTranslate.t("invalidEmail"))
            .required(mainTranslate.t("emptyField")),
    });

    return (
        <ScheduleForm>
            <Formik
                initialValues={{
                    name: '',
                    shortDescription: '',
                    detailedDescription: '',
                    email: '',
                }}
                validationSchema={validationSchema}
                onSubmit={(values) =>
                    shareIdea(
                        values.name,
                        values.shortDescription,
                        values.detailedDescription,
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
                }) => (
                    <>
                        <ScheduleFormSection title={settingsTranslate.t("contributionLabel")} icon="message-reply-text-outline">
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
                            <OutlinedFormInput
                                icon="format-title"
                                label={settingsTranslate.t("shortDescriptionLabel")}
                                placeholder={settingsTranslate.t("shortDescriptionPlaceholder")}
                                value={values.shortDescription}
                                maxLength={120}
                                onChangeText={handleChange("shortDescription")}
                                onBlur={handleBlur("shortDescription")}
                                error={
                                    touched.shortDescription && errors.shortDescription
                                        ? errors.shortDescription
                                        : undefined
                                }
                            />
                            <OutlinedFormInput
                                icon="text-box-outline"
                                label={settingsTranslate.t("detailedDescriptionLabel")}
                                placeholder={settingsTranslate.t("detailedDescriptionPlaceholder")}
                                value={values.detailedDescription}
                                maxLength={3000}
                                onChangeText={handleChange("detailedDescription")}
                                onBlur={handleBlur("detailedDescription")}
                                multiline
                                numberOfLines={6}
                                contentStyle={{ minHeight: 112 }}
                                error={
                                    touched.detailedDescription && errors.detailedDescription
                                        ? errors.detailedDescription
                                        : undefined
                                }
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
                            title={settingsTranslate.t("feedbackLabel")}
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

export default ShareIdeaScreen;
