import styles from './MensajeError.module.css';

// Mensaje de error para el usuario, con botón opcional para reintentar
function MensajeError({ mensaje, onReintentar }) {
  return (
    <div className={styles.caja} role="alert">
      <span className={styles.icono} aria-hidden="true">⚠️</span>
      <p className={styles.texto}>{mensaje}</p>
      {onReintentar && (
        <button onClick={onReintentar} className={styles.boton}>Reintentar</button>
      )}
    </div>
  );
}

export default MensajeError;
