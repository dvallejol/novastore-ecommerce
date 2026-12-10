import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import CatalogoPage from './pages/CatalogoPage';
import DetalleProductoPage from './pages/DetalleProductoPage';
import CarritoPage from './pages/CarritoPage';
import LoginPage from './pages/LoginPage';
import MisPedidosPage from './pages/MisPedidosPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <main style={{ flex: 1 }}>
              <Routes>
                <Route path="/" element={<CatalogoPage />} />
                <Route path="/producto/:id" element={<DetalleProductoPage />} />
                <Route path="/carrito" element={<CarritoPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/mis-pedidos" element={<MisPedidosPage />} />
                <Route path="/admin" element={<AdminPage />} />
              </Routes>
            </main>
            <footer className="footer">
              NovaStore E-Commerce © 2026 — Arquitectura Hexagonal & SOLID · Diego Vallejo & Johanna Camacho
            </footer>
          </div>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}