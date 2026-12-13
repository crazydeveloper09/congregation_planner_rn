import ScheduleForm, { ScheduleFormSection, ScheduleFormSwitch } from "../../../commonComponents/ScheduleForm";
import { useFormStyles } from "../../defaultStyles";
import React, { useContext, useEffect, useState } from "react";
import { View } from "react-native";
import { Context as CartsScheduleContext } from "../../../contexts/CartsScheduleContext";
import ButtonC from "../../../commonComponents/Button";
import OutlinedFormInput from "../../../commonComponents/OutlinedFormInput";
import ChooseDate from "../../../commonComponents/ChooseDate";
import useLocaLization from "../../../hooks/useLocalization";
import { cartScheduleTranslations } from "../translations";

interface CartDayNewScreenProps {
    route: {
        params: {
            date: Date
        }
    }
}

const CartDayNewScreen: React.FC<CartDayNewScreenProps> = ({ route }) => {
    const formStyles = useFormStyles();
    const [date, setDate] = useState<Date>(new Date())
    const [dateOpen, setDateOpen] = useState<boolean>(false)
    const [isNotFullHour, setIsNotFullHour] = useState<boolean>(false)
    const [startMinute, setStartMinute] = useState<string>('00')
    const [finishMinute, setFinishMinute] = useState<string>('00')
    const [place, setPlace] = useState<string>('')
    const [startHour, setStartHour] = useState<string>('');
    const [finalHour, setFinalHour] = useState<string>('')
    const { state, addCartDay } = useContext(CartsScheduleContext);
    const cartScheduleTranslate = useLocaLization(cartScheduleTranslations);

    useEffect(() => {
        setDate(new Date(route.params.date))
    }, [])

    return (
        <ScheduleForm>
            <ScheduleFormSection title={cartScheduleTranslate.t("formDateAndPlace")} icon="calendar-clock">
                <ChooseDate
                    label={cartScheduleTranslate.t("formDate")}
                    date={date}
                    dateOpen={dateOpen}
                    setDate={setDate}
                    setDateOpen={setDateOpen}
                />

                <OutlinedFormInput
                    icon="map-marker-outline"
                    value={place}
                    onChangeText={setPlace}
                    label={cartScheduleTranslate.t("placeLabel")}
                    placeholder={cartScheduleTranslate.t("placePlaceholder")}
                />
            </ScheduleFormSection>
            <ScheduleFormSection title={cartScheduleTranslate.t("formHours")} icon="clock-outline">
                <View style={formStyles.columns}>
                    <View style={formStyles.column}>
                        <OutlinedFormInput
                            icon="clock-outline"
                            value={startHour}
                            onChangeText={setStartHour}
                            keyboardType="numeric"
                            label={cartScheduleTranslate.t("beginHourLabel")}
                            placeholder={cartScheduleTranslate.t("beginHourPlaceholder")}
                        />
                    </View>
                    <View style={formStyles.column}>
                        <OutlinedFormInput
                            icon="clock-outline"
                            value={finalHour}
                            onChangeText={setFinalHour}
                            keyboardType="numeric"
                            label={cartScheduleTranslate.t("endHourLabel")}
                            placeholder={cartScheduleTranslate.t("endHourPlaceholder")}

                        />
                    </View>
                </View>
                <ScheduleFormSwitch
                    label={cartScheduleTranslate.t("isNotFullHourSwitchLabel")}
                    value={isNotFullHour}
                    onValueChange={setIsNotFullHour}
                />
                {isNotFullHour && <>
                    <View style={formStyles.columns}>
                        <View style={formStyles.column}>
                            <OutlinedFormInput
                                icon="clock-outline"
                                value={startMinute}
                                onChangeText={setStartMinute}
                                keyboardType="numeric"
                                label={cartScheduleTranslate.t("startMinuteLabel")}
                                placeholder={cartScheduleTranslate.t("startMinutePlaceholder")}
                            />
                        </View>
                        <View style={formStyles.column}>
                            <OutlinedFormInput
                                icon="clock-outline"
                                value={finishMinute}
                                onChangeText={setFinishMinute}
                                keyboardType="numeric"
                                label={cartScheduleTranslate.t("finishMinuteLabel")}
                                placeholder={cartScheduleTranslate.t("finishMinutePlaceholder")}
                            />
                        </View>
                    </View>
                </>}
            </ScheduleFormSection>
            <ButtonC
                title={cartScheduleTranslate.t("addText")}
                isLoading={state.isLoading}
                onPress={() => addCartDay(place, startHour, date, finalHour, startMinute, finishMinute)}
            />
        </ScheduleForm>
    )
}

export default CartDayNewScreen;