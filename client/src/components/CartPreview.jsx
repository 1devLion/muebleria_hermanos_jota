import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { imageSrc } from '../utils/imageSrc.js';
import './CartPreview.css';

function CartPreview() {
  const {
    cart,
    cartTotal,
    cartOpen,
    closeCart,
    incrementItem,
    decrementItem,
    removeItem,
    clearCart,
  } = useCart();

  const [purchased, setPurchased] = useState(false);

  // Cierra el panel al hacer clic fuera del carrito.
  useEffect(() => {
    if (!cartOpen) return;

    function handleMouseDown(event) {
      if (!event.target.closest('.navbar-cart')) closeCart();
    }

    document.addEventListener('mousedown', handleMouseDown);
    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, [cartOpen, closeCart]);

  // También se puede cerrar con Escape.
  useEffect(() => {
    if (!cartOpen) return;

    function handleKeyDown(event) {
      if (event.key === 'Escape') closeCart();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [cartOpen, closeCart]);

  // Conserva el mensaje de compra simulada hasta conectar el endpoint.
  useEffect(() => {
    if (!purchased) return;

    const timer = setTimeout(() => {
      setPurchased(false);
      closeCart();
    }, 1500);

    return () => clearTimeout(timer);
  }, [purchased, closeCart]);

  if (!cartOpen) return null;

  function handleCheckout() {
    clearCart();
    setPurchased(true);
  }

  if (purchased) {
    return (
      <div className="cart-preview" role="status">
        <p className="cart-preview-success">¡Gracias por tu compra! (simulada)</p>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="cart-preview">
        <p className="cart-preview-empty">Tu carrito está vacío.</p>
      </div>
    );
  }

  return (
    <div className="cart-preview">
      <ul className="cart-preview-list">
        {cart.map((item) => (
          <li key={item.id} className="cart-preview-item">
            <img
              src={imageSrc(item.image)}
              alt={item.name}
              className="cart-preview-image"
            />

            <div className="cart-preview-info">
              <p className="cart-preview-name">{item.name}</p>
              <p className="cart-preview-subtotal">
                ${(item.price * item.quantity).toLocaleString('es-AR')}
              </p>

              <div className="cart-preview-qty">
                <button
                  type="button"
                  className="cart-qty-btn"
                  onClick={() => decrementItem(item.id)}
                  aria-label={`Restar unidad de ${item.name}`}
                >
                  −
                </button>

                <span className="cart-qty-value">{item.quantity}</span>

                <button
                  type="button"
                  className="cart-qty-btn"
                  onClick={() => incrementItem(item.id)}
                  aria-label={`Sumar unidad de ${item.name}`}
                >
                  +
                </button>
              </div>
            </div>

            <button
              type="button"
              className="cart-preview-remove"
              onClick={() => removeItem(item.id)}
              aria-label={`Quitar ${item.name}`}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <div className="cart-preview-total">
        <span>Total</span>
        <span>${cartTotal.toLocaleString('es-AR')}</span>
      </div>

      <button
        type="button"
        className="cart-preview-checkout"
        onClick={handleCheckout}
      >
        Continuar compra
      </button>

      <button
        type="button"
        className="cart-preview-clear"
        onClick={clearCart}
      >
        Vaciar carrito
      </button>
    </div>
  );
}

export default CartPreview;
