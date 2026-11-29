import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getProfile, loginUser, registerUser } from '../services/authApi.js';
import { getToken, removeToken, saveToken } from '../utils/token.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getToken());
  // true mientras se valida el token guardado al abrir la app.
  // Si no hay token no hay nada que validar, así que arranca en false.
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  // Al iniciar: si hay un token guardado, se valida pidiendo el perfil.
  useEffect(() => {
    if (!getToken()) return;

    let cancelled = false;

    getProfile()
      .then((profile) => {
        if (!cancelled) setUser(profile);
      })
      .catch((error) => {
        if (cancelled) return;
        // Token inválido o vencido: se limpia la sesión.
        // Si el fallo fue de conexión (sin status), el token se conserva en el
        // storage para reintentar en la próxima carga, pero esta vez queda sin sesión.
        if (error.status === 401) removeToken();
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Guarda la sesión que devuelve el backend ({ token, usuario }).
  const startSession = useCallback(({ token: newToken, usuario }) => {
    saveToken(newToken);
    setToken(newToken);
    setUser(usuario);
    return usuario;
  }, []);

  // Los errores de la API (con .message) se propagan para mostrarlos en el formulario.
  const login = useCallback(
    async (credentials) => startSession(await loginUser(credentials)),
    [startSession]
  );

  const register = useCallback(
    async (data) => startSession(await registerUser(data)),
    [startSession]
  );

  const logout = useCallback(() => {
    removeToken();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, loading, login, register, logout }),
    [user, token, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}
