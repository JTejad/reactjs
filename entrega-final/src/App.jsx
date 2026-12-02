import { Routes, Route } from 'react-router-dom';
import Layout from './componentes/layout/Layout';
import Inicio from './pages/Inicio/Inicio';
import ItemListContainer from './componentes/ItemListContainer/ItemListContainer';
import ProductoDetalle from './pages/ProductoDetalle/ProductoDetalle';
import Cart from './pages/Cart/Cart';
import Login from './pages/Login/Login';
import Registro from './pages/Registro/Registro';
import Perfil from './pages/Perfil/Perfil';
import ProtectedRoute from './componentes/ProtectedRoute/ProtectedRoute';
import Gestion from './pages/Gestion/Gestion';

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/"                element={<Inicio />} />
        <Route path="/productos"       element={<ItemListContainer />} />
        <Route path="/producto/:id"    element={<ProductoDetalle />} />
        <Route path="/carrito"         element={<Cart />} />
        <Route path="/login"           element={<Login />} />
        <Route path="/registro"        element={<Registro />} />

        {/* Solo usuarios logueados */}
        <Route
          path="/perfil"
          element={<ProtectedRoute><Perfil /></ProtectedRoute>}
        />

        {/* Solo administradores */}
        <Route
          path="/gestion"
          element={<ProtectedRoute rolesPermitidos={['admin']}><Gestion /></ProtectedRoute>}
        />
      </Route>
    </Routes>
  );
}

export default App;
