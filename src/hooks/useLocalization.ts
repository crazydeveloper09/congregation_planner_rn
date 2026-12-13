import { Dict, I18n } from "i18n-js";
import { catalogues } from "../i18n/catalogues";
import { appLanguage } from "../i18n/languages";

const instances = new WeakMap<Dict, I18n>();

export default function useLocaLization(translations: Dict) {
  let i18n = instances.get(translations);
  if (!i18n) {
    const english = Object.entries(translations.en ?? {});
    const extra = Object.fromEntries(Object.entries(catalogues).map(([language, catalogue]) => [
      language,
      Object.fromEntries(english.map(([key, text]) => [key, typeof text === "string" ? catalogue[text] ?? text : text])),
    ]));
    i18n = new I18n({ ...extra, ...translations });
    i18n.enableFallback = true;
    i18n.defaultLocale = "en";
    instances.set(translations, i18n);
  }
  i18n.locale = appLanguage();
  return i18n;
}
