import { useState, useEffect, useCallback } from "react";
import { setToken, getToken, removeToken } from "../api/token";
import { useUser } from "../hooks/useUser";
import { AuthContext } from "./authContextDef";

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(undefined);
  const { getMe } = useUser();

  const login = useCallback(
    async (token) => {
      try {
        setToken(token);
        const me = await getMe(token);
        const authData = { token, me };
        setAuth(authData);
        localStorage.setItem("anime_user", JSON.stringify(me));
        // Sincronizar evento de autenticación para componentes que escuchan cambios globales
        window.dispatchEvent(
          new CustomEvent("auth:login_success", { detail: { token, user: me } })
        );
        return me;
      } catch (error) {
        console.error("Error al autenticar con token:", error);
        removeToken();
        setAuth(null);
        throw error;
      }
    },
    [getMe]
  );

  const logout = useCallback(() => {
    setAuth(null);
    removeToken();
    window.dispatchEvent(new Event("auth:session_expired"));
  }, []);

  useEffect(() => {
    let isMounted = true;
    const initAuth = async () => {
      const token = getToken();
      if (!token) {
        if (isMounted) setAuth(null);
      } else {
        try {
          await login(token);
        } catch {
          if (isMounted) setAuth(null);
        }
      }
    };
    initAuth();
    return () => {
      isMounted = false;
    };
  }, [login]);

  const valueContext = {
    auth,
    user: auth?.me || null,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={valueContext}>
      {children}
    </AuthContext.Provider>
  );
}
