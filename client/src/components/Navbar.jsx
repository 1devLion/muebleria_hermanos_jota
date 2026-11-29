import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './Navbar.css';

const PUBLIC_LINKS = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/productos', label: 'Productos' },
  { to: '/contacto', label: 'Contacto' },
];

// El carrito sigue llegando por props en este commit.
// Lo conectamos a useCart cuando migremos el estado global.
function Navbar({ cartCount = 0, onCartClick, children }) {
  const { user, loading, logout } = useAuth();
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
              <span className="navbar-user">{user.nombre}</span>

              <NavLink to="/mis-pedidos" className="navbar-link">
                Mis pedidos
              </NavLink>

              <NavLink to="/perfil" className="navbar-link">
                Perfil
              </NavLink>

              {user.rol === 'admin' && (
                <NavLink to="/admin/crear-producto" className="navbar-link">
                  Administración
                </NavLink>
              )}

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
            onClick={onCartClick}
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
