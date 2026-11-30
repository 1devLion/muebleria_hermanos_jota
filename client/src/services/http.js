import { getToken } from '../utils/token.js';

// Sends the request and returns the parsed JSON. The backend responds with the
// JSON directly (array or object) and errors as { mensaje: "..." }.
// If the response is not ok, throws an Error carrying that message and the HTTP
// status in `error.status` (e.g. 401, 404, 409). Connection failures have no status.
export const request = async (url, options) => {
  let res;
  try {
    res = await fetch(url, options);
  } catch {
    throw new Error('No se pudo conectar con el servidor');
  }

  // An error response may not have a JSON body (e.g. a 500 from a proxy).
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const error = new Error(data?.mensaje || `Error ${res.status} del servidor`);
    error.status = res.status;
    throw error;
  }

  return data;
};

// Header Authorization: Bearer <token>. Sin token guardado devuelve {}.
export const authHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const withBody = (method, body, extraHeaders = {}) => ({
  method,
  headers: { 'Content-Type': 'application/json', ...extraHeaders },
  body: JSON.stringify(body)
});
