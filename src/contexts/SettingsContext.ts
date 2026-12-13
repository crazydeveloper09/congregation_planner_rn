import { Platform } from "react-native";
import { isAxiosError } from "axios";
import packageJson from "../../package.json";
import type { AppearanceMode } from "../helpers/appearance";
import createDataContext from "./createDataContext";
import tmApi from "../api/territories";
import { navigate } from "../RootNavigation";
import { showMessage } from "react-native-flash-message";
import { AxiosError } from "axios";
import useLocaLization from "../hooks/useLocalization";
import { settingsTranslations } from "../screens/Settings/translations";
import { storage } from "../helpers/storage";

const settingsTranslate = useLocaLization(settingsTranslations)

interface ISettingsState {
  mainColor: string;
  appearance: AppearanceMode;
  fontIncrement: number;
  format12h: boolean;
  isLoading: boolean;
  errMessage: '';
  loaded: boolean;
}

interface ISettingsContext {
  state: ISettingsState;
  changeMainColor: Function;
  changeAppearance: (mode: AppearanceMode) => Promise<void>;
  loadColor: Function;
  incrementFont: Function;
  changeFormat: Function;
  raiseIssue: Function;
  shareIdea: Function;
  helpInTranslation: Function;
}

const settingsReducer = (
  state: ISettingsState,
  action: { type: string; payload: any }
) => {
  switch (action.type) {
    case "change_appearance":
      return { ...state, appearance: action.payload };
    case "change_color": {
      return { ...state, mainColor: action.payload };
    }
    case "change_increment": {
      return { ...state, fontIncrement: action.payload };
    }
    case "set_loaded": {
      return { ...state, loaded: action.payload };
    }
    case "change_format": {
      return { ...state, format12h: action.payload };
    }
    case "load_color": {
      return state;
    }
    case "add_error":
      return { ...state, errMessage: action.payload, isLoading: false };
    case "turn_on_loading":
      return { ...state, isLoading: true, errMessage: "" };
    case "turn_off_loading":
      return { ...state, isLoading: false };
    default:
      return state;
  }
};
const loadColor = (dispatch: Function) => {
  return async () => {
    try {
      const mainColor = await storage.getItem("mainColor");
      const fontIncrement = await storage.getItem("fontIncrement");
      const is12hFormat = await storage.getItem("is12hFormat");
      const appearance = await storage.getItem("appearance");
      if (appearance === "light" || appearance === "dark" || appearance === "system") {
        dispatch({ type: "change_appearance", payload: appearance });
      }

      if (mainColor) {
        dispatch({ type: "change_color", payload: mainColor });
      }

      if (fontIncrement !== null) {
        dispatch({ type: "change_increment", payload: Number(fontIncrement) });
      }

      if (is12hFormat !== null) {
        dispatch({ type: "change_format", payload: is12hFormat === "true" });
      }

    } catch {
      // The initial settings remain available if storage cannot be read.
    } finally {
      dispatch({ type: "set_loaded", payload: true });
    }
  };
};


const changeAppearance = (dispatch: Function) => async (mode: AppearanceMode) => {
  await storage.setItem("appearance", mode);
  dispatch({ type: "change_appearance", payload: mode });
};

const changeMainColor = (dispatch: Function) => {
  return async (newColor: string) => {
    await storage.setItem("mainColor", newColor);

    dispatch({ type: "change_color", payload: newColor });
  };
};

const incrementFont = (dispatch: Function) => {
  return async (newIncrement: number) => {
    await storage.setItem("fontIncrement", newIncrement.toString());

    dispatch({ type: "change_increment", payload: newIncrement });
  };
};

const changeFormat = (dispatch: Function) => {
  return async (is12hFormat: boolean) => {
    await storage.setItem("is12hFormat", is12hFormat.toString());

    dispatch({ type: "change_format", payload: is12hFormat });
  };
};

const contributionAction = (path: string, fields: string[], successKey: string) => (dispatch: Function) => {
  return async (...values: string[]) => {
    dispatch({ type: "turn_on_loading" });
    try {
      const details = Object.fromEntries(fields.map((field, index) => [field, values[index]]));
      const platform = ["ios", "android", "web"].includes(Platform.OS) ? Platform.OS : "other";
      await tmApi.post(path, { ...details, version: packageJson.version, platform });
      dispatch({ type: "turn_off_loading" });
      navigate("Settings");
      showMessage({ message: settingsTranslate.t(successKey), type: "success" });
    } catch (error) {
      const responseMessage = isAxiosError<{ message?: string }>(error) ? error.response?.data?.message : undefined;
      const message = responseMessage || settingsTranslate.t("contributionFailed") || "Could not send the report. Try again.";
      dispatch({ type: "add_error", payload: message });
      showMessage({ message, type: "danger" });
    }
  };
};

const shareIdea = contributionAction("/share-idea", ["name", "shortDescription", "detailedDescription", "contactEmail"], "successFeedbackLabel");
const raiseIssue = contributionAction("/raise-issue", ["name", "shortDescription", "detailedDescription", "contactEmail"], "successRaiseIssueLabel");
const helpInTranslation = contributionAction("/translate", ["name", "primaryLanguage", "toLanguage", "contactEmail"], "successTranslateLabel");

export const { Context, Provider } = createDataContext<
  ISettingsState,
  ISettingsContext
>(
  settingsReducer,
  { changeAppearance, changeMainColor, changeFormat, loadColor, incrementFont, shareIdea, raiseIssue, helpInTranslation },
  { mainColor: "#1f8aad", appearance: "system", fontIncrement: 0, format12h: false, isLoading: false, errMessage: '', loaded: false }
);
