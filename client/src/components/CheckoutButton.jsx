import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { createOrder } from '../services/ordersApi.js';
import './CheckoutButton.css';

function CheckoutButton() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { cart, clearCart, closeCart } = useCart();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  async function handleCheckout() {
    setError('');

    if (authLoading || sending) return;

    if (!user) {
      closeCart();
      navigate('/login');
      return;
    }

    setSending(true);

    try {
      await createOrder(cart);
    } catch (err) {
      setError(err.message || 'No se pudo finalizar la compra.');
      setSending(false);
      return;
    }

    clearCart();
    setSending(false);
    closeCart();
    navigate('/mis-pedidos');
  }

  return (
    <div className="checkout-button-container">
      {error && (
        <p className="checkout-button-error" role="alert">
          {error}
        </p>
      )}

      <button
        type="button"
        className="checkout-button"
        onClick={handleCheckout}
        disabled={authLoading || sending || cart.length === 0}
      >
        {authLoading
          ? 'Validando sesión...'
          : sending
            ? 'Enviando pedido...'
            : 'Finalizar compra'}
      </button>
    </div>
  );
}

export default CheckoutButton;
