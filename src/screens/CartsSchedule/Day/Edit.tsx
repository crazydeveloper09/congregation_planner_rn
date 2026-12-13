import React, { useContext, useEffect, useState } from "react";
import { Context as CartsScheduleContext } from "../../../contexts/CartsScheduleContext";
import ButtonC from "../../../commonComponents/Button";
import { ICartDay } from "../../../contexts/interfaces";
import OutlinedFormInput from "../../../commonComponents/OutlinedFormInput";
import useLocaLization from "../../../hooks/useLocalization";
import { cartScheduleTranslations } from "../translations";
import ScheduleForm, { ScheduleFormSection } from "../../../commonComponents/ScheduleForm";

interface CartDayEditScreenProps {
    route: {
        params: {
            cartDay: ICartDay
        }
    }
}

const CartDayEditScreen: React.FC<CartDayEditScreenProps> = ({ route }) => {
    const [place, setPlace] = useState<string>('')
    const { state, editCartDay } = useContext(CartsScheduleContext)
    const cartScheduleTranslate = useLocaLization(cartScheduleTranslations)

    useEffect(() => {
        setPlace(route.params.cartDay.place)
    }, [])

    return (
        <ScheduleForm>
            <ScheduleFormSection title={cartScheduleTranslate.t("formLocation")} icon="map-marker-outline">
                <OutlinedFormInput
                    icon="map-marker-outline"
                    value={place}
                    onChangeText={setPlace}
                    label={cartScheduleTranslate.t("placeLabel")}
                    placeholder={cartScheduleTranslate.t("placePlaceholder")}
                />

            </ScheduleFormSection>
            <ButtonC
                title={cartScheduleTranslate.t("editText")}
                isLoading={state.isLoading}
                onPress={() => editCartDay(route.params.cartDay._id, place)}
            />
        </ScheduleForm>
    )
}

export default CartDayEditScreen;