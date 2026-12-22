import { createContext } from "react";
import type { Lang } from "../types";

export type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export default LanguageContext;