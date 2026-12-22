import { useContext } from "react";
import UserContext from "../contexts/UserContext";

// Custom hook: every component calls useUser() to get the signed-in user.
export default function useUser() {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used inside UserContext");
  return context;
}