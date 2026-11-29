import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Envuelve una página que requiere sesión:
//   <ProtectedRoute><Perfil /></ProtectedRoute>
//   <ProtectedRoute adminOnly><AdminCrearProducto /></ProtectedRoute>
function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Mientras se valida el token guardado no se sabe si hay sesión: no redirigir todavía.
  if (loading) {
    return <p>Cargando...</p>;
  }

  // Sin sesión: a /login, recordando a dónde iba para volver después (lo lee Login.jsx).
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Ruta de admin con un usuario que no lo es: al inicio.
  if (adminOnly && user.rol !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;
