import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const handleLogout = async () => {
    await logout();
    window.location.assign('/login');
  };
  return (
    <header className="navbar">
      <div className="brand"><span className="brand-mark">P</span><strong>Pathfinder</strong></div>
      <nav aria-label="Navegación principal">
        <NavLink to="/optimize">Optimizar Ruta</NavLink>
        <NavLink to="/travels">Viajes</NavLink>
        <NavLink to="/rutas-ciudades">Rutas y Ciudades</NavLink>
        <NavLink to="/buses-conductores">Buses y Conductores</NavLink>
      </nav>
      <div className="user-menu">
        <div><strong>{user?.nombre}</strong><span>{isAdmin ? 'ADMIN' : 'USER'}</span></div>
        <button type="button" className="button secondary" onClick={() => void handleLogout()}>Cerrar sesión</button>
      </div>
    </header>
  );
}
