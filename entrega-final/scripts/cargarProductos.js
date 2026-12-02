// Sube los productos de ejemplo a la colección "productos" de Firestore.
// Se corre una sola vez desde la carpeta entrega-final:
//   node --env-file=.env scripts/cargarProductos.js
// Usa el id del JSON como id del documento ("1", "2"...), así que correrlo
// de nuevo sobrescribe esos productos en vez de duplicarlos.
import { readFile } from 'node:fs/promises';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

const app = initializeApp({
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
});
const db = getFirestore(app);

const archivo = new URL('./productos-iniciales.json', import.meta.url);
const productos = JSON.parse(await readFile(archivo, 'utf-8'));

for (const { id, ...datos } of productos) {
  await setDoc(doc(db, 'productos', String(id)), datos);
  console.log(`✔ ${id} - ${datos.nombre}`);
}

console.log(`\nListo: ${productos.length} productos cargados.`);
process.exit(0);
