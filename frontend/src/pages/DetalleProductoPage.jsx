import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, ShieldCheck, Truck, Heart, Zap } from 'lucide-react';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';

export default function DetalleProductoPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agregarAlCarrito, toggleFavorito, esFavorito } = useCart();

  const [producto, setProducto] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getProductoById(id)
      .then((data) => setProducto(data))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [id]);

  const formatoCOP = (valor) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(valor);

  const handleComprarAhora = () => {
    agregarAlCarrito(producto, cantidad, false);
    navigate('/carrito');
  };

  if (cargando) {
    return (
      <div className="container" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        Cargando ficha técnica...
      </div>
    );
  }

  if (error || !producto) {
    return (
      <div className="container" style={{ padding: '3rem' }}>
        <div className="alert alert-error">{error || 'Producto no encontrado'}</div>
        <Link to="/" className="btn btn-outline">
          Volver al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      <Link to="/" className="btn btn-outline" style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} />
        Volver al catálogo
      </Link>

      <div
        className="card"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          padding: '2rem',
          gap: '2.5rem',
          borderColor: 'var(--border-glow)',
        }}
      >
        <div style={{ position: 'relative' }}>
          <img
            src={
              producto.imagen ||
              'https://images.unsplash.com/photo-1518770660439-4636190af475?w=700'
            }
            alt={producto.nombre}
            style={{
              width: '100%',
              maxHeight: '420px',
              objectFit: 'cover',
              borderRadius: '14px',
              border: '1px solid var(--border-subtle)',
            }}
          />
          <button
            type="button"
            onClick={() => toggleFavorito(producto)}
            className={`wishlist-float ${esFavorito(producto.id) ? 'active' : ''}`}
          >
            <Heart size={18} fill={esFavorito(producto.id) ? '#f43f5e' : 'none'} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span className={`stock-badge ${producto.stock === 0 ? 'out' : ''}`}>
              {producto.stock > 0 ? `En Stock (${producto.stock} uds)` : 'Agotado'}
            </span>
            <span style={{ fontSize: '0.82rem', color: '#22d3ee', fontWeight: 700 }}>
              SKU-{producto.id.toString().padStart(4, '0')}
            </span>
          </div>

          <h1 style={{ fontSize: '2rem', fontWeight: 800, lineHeight: 1.2 }}>{producto.nombre}</h1>
          <div className="price" style={{ fontSize: '2.1rem' }}>
            {formatoCOP(producto.precio)}
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem' }}>{producto.descripcion}</p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.75rem',
              background: 'rgba(6, 9, 19, 0.55)',
              padding: '1rem',
              borderRadius: '12px',
              border: '1px solid var(--border-subtle)',
              fontSize: '0.84rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#34d399' }}>
              <ShieldCheck size={18} /> Garantía 12 meses
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#22d3ee' }}>
              <Truck size={18} /> Envío prioritario
            </div>
          </div>

          {producto.stock > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.25rem' }}>
              <label style={{ fontWeight: 700, fontSize: '0.92rem' }}>Cantidad:</label>
              <input
                type="number"
                min="1"
                max={producto.stock}
                value={cantidad}
                onChange={(e) =>
                  setCantidad(Math.max(1, Math.min(producto.stock, Number(e.target.value))))
                }
                className="input"
                style={{ width: '95px' }}
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.85rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => agregarAlCarrito(producto, cantidad, true)}
              disabled={producto.stock === 0}
              className="btn btn-outline"
              style={{ flex: 1 }}
            >
              <ShoppingCart size={18} />
              Añadir al carrito
            </button>
            <button
              onClick={handleComprarAhora}
              disabled={producto.stock === 0}
              className="btn btn-cyan"
              style={{ flex: 1 }}
            >
              <Zap size={18} />
              Comprar ahora
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}