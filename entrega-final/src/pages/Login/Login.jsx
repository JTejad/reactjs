import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Auth.module.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Si veníamos de una ruta protegida, volvemos ahí después de loguearnos
  const destino = location.state?.from || '/';

  const handleSubmit = async (evento) => {
    evento.preventDefault();
    setError(null);
    setEnviando(true);

    try {
      await login(email, password);
      navigate(destino, { replace: true });
    } catch (err) {
      console.error('Error en el login:', err.code);
      setError(
        err.code === 'auth/too-many-requests'
          ? 'Demasiados intentos. Esperá unos minutos y probá de nuevo.'
          : 'Email o contraseña incorrectos.'
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className={styles.card}>
      <h1 className={styles.titulo}>Ingresá a tu cuenta</h1>

      <form onSubmit={handleSubmit} className={styles.form}>
        <label className={styles.campo}>
          Email
          <input
            type="email"
            className={styles.input}
            value={email}
            onChange={e => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>

        <label className={styles.campo}>
          Contraseña
          <input
            type="password"
            className={styles.input}
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {error && <p className={styles.error} role="alert">{error}</p>}

        <button type="submit" className={styles.boton} disabled={enviando}>
          {enviando ? 'Ingresando...' : 'Ingresar'}
        </button>
      </form>

      <p className={styles.pie}>
        ¿No tenés cuenta? <Link to="/registro">Creá una</Link>
      </p>
    </div>
  );
}

export default Login;
