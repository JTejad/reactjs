import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import FormularioProducto from '../../componentes/FormularioProducto/FormularioProducto';
import ModalConfirmacion from '../../componentes/ModalConfirmacion/ModalConfirmacion';
import Cargando from '../../componentes/Cargando/Cargando';
import MensajeError from '../../componentes/MensajeError/MensajeError';
import {
  obtenerProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
} from '../../firebase/productos';
import styles from './Gestion.module.css';

const IMGBB_KEY = import.meta.env.VITE_IMGBB_API_KEY;

// El formulario trabaja con strings (así vienen de los inputs)
const formVacio = {
  nombre: '',
  categoria: '',
  precio: '',
  precioAnterior: '',
  stock: '',
  cuotas: '',
  envioGratis: false,
  imagen: '',
  descripcion: '',
};

// Producto de Firestore → valores del formulario
const aFormulario = (producto) => ({
  nombre: producto.nombre ?? '',
  categoria: producto.categoria ?? '',
  precio: String(producto.precio ?? ''),
  precioAnterior: producto.precioAnterior ? String(producto.precioAnterior) : '',
  stock: String(producto.stock ?? ''),
  cuotas: producto.cuotas ? String(producto.cuotas) : '',
  envioGratis: !!producto.envioGratis,
  imagen: producto.imagen ?? '',
  descripcion: producto.descripcion ?? '',
});

const esUrlValida = (texto) => {
  try {
    const url = new URL(texto);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

// Devuelve un objeto { campo: 'mensaje' } con los errores (vacío si está todo bien)
const validar = (datos) => {
  const errores = {};
  const precio = Number(datos.precio);
  const stock = Number(datos.stock);

  if (!datos.nombre.trim()) errores.nombre = 'El nombre es obligatorio.';
  else if (datos.nombre.trim().length < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres.';

  if (!datos.categoria) errores.categoria = 'Elegí una categoría.';

  if (datos.precio === '' || Number.isNaN(precio) || precio <= 0) {
    errores.precio = 'El precio debe ser mayor a 0.';
  }

  if (datos.precioAnterior !== '') {
    const anterior = Number(datos.precioAnterior);
    if (Number.isNaN(anterior) || anterior <= precio) {
      errores.precioAnterior = 'Tiene que ser mayor que el precio actual (o dejalo vacío).';
    }
  }

  if (datos.stock === '' || !Number.isInteger(stock) || stock < 0) {
    errores.stock = 'El stock debe ser un número entero, 0 o más.';
  }

  if (!datos.imagen.trim()) errores.imagen = 'La imagen es obligatoria.';
  else if (!esUrlValida(datos.imagen.trim())) errores.imagen = 'Ingresá una URL válida (https://...).';

  if (datos.descripcion.trim().length < 10) {
    errores.descripcion = 'La descripción debe tener al menos 10 caracteres.';
  }

  return errores;
};

// Valores del formulario → objeto para guardar en Firestore (con los tipos correctos)
const aProducto = (datos) => {
  const producto = {
    nombre: datos.nombre.trim(),
    categoria: datos.categoria,
    precio: Number(datos.precio),
    stock: Number(datos.stock),
    envioGratis: datos.envioGratis,
    imagen: datos.imagen.trim(),
    descripcion: datos.descripcion.trim(),
    // null en vez de omitirlos: así al editar se pueden "borrar"
    precioAnterior: datos.precioAnterior ? Number(datos.precioAnterior) : null,
    cuotas: datos.cuotas ? Number(datos.cuotas) : null,
  };
  return producto;
};

function Gestion() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(null);

  const [datos, setDatos] = useState(formVacio);
  const [errores, setErrores] = useState({});
  const [productoAEditar, setProductoAEditar] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [subiendoImagen, setSubiendoImagen] = useState(false);

  const [productoAEliminar, setProductoAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  // Aviso de éxito o error después de cada operación: { tipo: 'ok' | 'error', texto }
  const [aviso, setAviso] = useState(null);

  const cargarProductos = () => {
    setCargando(true);
    setErrorCarga(null);
    obtenerProductos()
      .then(setProductos)
      .catch(err => {
        console.error('Error al cargar productos:', err);
        setErrorCarga('No pudimos cargar los productos.');
      })
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  // El aviso se va solo a los 4 segundos
  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(timer);
  }, [aviso]);

  const manejarCambio = (evento) => {
    const { name, value, type, checked } = evento.target;
    setDatos(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    // Al corregir un campo, sacamos su error
    if (errores[name]) setErrores(prev => ({ ...prev, [name]: undefined }));
  };

  // Sube la imagen a Imgbb y pone la URL en el formulario
  const manejarArchivo = async (evento) => {
    const archivo = evento.target.files[0];
    if (!archivo) return;

    setSubiendoImagen(true);
    try {
      const formData = new FormData();
      formData.append('image', archivo);
      const resp = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, { method: 'POST', body: formData });
      const json = await resp.json();
      if (!json.success) throw new Error('Imgbb rechazó la imagen');
      setDatos(prev => ({ ...prev, imagen: json.data.url }));
      setErrores(prev => ({ ...prev, imagen: undefined }));
    } catch (err) {
      console.error('Error al subir la imagen:', err);
      setErrores(prev => ({ ...prev, imagen: 'No se pudo subir la imagen. Probá de nuevo o pegá una URL.' }));
    } finally {
      setSubiendoImagen(false);
      evento.target.value = '';
    }
  };

  const empezarEdicion = (producto) => {
    setProductoAEditar(producto);
    setDatos(aFormulario(producto));
    setErrores({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelarEdicion = () => {
    setProductoAEditar(null);
    setDatos(formVacio);
    setErrores({});
  };

  // Create o Update según haya productoAEditar
  const manejarEnvio = async (evento) => {
    evento.preventDefault();

    const nuevosErrores = validar(datos);
    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      return;
    }

    const producto = aProducto(datos);
    setGuardando(true);
    try {
      if (productoAEditar) {
        await actualizarProducto(productoAEditar.id, producto);
        setProductos(prev => prev.map(p => (p.id === productoAEditar.id ? { ...p, ...producto } : p)));
        setAviso({ tipo: 'ok', texto: `"${producto.nombre}" se actualizó.` });
      } else {
        const nuevo = await crearProducto(producto);
        setProductos(prev => [...prev, nuevo].sort((a, b) => a.nombre.localeCompare(b.nombre)));
        setAviso({ tipo: 'ok', texto: `"${producto.nombre}" se agregó al catálogo.` });
      }
      cancelarEdicion();
    } catch (err) {
      console.error('Error al guardar:', err);
      setAviso({ tipo: 'error', texto: 'No se pudo guardar el producto. Intentá de nuevo.' });
    } finally {
      setGuardando(false);
    }
  };

  // Delete: se ejecuta recién al confirmar en el modal
  const confirmarEliminacion = async () => {
    const { id, nombre } = productoAEliminar;
    setEliminando(true);
    try {
      await eliminarProducto(id);
      setProductos(prev => prev.filter(p => p.id !== id));
      if (productoAEditar?.id === id) cancelarEdicion();
      setAviso({ tipo: 'ok', texto: `"${nombre}" se eliminó.` });
    } catch (err) {
      console.error('Error al eliminar:', err);
      setAviso({ tipo: 'error', texto: 'No se pudo eliminar el producto. Intentá de nuevo.' });
    } finally {
      setEliminando(false);
      setProductoAEliminar(null);
    }
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.titulo}>Gestión de productos</h1>

      {aviso && (
        <p className={aviso.tipo === 'ok' ? styles.avisoOk : styles.avisoError} role="status">
          {aviso.texto}
        </p>
      )}

      <FormularioProducto
        datos={datos}
        errores={errores}
        modoEdicion={!!productoAEditar}
        guardando={guardando}
        subiendoImagen={subiendoImagen}
        puedeSubirImagen={!!IMGBB_KEY}
        onCambio={manejarCambio}
        onArchivo={manejarArchivo}
        onEnviar={manejarEnvio}
        onCancelar={cancelarEdicion}
      />

      <section className={styles.lista}>
        <h2 className={styles.subtitulo}>Productos ({productos.length})</h2>

        {cargando ? (
          <Cargando texto="Cargando productos..." />
        ) : errorCarga ? (
          <MensajeError mensaje={errorCarga} onReintentar={cargarProductos} />
        ) : productos.length === 0 ? (
          <p className={styles.vacio}>Todavía no hay productos. Agregá el primero con el formulario.</p>
        ) : (
          <ul className={styles.items}>
            {productos.map(prod => (
              <li key={prod.id} className={`${styles.item} ${productoAEditar?.id === prod.id ? styles.editando : ''}`}>
                <img src={prod.imagen} alt="" className={styles.miniatura} loading="lazy" />
                <div className={styles.info}>
                  <Link to={`/producto/${prod.id}`} className={styles.nombre}>{prod.nombre}</Link>
                  <span className={styles.detalle}>
                    {prod.categoria} · ${prod.precio.toLocaleString('es-AR')} · Stock: {prod.stock}
                  </span>
                </div>
                <div className={styles.acciones}>
                  <button onClick={() => empezarEdicion(prod)} className={styles.editar} aria-label={`Editar ${prod.nombre}`}>
                    Editar
                  </button>
                  <button onClick={() => setProductoAEliminar(prod)} className={styles.eliminar} aria-label={`Eliminar ${prod.nombre}`}>
                    Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {productoAEliminar && (
        <ModalConfirmacion
          titulo="¿Eliminar producto?"
          mensaje={<>Vas a eliminar <strong>{productoAEliminar.nombre}</strong>. Esta acción no se puede deshacer.</>}
          procesando={eliminando}
          onConfirmar={confirmarEliminacion}
          onCancelar={() => setProductoAEliminar(null)}
        />
      )}
    </div>
  );
}

export default Gestion;
