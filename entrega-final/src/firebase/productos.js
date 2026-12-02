import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  orderBy,
  query,
} from 'firebase/firestore';
import { db } from './config';

// Todas las operaciones sobre la colección "productos" en un solo lugar:
// los componentes no necesitan saber cómo se habla con Firestore.
const productosRef = collection(db, 'productos');

// Firestore guarda el id aparte de los datos: lo sumamos al objeto
const conId = (snap) => ({ ...snap.data(), id: snap.id });

// Read (todos), ordenados por nombre
export const obtenerProductos = async () => {
  const resp = await getDocs(query(productosRef, orderBy('nombre')));
  return resp.docs.map(conId);
};

// Read (uno). Devuelve null si no existe
export const obtenerProducto = async (id) => {
  const snap = await getDoc(doc(db, 'productos', id));
  return snap.exists() ? conId(snap) : null;
};

// Create. Devuelve el producto con el id que generó Firestore
export const crearProducto = async (producto) => {
  const ref = await addDoc(productosRef, producto);
  return { ...producto, id: ref.id };
};

// Update
export const actualizarProducto = (id, producto) =>
  updateDoc(doc(db, 'productos', id), producto);

// Delete
export const eliminarProducto = (id) =>
  deleteDoc(doc(db, 'productos', id));
