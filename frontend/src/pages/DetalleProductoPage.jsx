import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, CheckCircle } from 'lucide-react';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';

export default function DetalleProductoPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agregarAlCarrito } = useCart();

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
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);

  const handleComprarAhora = () => {
    agregarAlCarrito(producto, cantidad);
    navigate('/carrito');
  };

  if (cargando) return <div className="container" style={{ padding: '3rem' }}>Cargando producto...</div>;
  if (error || !producto)
    return (
      <div className="container" style={{ padding: '3rem' }}>
        <div className="alert alert-error">{error || 'Producto no encontrado'}</div>
        <Link to="/" className="btn btn-outline">Volver al catálogo</Link>
      </div>
    );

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
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          padding: '1.5rem',
          gap: '2rem',
        }}
      >
        <img
          src={producto.imagen || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600'}
          alt={producto.nombre}
          style={{ width: '100%', maxHeight: '380px', objectFit: 'cover', borderRadius: '10px' }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', justifyContent: 'center' }}>
          <span className={`stock-badge ${producto.stock === 0 ? 'out' : ''}`} style={{ width: 'fit-content' }}>
            {producto.stock > 0 ? `Disponible (${producto.stock} unidades)` : 'Sin stock disponible'}
          </span>

          <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{producto.nombre}</h1>
          <div className="price" style={{ fontSize: '1.85rem' }}>{formatoCOP(producto.precio)}</div>
          <p style={{ color: '#475569', fontSize: '1rem' }}>{producto.descripcion}</p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#166534', fontSize: '0.9rem' }}>
            <CheckCircle size={18} />
            Garantía directa NovaStore y envío asegurado a todo el país.
          </div>

          {producto.stock > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
              <label style={{ fontWeight: 600 }}>Cantidad:</label>
              <input
                type="number"
                min="1"
                max={producto.stock}
                value={cantidad}
                onChange={(e) => setCantidad(Math.max(1, Math.min(producto.stock, Number(e.target.value))))}
                className="input"
                style={{ width: '90px' }}
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => agregarAlCarrito(producto, cantidad)}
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
              className="btn btn-primary"
              style={{ flex: 1 }}
            >
              Comprar ahora
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}