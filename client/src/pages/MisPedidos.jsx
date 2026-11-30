import { useEffect, useState } from 'react';
import { getMyOrders } from '../services/ordersApi.js';
import './MisPedidos.css';

function formatDate(value) {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function formatPrice(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) return '$0';
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount);
}

function MisPedidos() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError('');

    getMyOrders()
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data) ? data : data?.pedidos || data?.orders || [];
        setOrders(list);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'No se pudieron cargar tus pedidos.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <section className="mis-pedidos-page">
        <h1>Mis pedidos</h1>
        <p className="mis-pedidos-estado">Cargando pedidos...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mis-pedidos-page">
        <h1>Mis pedidos</h1>
        <p className="mis-pedidos-error">{error}</p>
      </section>
    );
  }

  if (orders.length === 0) {
    return (
      <section className="mis-pedidos-page">
        <h1>Mis pedidos</h1>
        <p className="mis-pedidos-vacio">Todavía no realizaste ningún pedido.</p>
      </section>
    );
  }

  return (
    <section className="mis-pedidos-page">
      <h1>Mis pedidos</h1>
      <ul className="mis-pedidos-lista">
        {orders.map((order, index) => {
          const id = order._id || order.id || index;
          const date = order.createdAt || order.fecha;
          const total = order.total ?? order.montoTotal ?? 0;
          const items = order.items || order.productos || [];

          return (
            <li key={id} className="pedido-card">
              <div className="pedido-cabecera">
                <span className="pedido-fecha">Fecha: {formatDate(date)}</span>
                <span className="pedido-total">Total: {formatPrice(total)}</span>
              </div>

              <ul className="pedido-productos">
                {items.map((item, itemIndex) => {
                  const productName =
                    item.nombre ||
                    item.titulo ||
                    item.producto?.nombre ||
                    item.producto?.titulo ||
                    'Producto';
                  const quantity = item.cantidad ?? item.quantity ?? 1;

                  return (
                    <li key={item._id || item.id || itemIndex}>
                      {productName} x{quantity}
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default MisPedidos;