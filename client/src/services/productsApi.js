import { API_URL } from '../config.js';
import { request, withBody, authHeaders } from './http.js';

const BASE_URL = `${API_URL}/api/productos`;

// Los GET son públicos. Crear, editar y eliminar requieren token de admin.
export const getProducts = () => request(BASE_URL);

export const getProductById = (id) => request(`${BASE_URL}/${encodeURIComponent(id)}`);

export const createProduct = (product) =>
  request(BASE_URL, withBody('POST', product, authHeaders()));

export const updateProduct = (id, product) =>
  request(`${BASE_URL}/${encodeURIComponent(id)}`, withBody('PUT', product, authHeaders()));

export const deleteProduct = (id) =>
  request(`${BASE_URL}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
