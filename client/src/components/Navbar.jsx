import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import './Navbar.css';

const PUBLIC_LINKS = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/productos', label: 'Productos' },
  { to: '/contacto', label: 'Contacto' },
];

function Navbar({ children }) {
  const { user, loading, logout } = useAuth();
  const { cartCount, toggleCart } = useCart();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <Link
        to="/"
        className="navbar-logo"
        aria-label="Mueblería Hermanos Jota - Inicio"
      >
        <img src="/img/ui/logo.svg" alt="Logo de la empresa" />
      </Link>

      <nav className="navbar-nav" aria-label="Navegación principal">
        {PUBLIC_LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              isActive ? 'navbar-link navbar-link--active' : 'navbar-link'
            }
          >
            {link.label}
          </NavLink>
        ))}

        <div className="navbar-session">
          {loading ? (
            <span className="navbar-session-status" role="status">
              Validando sesión...
            </span>
          ) : user ? (
            <>
              <NavLink to="/mis-pedidos" className="navbar-link">
                Mis pedidos
              </NavLink>

              {user.rol === 'admin' && (
                <NavLink to="/admin/crear-producto" className="navbar-link">
                  Administración
                </NavLink>
              )}

              <NavLink
                to="/perfil"
                className={({ isActive }) =>
                  isActive ? 'navbar-user navbar-user--active' : 'navbar-user'
                }
                title="Ver mi perfil"
              >
                <svg
                  className="navbar-user-icon"
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6z" />
                </svg>
                <span className="navbar-user-name">{user.nombre}</span>
              </NavLink>

              <button
                type="button"
                className="navbar-link navbar-logout"
                onClick={handleLogout}
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="navbar-link">
                Iniciar sesión
              </NavLink>

              <NavLink to="/registro" className="navbar-link">
                Registrarse
              </NavLink>
            </>
          )}
        </div>

        <div className="navbar-cart">
          <button
            type="button"
            className="cart-widget"
            onClick={toggleCart}
            aria-label={`Ver carrito, ${cartCount} productos`}
          >
            <span aria-hidden="true">🛒</span>
            <span className="cart-counter">{cartCount}</span>
          </button>
          {children}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
