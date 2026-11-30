import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Perfil.css';

function Perfil() {
  const navigate = useNavigate();
  const { user, loading, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  if (loading) {
    return (
      <section className="perfil-page">
        <p>Cargando perfil...</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="perfil-page">
        <p>No hay una sesión activa.</p>
      </section>
    );
  }

  return (
    <section className="perfil-page">
      <h1>Mi perfil</h1>
      <div className="perfil-datos">
        <p>
          <strong>Nombre:</strong> {user.nombre || user.name}
        </p>
        <p>
          <strong>Correo:</strong> {user.email}
        </p>
        {user.rol && (
          <p>
            <strong>Rol:</strong> {user.rol}
          </p>
        )}
      </div>
      <button type="button" onClick={handleLogout} className="perfil-logout">
        Cerrar sesión
      </button>
    </section>
  );
}

export default Perfil;