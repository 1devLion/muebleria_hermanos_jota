import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { finishes } from '../data/finishes.js';
import { imageSrc } from '../utils/imageSrc.js';
import './ProductCard.css';

export const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const finish = finishes.find((item) => item.id === product.acabado);

  return (
    <div className="product-card">
      <img
        src={imageSrc(product.imagenUrl)}
        alt={product.nombre}
        className="product-image"
      />

      <div className="product-info">
        <h3>{product.nombre}</h3>
        {/* Descripción corta (opcional en el modelo); el CSS la limita a 3 líneas */}
        {product.descripcion && <p className="product-description">{product.descripcion}</p>}
        <p className="product-price">
          ${product.precio.toLocaleString('es-AR')}
        </p>
        {product.acabado && (
          <p className="product-finish">
            Acabado: {finish ? finish.name : product.acabado}
          </p>
        )}

        <div className="product-actions">
          <Link to={`/productos/${product._id}`} className="btn-detalle">
            Ver Detalle
          </Link>

          <button
            type="button"
            className="btn-agregar"
            onClick={() => addToCart(product)}
            aria-label={`Añadir ${product.nombre} al carrito`}
          >
            🛒
          </button>
        </div>
      </div>
    </div>
  );
};