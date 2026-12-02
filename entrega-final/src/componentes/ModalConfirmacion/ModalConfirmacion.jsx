import { useEffect } from 'react';
import styles from './ModalConfirmacion.module.css';

// Modal para confirmar acciones destructivas (eliminar un producto)
function ModalConfirmacion({ titulo, mensaje, textoConfirmar = 'Eliminar', procesando, onConfirmar, onCancelar }) {
  // Escape cierra el modal, salvo mientras se está procesando
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape' && !procesando) onCancelar(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onCancelar, procesando]);

  return (
    <div className={styles.overlay} onClick={() => !procesando && onCancelar()}>
      <div
        className={styles.modal}
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-confirmacion-titulo"
      >
        <div className={styles.icono} aria-hidden="true">🗑️</div>
        <h2 id="modal-confirmacion-titulo" className={styles.titulo}>{titulo}</h2>
        <p className={styles.texto}>{mensaje}</p>
        <div className={styles.botones}>
          <button className={styles.cancelar} onClick={onCancelar} disabled={procesando} autoFocus>
            Cancelar
          </button>
          <button className={styles.confirmar} onClick={onConfirmar} disabled={procesando}>
            {procesando ? 'Eliminando...' : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ModalConfirmacion;
