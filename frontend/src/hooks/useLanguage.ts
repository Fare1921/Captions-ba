import { useContext } from "react";
import LanguageContext from "../contexts/LanguageContext";

// Custom hook: every component calls useLanguage() to get the chosen language.
export default function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageContext");
  return context;
}