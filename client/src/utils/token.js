const TOKEN_KEY = 'jota_token';

// Guarda el JWT. Si el storage no está disponible (modo privado, bloqueado),
// no rompe la app: la sesión solo dura hasta recargar.
export const saveToken = (token) => {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // sin storage: se ignora
  }
};

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const removeToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    // sin storage: se ignora
  }
};
