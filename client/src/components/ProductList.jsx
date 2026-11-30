import { useEffect, useState } from 'react';
import { ProductCard } from './ProductCard.jsx';
import { getProducts } from '../services/productsApi.js';
import './ProductList.css';

export const ProductList = ({ limit }) => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch((err) => {
        setError(
          err instanceof TypeError
            ? 'No se pudo conectar con el servidor'
            : err.message
        );
      })
      .finally(() => setLoading(false));
  }, []);

  const query = search.toLowerCase();
  const filteredProducts = products.filter(
    (product) =>
      product.nombre.toLowerCase().includes(query) ||
      (product.descripcion ?? '').toLowerCase().includes(query)
  );

  const displayedProducts = limit
    ? filteredProducts.slice(0, limit)
    : filteredProducts;

  if (loading) return <div className="loading-state">Cargando catálogo...</div>;
  if (error) return <div className="error-state">Error: {error}</div>;

  return (
    <div className="product-list-container">
      {!limit && (
        <div className="search-bar-container">
          <input
            type="text"
            placeholder="Buscar muebles por nombre o descripción..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="search-input"
          />
        </div>
      )}

      <div className="product-grid">
        {displayedProducts.length > 0 ? (
          displayedProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))
        ) : (
          <p className="no-results">
            No se encontraron productos que coincidan con tu búsqueda.
          </p>
        )}
      </div>
    </div>
  );
};
