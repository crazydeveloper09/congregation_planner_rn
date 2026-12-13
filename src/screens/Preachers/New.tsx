import { IPreacher } from "../../contexts/interfaces";
import React, { useContext, useState } from 'react';
import { Platform } from "react-native";
import { HelperText } from "react-native-paper";
import ButtonC from '../../commonComponents/Button';
import { Context as PreachersContext } from '../../contexts/PreachersContext';
import OutlinedFormSelect from "../../commonComponents/OutlinedFormSelect";
import OutlinedFormInput from "../../commonComponents/OutlinedFormInput";
import ScheduleForm, { ScheduleFormSection } from "../../commonComponents/ScheduleForm";
import { defaultDropdownStyles } from '../defaultStyles';
import useLocaLization from '../../hooks/useLocalization';
import { preachersTranslations } from './translations';
import { Context as SettingsContext } from "../../contexts/SettingsContext";

export function PreacherEntryForm({ onAdded }: { onAdded?: (preacher: IPreacher) => void }) {
    const [name, setName] = useState('');
    const {addPreacher, state} = useContext(PreachersContext)
    const preacherTranslate = useLocaLization(preachersTranslations);
    const [rolesValue, setRolesValue] = useState<string[]>(['can_see_meetings', 'can_see_minimeetings'])
    const [rolesOpen, setRolesOpen] = useState<boolean>(false);
    const [rolesItems, setRolesItems] = useState([
        {label: preacherTranslate.t("ui"), value: "ui"},
        {label: preacherTranslate.t("can_see_meetings"), value: 'can_see_meetings', parent: "ui"},
        {label: preacherTranslate.t("can_edit_weekly_plans"), value: "can_edit_weekly_plans", parent: "ui"},
        {label: preacherTranslate.t("can_edit_meetings"), value: 'can_edit_meetings', parent: "ui"},
        {label: preacherTranslate.t("can_see_minimeetings"), value: 'can_see_minimeetings', parent: "ui"},
        {label: preacherTranslate.t("can_edit_minimeetings"), value: 'can_edit_minimeetings', parent: "ui"},
        {label: preacherTranslate.t("can_see_cartSchedule"), value: 'can_see_cartSchedule', parent: "ui"},
        {label: preacherTranslate.t("can_self-assign_cartHour"), value: 'can_self-assign_cartHour', parent: "ui"},
        {label: preacherTranslate.t("can_edit_cartSchedule"), value: 'can_edit_cartSchedule', parent: "ui"},
        {label: preacherTranslate.t("can_see_audio_video"), value: 'can_see_audio_video', parent: "ui"},
        {label: preacherTranslate.t("can_edit_audio_video"), value: 'can_edit_audio_video', parent: "ui"},

        {label: preacherTranslate.t("uiForms"), value: "uiForms"},
        {label: preacherTranslate.t("can_have_assignment"), value: 'can_have_assignment', parent: "uiForms"},
        {label: preacherTranslate.t("can_lead_meetings"), value: 'can_lead_meetings', parent: "uiForms"},
        {label: preacherTranslate.t("can_say_prayer"), value: 'can_say_prayer', parent: "uiForms"},
        {label: preacherTranslate.t("can_lead_minimeetings"), value: 'can_lead_minimeetings', parent: "uiForms"},

        {label: preacherTranslate.t("forms"), value: "forms"},
        {label: preacherTranslate.t("can_do_talk"), value: "can_do_talk", parent: "forms"},
        {label: preacherTranslate.t("can_do_watchtower"), value: "can_do_watchtower", parent: "forms"},
        {label: preacherTranslate.t("can_do_treasures"), value: "can_do_treasures", parent: "forms"},
        {label: preacherTranslate.t("can_do_exercise"), value: "can_do_exercise", parent: "forms"},
        {label: preacherTranslate.t("can_do_las"), value: "can_do_las", parent: "forms"},
        {label: preacherTranslate.t("can_be_reader"), value: 'can_be_reader', parent: "forms"},
        {label: preacherTranslate.t("can_be_video"), value: 'can_be_video', parent: "forms"},
        {label: preacherTranslate.t("can_be_audio"), value: 'can_be_audio', parent: "forms"},
        {label: preacherTranslate.t("can_take_mic"), value: 'can_take_mic', parent: "forms"},
        {label: preacherTranslate.t("can_be_ordinal"), value: 'can_be_ordinal', parent: "forms"},
    ]);
    const [privilegesValue, setPrivilegesValue] = useState<string[]>([])
    const [privilegesOpen, setPrivilegesOpen] = useState<boolean>(false);
    const [privilegesItems, setPrivilegesItems] = useState([
        {label: preacherTranslate.t("elder"), value: 'elder'},
        {label: preacherTranslate.t("mini_servant"), value: 'mini_servant'},
        {label: preacherTranslate.t("co"), value: 'co'},
        {label: preacherTranslate.t("pioneer"), value: 'pioneer'},
        {label: preacherTranslate.t("aux_pioneer"), value: 'aux_pioneer'},
        {label: preacherTranslate.t("admin"), value: 'admin'},
    ]);
    const settingsContext = useContext(SettingsContext);
    const dropdownStyles = defaultDropdownStyles(settingsContext.state.fontIncrement, settingsContext.state.mainColor)

    
    async function submit() {
        if (!name.trim() || state.isLoading) return;
        const created = await addPreacher(name.trim(), rolesValue, privilegesValue, Boolean(onAdded));
        if (onAdded && created) {
            setName("");
            setRolesValue(["can_see_meetings", "can_see_minimeetings"]);
            setPrivilegesValue([]);
            onAdded(created);
        }
    }

    return (
        <>
            <ScheduleFormSection title={preacherTranslate.t("sectionText")} icon="account-group-outline">
                {!!state.errMessage && <HelperText type="error" visible accessibilityRole="alert">{state.errMessage}</HelperText>}
                <OutlinedFormInput
                    icon="account-outline"
                    autoCapitalize="words"
                    label={preacherTranslate.t("nameLabel")}
                    placeholder={preacherTranslate.t("namePlaceholder")}
                    value={name}
                    onChangeText={setName}
                />
                <OutlinedFormSelect
                    multiple={true}
                    value={rolesValue}
                    setValue={setRolesValue}
                    open={rolesOpen}
                    setOpen={setRolesOpen}
                    items={rolesItems}
                    modalTitleStyle={dropdownStyles.text}
                    style={dropdownStyles.container}
                    labelStyle={dropdownStyles.text}
                    placeholderStyle={dropdownStyles.placeholder}
                    listMode="MODAL"
                    modalTitle={preacherTranslate.t("rolesLabel")}
                    modalContentContainerStyle={{
                        maxHeight: '100%',
                    }}
                    scrollViewProps={{
                        nestedScrollEnabled: true,
                    }}
                    listParentLabelStyle={{
                        fontWeight: "bold"
                    }}
                    placeholder={preacherTranslate.t("rolesPlaceholder")}
                    searchable={Platform.OS === 'web'}
                />
                <OutlinedFormSelect
                    multiple={true}
                    value={privilegesValue}
                    setValue={setPrivilegesValue}
                    open={privilegesOpen}
                    setOpen={setPrivilegesOpen}
                    items={privilegesItems}
                    modalTitleStyle={dropdownStyles.text}
                    style={dropdownStyles.container}
                    labelStyle={dropdownStyles.text}
                    placeholderStyle={dropdownStyles.placeholder}
                    listMode="MODAL"
                    modalTitle={preacherTranslate.t("privilegesLabel")}
                    placeholder={preacherTranslate.t("privilegesPlaceholder")}
                />
            </ScheduleFormSection>
            <ButtonC title={preacherTranslate.t("addButtonText")} isLoading={state.isLoading} onPress={submit} />
        </>
    )
}


export default function PreachersNewScreen() {
    return <ScheduleForm><PreacherEntryForm /></ScheduleForm>;
}