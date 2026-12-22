import { createContext } from "react";
import type { User } from "../types";

export type UserContextValue = {
  user: User | null;
  setUser: (user: User | null) => void;
};

const UserContext = createContext<UserContextValue | null>(null);

export default UserContext;