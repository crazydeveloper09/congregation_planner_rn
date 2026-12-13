import { getLocales } from "expo-localization";

export const supportedLanguages = ["en", "pl", "fr", "it", "de", "es", "sq", "ka", "ro", "pt"];

export function appLanguage() {
  const language = getLocales()[0]?.languageCode;
  return language && supportedLanguages.includes(language) ? language : "en";
}
