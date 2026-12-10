import { NavLink, useNavigate } from 'react-router-dom';
import { ShoppingCart, Package, ShieldCheck, LogOut, User, Store } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { usuario, esAdmin, cerrarSesion } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    cerrarSesion();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <NavLink to="/" className="brand">
          <Store size={26} color="#818cf8" />
          Nova<span>Store</span>
        </NavLink>

        <nav className="nav-links">
          <NavLink to="/" className="nav-link">
            Catálogo
          </NavLink>

          <NavLink to="/carrito" className="nav-link">
            <ShoppingCart size={18} />
            Carrito
            {totalItems > 0 && <span className="badge-cart">{totalItems}</span>}
          </NavLink>

          {usuario && (
            <NavLink to="/mis-pedidos" className="nav-link">
              <Package size={18} />
              Mis Pedidos
            </NavLink>
          )}

          {esAdmin && (
            <NavLink to="/admin" className="nav-link" style={{ color: '#a5b4fc' }}>
              <ShieldCheck size={18} />
              Panel Admin
            </NavLink>
          )}

          {usuario ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                Hola, <strong style={{ color: '#fff' }}>{usuario.nombre.split(' ')[0]}</strong>
              </span>
              <button
                onClick={handleLogout}
                className="btn btn-outline"
                style={{ padding: '0.4rem 0.75rem', color: '#fff', borderColor: '#334155' }}
                title="Cerrar sesión"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <NavLink to="/login" className="btn btn-primary" style={{ padding: '0.45rem 0.95rem' }}>
              <User size={16} />
              Ingresar
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}