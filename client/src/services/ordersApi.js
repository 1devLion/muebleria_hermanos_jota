import { API_URL } from '../config.js';
import { request, withBody, authHeaders } from './http.js';

const BASE_URL = `${API_URL}/api/pedidos`;

// Recibe el carrito ({ id, quantity, ... }) y manda solo lo que el backend necesita:
// el id del producto y la cantidad. Nombre, precio y total los calcula el servidor.
export const createOrder = (cart) =>
  request(
    BASE_URL,
    withBody(
      'POST',
      { items: cart.map((item) => ({ producto: item.id, cantidad: item.quantity })) },
      authHeaders()
    )
  );

// Pedidos del usuario logueado, del más nuevo al más viejo.
export const getMyOrders = () => request(BASE_URL, { headers: authHeaders() });
