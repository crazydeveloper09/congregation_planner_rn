import { appLanguage } from "./languages";
import { catalogues } from "./catalogues";

export function localizedText(polish: string, english: string, values: Record<string, string | number> = {}) {
  const language = appLanguage();
  const text = language === "pl" ? polish : catalogues[language]?.[english] ?? english;
  return text.replace(/%\{(\w+)\}/g, (token, key) => String(values[key] ?? token));
}
