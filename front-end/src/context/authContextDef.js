import { createContext } from "react";

export const AuthContext = createContext({
  auth: undefined,
  user: null,
  login: () => null,
  logout: () => null,
});
