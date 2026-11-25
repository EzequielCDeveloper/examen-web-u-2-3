import { useCallback } from "react";
import { getMeApi } from "../api/user";

export function useUser() {
  const getMe = useCallback(async (token) => {
    try {
      const result = await getMeApi(token);
      return result;
    } catch (error) {
      throw new Error("Error al obtener el usuario", { cause: error });
    }
  }, []);

  return { getMe };
}
