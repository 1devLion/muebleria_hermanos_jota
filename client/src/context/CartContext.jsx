import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // Cada item: { id, name, price, image, quantity }
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Agrega un producto del modelo (_id, nombre, precio, imagenUrl).
  // Si ya estaba en el carrito, suma 1 a la cantidad.
  const addToCart = useCallback((product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product._id);

      if (existing) {
        return current.map((item) =>
          item.id === product._id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }

      return [
        ...current,
        {
          id: product._id,
          name: product.nombre,
          price: product.precio,
          image: product.imagenUrl, // se resuelve con imageSrc en CartPreview
          quantity: 1,
        },
      ];
    });
  }, []);

  const incrementItem = useCallback((productId) => {
    setCart((current) =>
      current.map((item) =>
        item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  }, []);

  // Baja 1 la cantidad; si llega a 0, el item sale del carrito.
  const decrementItem = useCallback((productId) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((productId) => {
    setCart((current) => current.filter((item) => item.id !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleCart = useCallback(() => setCartOpen((open) => !open), []);
  const closeCart = useCallback(() => setCartOpen(false), []);

  // Valores derivados: se calculan a partir del carrito, no se guardan en estado.
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      cartTotal,
      cartOpen,
      addToCart,
      incrementItem,
      decrementItem,
      removeItem,
      clearCart,
      toggleCart,
      closeCart,
    }),
    [cart, cartCount, cartTotal, cartOpen, addToCart, incrementItem, decrementItem, removeItem, clearCart, toggleCart, closeCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe usarse dentro de un CartProvider');
  }
  return context;
}
