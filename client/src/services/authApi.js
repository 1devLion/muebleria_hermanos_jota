import { API_URL } from '../config.js';
import { request, withBody, authHeaders } from './http.js';

const BASE_URL = `${API_URL}/api/auth`;

// Registro: { nombre, email, password } -> { token, usuario }
export const registerUser = ({ nombre, email, password }) =>
  request(`${BASE_URL}/registro`, withBody('POST', { nombre, email, password }));

// Login: { email, password } -> { token, usuario }
export const loginUser = ({ email, password }) =>
  request(`${BASE_URL}/login`, withBody('POST', { email, password }));

// Perfil del usuario logueado (usa el token guardado) -> { _id, nombre, email, rol }
export const getProfile = () =>
  request(`${BASE_URL}/perfil`, { headers: authHeaders() });
