import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from '../Login/Auth.module.css';

function Registro() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (evento) => {
    evento.preventDefault();
    setError(null);

    if (password !== confirmacion) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setEnviando(true);
    try {
      // Crea el usuario en Firebase y deja la sesión iniciada
      await signup(email, password);
      navigate('/');
    } catch (err) {
      // Firebase devuelve códigos de error estandarizados
      if (err.code === 'auth/email-already-in-use') {
        setError('Ese email ya está registrado.');
      } else if (err.code === 'auth/weak-password') {
        setError('La contraseña debe tener al menos 6 caracteres.');
      } else if (err.code === 'auth/invalid-email') {
        setError('El email no es válido.');
      } else {
        console.error('Error en el registro:', err);
        setError('No se pudo crear la cuenta. Intentá de nuevo.');
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className={styles.card}>
      <h1 className={styles.titulo}>Creá tu cuenta</h1>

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
            placeholder="Mínimo 6 caracteres"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </label>

        <label className={styles.campo}>
          Repetí la contraseña
          <input
            type="password"
            className={styles.input}
            value={confirmacion}
            onChange={e => setConfirmacion(e.target.value)}
            autoComplete="new-password"
            minLength={6}
            required
          />
        </label>

        {error && (
          <p className={styles.error} role="alert">
            {error}{' '}
            {error.startsWith('Ese email') && <Link to="/login">Iniciá sesión</Link>}
          </p>
        )}

        <button type="submit" className={styles.boton} disabled={enviando}>
          {enviando ? 'Creando cuenta...' : 'Registrarme'}
        </button>
      </form>

      <p className={styles.pie}>
        ¿Ya tenés cuenta? <Link to="/login">Ingresá</Link>
      </p>
    </div>
  );
}

export default Registro;
