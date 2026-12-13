import { usePalette } from "../../../helpers/appearance";
import { scheduleIcons } from "../../../helpers/scheduleIcons";
import { useScheduleCardStyles } from "../../../commonComponents/scheduleCardStyles";
import React, { useContext, useEffect, useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import Text from "../../../commonComponents/ThemedText";
import { ICartDay, ICartHour, IPreacher } from "../../../contexts/interfaces";
import { Context as CartsScheduleContext } from "../../../contexts/CartsScheduleContext";
import { Context as PreachersContext } from "../../../contexts/PreachersContext";
import { Context as AuthContext } from "../../../contexts/AuthContext";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import OutlinedFormSelect from "../../../commonComponents/OutlinedFormSelect";
import ButtonC from "../../../commonComponents/Button";
import { ScheduleFormSwitch } from "../../../commonComponents/ScheduleForm";
import OutlinedFormInput from "../../../commonComponents/OutlinedFormInput";
import { defaultDropdownStyles } from "../../defaultStyles";
import useLocaLization from "../../../hooks/useLocalization";
import { cartScheduleTranslations } from "../translations";
import { Context as SettingsContext } from "../../../contexts/SettingsContext";
import { convertTo12HourRange } from "../helpers/time";

interface CartsScheduleHoursProps {
  hour: ICartHour;
  preachers: IPreacher[];
  day: ICartDay;
  dayItems: number;
}

const CartsScheduleHours: React.FC<CartsScheduleHoursProps> = ({ hour, preachers, day, dayItems }) => {
  const cartScheduleTranslate = useLocaLization(cartScheduleTranslations)
  const [preacher1Value, setPreacher1Value] = useState("");
  const [preacher1Open, setPreacher1Open] = useState(false);
  const [preacher1Items, setPreacher1Items] = useState([
    {label: cartScheduleTranslate.t("freeSpot"), value: ""}
  ]);
  const [preacher2Value, setPreacher2Value] = useState("");
  const [preacher2Open, setPreacher2Open] = useState(false);
  const [preacher2Items, setPreacher2Items] = useState([
    {label: cartScheduleTranslate.t("freeSpot"), value: ""}
  ]);
  const [isOtherPreacher1, setIsOtherPreacher1] = useState<boolean>(false);
  const [otherPreacher1, setOtherPreacher1] = useState<string>("")
  const [isOtherPreacher2, setIsOtherPreacher2] = useState<boolean>(false);
  const [otherPreacher2, setOtherPreacher2] = useState<string>("")
  const [editMode, setEditMode] = useState(false);
  const scheduleCardStyles = useScheduleCardStyles();
  const palette = usePalette();
  const { assignPreachersToHours } = useContext(CartsScheduleContext);
  const {state} = useContext(PreachersContext)
  const authContext = useContext(AuthContext)
  const settingsContext = useContext(SettingsContext);
  const dropdownStyles = defaultDropdownStyles(settingsContext.state.fontIncrement, settingsContext.state.mainColor)

  useEffect(() => {
    const currentPreacher = state.preacher;
    const canEditAll =
      currentPreacher?.roles?.includes("can_edit_cartSchedule") ||
      authContext.state.whoIsLoggedIn === "admin";

    const visiblePreachers = preachers?.filter((preacher) => {
      if (canEditAll) return preacher.roles.includes("can_see_cartSchedule");
      // jeśli może przypisać tylko siebie:
      if (currentPreacher?.roles?.includes("can_self-assign_cartHour"))
        return preacher._id === currentPreacher._id;
      return false;
    });

    const selectItems = visiblePreachers.map((preacher) => ({
      label: preacher.name,
      value: preacher._id,
    }));

    const baseItems = [{ label: cartScheduleTranslate.t("freeSpot"), value: "" }];

    setPreacher1Items([...baseItems, ...selectItems, {label: hour?.preacher1?.name, value: hour?.preacher1?._id}]);
    setPreacher2Items([...baseItems, ...selectItems, {label: hour?.preacher2?.name, value: hour?.preacher2?._id}]);

    setPreacher1Value(hour?.preacher1?._id || "");
    setPreacher2Value(hour?.preacher2?._id || "");
  }, []);


  return (
    <View style={[scheduleCardStyles.card, scheduleCardStyles.listCard]}>
      <View style={[scheduleCardStyles.header, { borderLeftColor: settingsContext.state.mainColor }]}>
        <MaterialCommunityIcons name={scheduleIcons.carts} size={22} color={palette.dark ? palette.accent : settingsContext.state.mainColor} />
        <Text style={[scheduleCardStyles.heading, styles.title, { fontSize: 17 + settingsContext.state.fontIncrement }]}>
          {settingsContext.state.format12h ? convertTo12HourRange(hour?.timeDescription) : hour?.timeDescription} {dayItems > 1 && `(${day.place})`}
        </Text>
        {((state.preacher?.roles?.includes("can_edit_cartSchedule") || state.preacher?.roles?.includes("can_self-assign_cartHour")) || authContext.state.whoIsLoggedIn === "admin") && <TouchableOpacity onPress={() => setEditMode(!editMode)}>
        {editMode ? <MaterialCommunityIcons name="eye-outline" size={23 + settingsContext.state.fontIncrement} /> : <MaterialCommunityIcons name="pencil" size={23 + settingsContext.state.fontIncrement} />}
        </TouchableOpacity>}
      
      </View>
      <View style={[scheduleCardStyles.body, scheduleCardStyles.separator]}>
      {editMode ? <>
        {!isOtherPreacher1 && <OutlinedFormSelect
                value={preacher1Value}
                setValue={setPreacher1Value}
                open={preacher1Open}
                setOpen={setPreacher1Open}
                items={preacher1Items}
                listMode="MODAL"
                searchable
                modalTitleStyle={dropdownStyles.text}
                style={dropdownStyles.container}
                labelStyle={dropdownStyles.text}
                placeholderStyle={dropdownStyles.placeholder}
                modalTitle={cartScheduleTranslate.t("choosePreacher1Label", { timeDescription: hour?.timeDescription })}
                placeholder={cartScheduleTranslate.t("choosePreacher1Placeholder")}
                modalContentContainerStyle={{
                  maxHeight: '100%',
                }}
                scrollViewProps={{
                  nestedScrollEnabled: true,
                }}
            />}
            {(state.preacher?.roles?.includes("can_edit_cartSchedule") || authContext.state.whoIsLoggedIn === "admin") && <>
              <ScheduleFormSwitch
                  label={cartScheduleTranslate.t("isOtherPreacher1SwitchText")}
                  value={isOtherPreacher1}
                  onValueChange={setIsOtherPreacher1}
              />

              {isOtherPreacher1 && <>
                  <OutlinedFormInput
                      icon="account-outline"
                      value={otherPreacher1}
                      onChangeText={setOtherPreacher1}
                      label={cartScheduleTranslate.t("otherPreacher1Label")}
                      placeholder={cartScheduleTranslate.t("otherPreacherPlaceholder")}
                  />

              </>}  
            </>
            }
            {!isOtherPreacher2 && <OutlinedFormSelect
                value={preacher2Value}
                setValue={setPreacher2Value}
                open={preacher2Open}
                setOpen={setPreacher2Open}
                items={preacher2Items}
                modalTitleStyle={dropdownStyles.text}
                style={dropdownStyles.container}
                labelStyle={dropdownStyles.text}
                placeholderStyle={dropdownStyles.placeholder}
                listMode="MODAL"
                searchable
                modalTitle={cartScheduleTranslate.t("choosePreacher2Label", { timeDescription: hour?.timeDescription })}
                placeholder={cartScheduleTranslate.t("choosePreacher2Placeholder")}
                modalContentContainerStyle={{
                  maxHeight: '100%',
                }}
                scrollViewProps={{
                  nestedScrollEnabled: true,
                }}  
            />}
            {(state.preacher?.roles?.includes("can_edit_cartSchedule") || authContext.state.whoIsLoggedIn === "admin") && <>
              <ScheduleFormSwitch
                  label={cartScheduleTranslate.t("isOtherPreacher2SwitchText")}
                  value={isOtherPreacher2}
                  onValueChange={setIsOtherPreacher2}
              />
              {isOtherPreacher2 && <>
                  <OutlinedFormInput
                      icon="account-outline"
                      value={otherPreacher2}
                      onChangeText={setOtherPreacher2}
                      label={cartScheduleTranslate.t("otherPreacher2Label")}
                      placeholder={cartScheduleTranslate.t("otherPreacherPlaceholder")}
                  />

              </>}
            </>
            }
          
            <ButtonC 
              title={cartScheduleTranslate.t("assignPreacherButtonText")}
              onPress={() => {
                assignPreachersToHours(hour?._id, preacher1Value, preacher2Value, otherPreacher1, otherPreacher2, day)
                setEditMode(false)
              }}
            />
      </> : <>
        
        <Text style={[styles.preacher, !(hour?.preacher1?.name || hour.otherPreacher1) && { color: palette.dark ? palette.accent : settingsContext.state.mainColor }, {fontSize: 18 + settingsContext.state.fontIncrement}]}>{hour?.preacher1?.name || hour.otherPreacher1 || cartScheduleTranslate.t("freeSpot")}</Text>
    
        <Text style={[styles.preacher, !(hour?.preacher2?.name || hour.otherPreacher2) && { color: palette.dark ? palette.accent : settingsContext.state.mainColor }, {fontSize: 18 + settingsContext.state.fontIncrement}]}>{hour?.preacher2?.name || hour.otherPreacher2 || cartScheduleTranslate.t("freeSpot")}</Text>
      </>}
      
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  title: { flex: 1 },
  preacher: {
    paddingVertical: 4,
    fontFamily: "InterRegular",
    fontSize: 15,
  },
});

export default CartsScheduleHours;
