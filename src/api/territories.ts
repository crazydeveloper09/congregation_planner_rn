import axios from "axios";
import { appLanguage } from "../i18n/languages";

const territories = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || "http://192.168.0.4:3000/",
});

territories.interceptors.request.use(config => {
  config.headers.set("Accept-Language", appLanguage());
  return config;
});

export default territories;
