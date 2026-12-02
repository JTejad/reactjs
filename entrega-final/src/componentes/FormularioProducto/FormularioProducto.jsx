import { CATEGORIAS } from '../../data/categorias';
import styles from './FormularioProducto.module.css';

// Formulario controlado: los valores y errores vienen de Gestion por props
function FormularioProducto({ datos, errores, modoEdicion, guardando, subiendoImagen, puedeSubirImagen, onCambio, onArchivo, onEnviar, onCancelar }) {
  // Muestra el error de un campo (si hay)
  const error = (campo) =>
    errores[campo] && <span className={styles.error} id={`error-${campo}`}>{errores[campo]}</span>;

  // Props comunes de accesibilidad para inputs que pueden tener error
  const a11y = (campo) => ({
    'aria-invalid': !!errores[campo],
    'aria-describedby': errores[campo] ? `error-${campo}` : undefined,
  });

  return (
    <form onSubmit={onEnviar} className={styles.form} noValidate>
      <h2 className={styles.titulo}>{modoEdicion ? 'Editar producto' : 'Agregar producto'}</h2>

      <div className={styles.grilla}>
        <label className={`${styles.campo} ${styles.ancho}`}>
          Nombre *
          <input name="nombre" value={datos.nombre} onChange={onCambio} className={styles.input} maxLength={100} {...a11y('nombre')} />
          {error('nombre')}
        </label>

        <label className={styles.campo}>
          Categoría *
          <select name="categoria" value={datos.categoria} onChange={onCambio} className={styles.input} {...a11y('categoria')}>
            <option value="">Elegí una categoría</option>
            {CATEGORIAS.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
          {error('categoria')}
        </label>

        <label className={styles.campo}>
          Stock *
          <input name="stock" type="number" min="0" step="1" value={datos.stock} onChange={onCambio} className={styles.input} {...a11y('stock')} />
          {error('stock')}
        </label>

        <label className={styles.campo}>
          Precio *
          <input name="precio" type="number" min="1" step="any" value={datos.precio} onChange={onCambio} className={styles.input} {...a11y('precio')} />
          {error('precio')}
        </label>

        <label className={styles.campo}>
          Precio anterior <small>(opcional, para mostrar descuento)</small>
          <input name="precioAnterior" type="number" min="1" step="any" value={datos.precioAnterior} onChange={onCambio} className={styles.input} {...a11y('precioAnterior')} />
          {error('precioAnterior')}
        </label>

        <label className={styles.campo}>
          Cuotas sin interés
          <select name="cuotas" value={datos.cuotas} onChange={onCambio} className={styles.input}>
            <option value="">Sin cuotas</option>
            {[3, 6, 12, 18, 24].map(n => <option key={n} value={n}>{n} cuotas</option>)}
          </select>
        </label>

        <label className={`${styles.campo} ${styles.check}`}>
          <input name="envioGratis" type="checkbox" checked={datos.envioGratis} onChange={onCambio} />
          Envío gratis
        </label>

        <label className={`${styles.campo} ${styles.ancho}`}>
          URL de la imagen *
          <input name="imagen" type="url" placeholder="https://..." value={datos.imagen} onChange={onCambio} className={styles.input} {...a11y('imagen')} />
          {error('imagen')}
        </label>

        {/* Solo si hay clave de Imgbb en el .env */}
        {puedeSubirImagen && (
          <label className={`${styles.campo} ${styles.ancho}`}>
            …o subí una imagen desde tu computadora
            <input type="file" accept="image/*" onChange={onArchivo} disabled={subiendoImagen} />
            {subiendoImagen && <span className={styles.ayuda}>Subiendo imagen...</span>}
          </label>
        )}

        {datos.imagen && !errores.imagen && (
          <img src={datos.imagen} alt="Vista previa" className={styles.preview} />
        )}

        <label className={`${styles.campo} ${styles.ancho}`}>
          Descripción *
          <textarea name="descripcion" rows="4" value={datos.descripcion} onChange={onCambio} className={styles.input} maxLength={1000} {...a11y('descripcion')} />
          {error('descripcion')}
        </label>
      </div>

      <div className={styles.botones}>
        {modoEdicion && (
          <button type="button" onClick={onCancelar} className={styles.secundario} disabled={guardando}>
            Cancelar edición
          </button>
        )}
        <button type="submit" className={styles.primario} disabled={guardando || subiendoImagen}>
          {guardando ? 'Guardando...' : modoEdicion ? 'Guardar cambios' : 'Agregar producto'}
        </button>
      </div>
    </form>
  );
}

export default FormularioProducto;
