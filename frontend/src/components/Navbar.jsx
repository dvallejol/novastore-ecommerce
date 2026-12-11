import { NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Package,
  ShieldCheck,
  LogOut,
  User,
  Cpu,
  Search,
  Heart,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { usuario, esAdmin, cerrarSesion } = useAuth();
  const {
    totalItems,
    favoritos,
    setDrawerAbierto,
    busquedaGlobal,
    setBusquedaGlobal,
  } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    cerrarSesion();
    navigate('/login');
  };

  const handleSearch = (e) => {
    setBusquedaGlobal(e.target.value);
    if (window.location.pathname !== '/') {
      navigate('/');
    }
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <NavLink to="/" className="brand">
          <div className="brand-icon">
            <Cpu size={22} color="#fff" />
          </div>
          Nova<span>Store</span>
        </NavLink>

        <div className="nav-search">
          <Search
            size={16}
            color="#94a3b8"
            style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            placeholder="Buscar laptops, monitores, periféricos..."
            value={busquedaGlobal}
            onChange={handleSearch}
          />
        </div>

        <nav className="nav-links">
          <NavLink to="/" className="nav-link">
            Catálogo
          </NavLink>

          {usuario && (
            <NavLink to="/mis-pedidos" className="nav-link">
              <Package size={16} />
              Mis Pedidos
            </NavLink>
          )}

          {esAdmin && (
            <NavLink to="/admin" className="nav-link" style={{ color: '#22d3ee' }}>
              <ShieldCheck size={16} />
              Admin
            </NavLink>
          )}

          <button
            type="button"
            onClick={() => navigate('/?favoritos=1')}
            className="icon-btn"
            title="Lista de deseos"
          >
            <Heart size={18} color={favoritos.length > 0 ? '#f43f5e' : '#f8fafc'} />
            {favoritos.length > 0 && <span className="badge-pill">{favoritos.length}</span>}
          </button>

          <button
            type="button"
            onClick={() => setDrawerAbierto(true)}
            className="icon-btn"
            title="Abrir carrito"
          >
            <ShoppingCart size={18} />
            {totalItems > 0 && <span className="badge-pill">{totalItems}</span>}
          </button>

          {usuario ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginLeft: '0.25rem' }}>
              <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                <strong style={{ color: '#fff' }}>{usuario.nombre.split(' ')[0]}</strong>
              </span>
              <button
                onClick={handleLogout}
                className="icon-btn"
                title="Cerrar sesión"
                style={{ width: 38, height: 38 }}
              >
                <LogOut size={16} color="#fb7185" />
              </button>
            </div>
          ) : (
            <NavLink to="/login" className="btn btn-primary" style={{ padding: '0.52rem 1rem' }}>
              <User size={16} />
              Ingresar
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}