import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Perfil.module.css';

function Perfil() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const cerrarSesion = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className={styles.card}>
      <span className={styles.avatar} aria-hidden="true">
        {user.email[0].toUpperCase()}
      </span>
      <h1 className={styles.titulo}>Mi cuenta</h1>
      <p className={styles.email}>{user.email}</p>
      <span className={styles.rol}>{user.rol === 'admin' ? 'Administrador' : 'Cliente'}</span>

      <button onClick={cerrarSesion} className={styles.boton}>Cerrar sesión</button>
    </div>
  );
}

export default Perfil;
