import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Cargando from '../Cargando/Cargando';

// Muestra la ruta solo si hay sesión y, si se pasa rolesPermitidos, el rol correcto
function ProtectedRoute({ children, rolesPermitidos }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Mientras Firebase confirma la sesión no redirigimos (evita mandar al login al recargar)
  if (loading) return <Cargando />;

  // Sin sesión → al login, recordando a dónde quería ir
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // Logueado pero sin permiso → al inicio
  if (rolesPermitidos && !rolesPermitidos.includes(user.rol)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;
