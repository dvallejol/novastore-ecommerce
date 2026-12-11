import { Link } from 'react-router-dom';
import { X, Trash2, ShoppingBag, ArrowRight, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartDrawer() {
  const {
    items,
    drawerAbierto,
    setDrawerAbierto,
    actualizarCantidad,
    eliminarDelCarrito,
    subtotalBruto,
    iva,
    total,
    toasts,
  } = useCart();

  const formatoCOP = (valor) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);

  return (
    <>
      {/* Notificaciones Toast Flotantes */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className="toast-item">
            <Sparkles size={16} color="#22d3ee" />
            <span>{t.texto}</span>
          </div>
        ))}
      </div>

      {/* Drawer Lateral */}
      {drawerAbierto && (
        <div className="drawer-backdrop" onClick={() => setDrawerAbierto(false)}>
          <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: '1rem',
                borderBottom: '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShoppingBag size={20} color="#22d3ee" />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Tu Carrito</h3>
              </div>
              <button onClick={() => setDrawerAbierto(false)} className="icon-btn" style={{ width: 34, height: 34 }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 0', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {items.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
                  <p>Aún no has agregado equipos a tu carrito.</p>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      gap: '0.85rem',
                      background: 'rgba(17, 24, 44, 0.8)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '12px',
                      padding: '0.75rem',
                      alignItems: 'center',
                    }}
                  >
                    <img
                      src={item.imagen || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=200'}
                      alt={item.nombre}
                      style={{ width: 58, height: 58, objectFit: 'cover', borderRadius: 8 }}
                    />
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 700, fontSize: '0.88rem' }}>{item.nombre}</p>
                      <p style={{ color: '#22d3ee', fontWeight: 700, fontSize: '0.85rem' }}>
                        {formatoCOP(item.precio)}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.35rem' }}>
                        <button
                          onClick={() => actualizarCantidad(item.id, item.cantidad - 1)}
                          className="btn btn-outline"
                          style={{ padding: '0.15rem 0.55rem', fontSize: '0.8rem' }}
                        >
                          -
                        </button>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>{item.cantidad}</span>
                        <button
                          onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}
                          className="btn btn-outline"
                          style={{ padding: '0.15rem 0.55rem', fontSize: '0.8rem' }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => eliminarDelCarrito(item.id)}
                      className="btn btn-danger"
                      style={{ padding: '0.4rem' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  <span>Subtotal</span>
                  <span>{formatoCOP(subtotalBruto)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  <span>IVA estimado (19%)</span>
                  <span>{formatoCOP(iva)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 800, margin: '0.25rem 0' }}>
                  <span>Total</span>
                  <span style={{ color: '#22d3ee' }}>{formatoCOP(total)}</span>
                </div>
                <Link
                  to="/carrito"
                  onClick={() => setDrawerAbierto(false)}
                  className="btn btn-cyan"
                  style={{ width: '100%' }}
                >
                  Ir al Checkout Seguro
                  <ArrowRight size={17} />
                </Link>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}