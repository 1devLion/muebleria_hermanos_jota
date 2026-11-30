import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import CartPreview from './components/CartPreview.jsx';
import Footer from './components/Footer.jsx';
import Inicio from './pages/Inicio.jsx';
import Productos from './pages/Productos.jsx';
import ProductoDetalle from './pages/ProductoDetalle.jsx';
import Contacto from './pages/Contacto.jsx';
import AdminCrearProducto from './pages/AdminCrearProducto.jsx';
import AdminEditarProducto from './pages/AdminEditarProducto.jsx';
import NotFound from './pages/NotFound.jsx';
import './App.css';

// Al cambiar de ruta, la página vuelve al inicio.
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return null;
}

function App() {
  return (
    <>
      <ScrollToTop />

      <Navbar>
        <CartPreview />
      </Navbar>

      {/* Las páginas nuevas de auth y pedidos se conectarán al sumar sus rutas. */}
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/productos/:id" element={<ProductoDetalle />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/admin/crear-producto" element={<AdminCrearProducto />} />
        <Route
          path="/admin/editar-producto/:id"
          element={<AdminEditarProducto />}
        />
        <Route path="*" element={<NotFound />} />
      </Routes>

      <Footer />
    </>
  );
}

export default App;
