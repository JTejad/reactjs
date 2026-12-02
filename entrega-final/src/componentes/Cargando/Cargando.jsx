import styles from './Cargando.module.css';

// Indicador de carga reutilizable
function Cargando({ texto = 'Cargando...' }) {
  return (
    <div className={styles.contenedor} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <span className={styles.texto}>{texto}</span>
    </div>
  );
}

export default Cargando;
