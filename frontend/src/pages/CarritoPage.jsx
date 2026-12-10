import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function CarritoPage() {
  const { items, subtotal, iva, total, actualizarCantidad, eliminarDelCarrito, vaciarCarrito } = useCart();
  const { usuario } = useAuth();

  const [nombreCliente, setNombreCliente] = useState(usuario?.nombre || '');
  const [emailCliente, setEmailCliente] = useState(usuario?.email || '');
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [ordenConfirmada, setOrdenConfirmada] = useState(null);

  const formatoCOP = (valor) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);

  const handleConfirmarCompra = async (e) => {
    e.preventDefault();
    setError('');
    setProcesando(true);

    try {
      const payload = {
        usuario_id: usuario?.id || null,
        nombre_cliente: nombreCliente,
        email_cliente: emailCliente,
        items: items.map((item) => ({
          producto_id: item.id,
          cantidad: item.cantidad,
          precio_unitario: Number(item.precio),
        })),
      };

      const respuesta = await api.crearPedido(payload);
      setOrdenConfirmada(respuesta.pedido);
      vaciarCarrito();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  if (ordenConfirmada) {
    return (
      <div className="container" style={{ padding: '3rem 1.25rem', maxWidth: '640px' }}>
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center', gap: '1rem', alignItems: 'center' }}>
          <CheckCircle2 size={56} color="#10b981" />
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>¡Compra confirmada exitosamente!</h2>
          <p style={{ color: '#475569' }}>
            Tu orden ha sido registrada en nuestra base de datos y el inventario se ha actualizado.
          </p>
          <div
            style={{
              background: '#f1f5f9',
              padding: '1rem 1.5rem',
              borderRadius: '10px',
              width: '100%',
              margin: '0.5rem 0',
            }}
          >
            <p style={{ fontSize: '0.9rem', color: '#64748b' }}>Número de Orden</p>
            <p style={{ fontSize: '1.3rem', fontWeight: 800, color: '#4f46e5' }}>{ordenConfirmada.numero_orden}</p>
            <p style={{ marginTop: '0.5rem', fontWeight: 600 }}>
              Total pagado: {formatoCOP(ordenConfirmada.total)} (IVA incluido)
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <Link to="/" className="btn btn-primary">Seguir comprando</Link>
            {usuario && <Link to="/mis-pedidos" className="btn btn-outline">Ver mis pedidos</Link>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1.5rem' }}>Carrito de Compras</h1>

      {error && <div className="alert alert-error">{error}</div>}

      {items.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', alignItems: 'center', gap: '1rem' }}>
          <ShoppingBag size={48} color="#94a3b8" />
          <h3>Tu carrito está vacío</h3>
          <p style={{ color: '#64748b' }}>Agrega productos desde nuestro catálogo para iniciar tu compra.</p>
          <Link to="/" className="btn btn-primary">Explorar catálogo</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Precio</th>
                  <th>Cant.</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600 }}>{item.nombre}</td>
                    <td>{formatoCOP(item.precio)}</td>
                    <td>
                      <input
                        type="number"
                        min="1"
                        max={item.stock}
                        value={item.cantidad}
                        onChange={(e) => actualizarCantidad(item.id, Number(e.target.value))}
                        className="input"
                        style={{ width: '72px', padding: '0.35rem 0.5rem' }}
                      />
                    </td>
                    <td style={{ fontWeight: 700 }}>{formatoCOP(item.precio * item.cantidad)}</td>
                    <td>
                      <button
                        onClick={() => eliminarDelCarrito(item.id)}
                        className="btn btn-danger"
                        style={{ padding: '0.4rem' }}
                        title="Eliminar"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form onSubmit={handleConfirmarCompra} className="card" style={{ padding: '1.5rem', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Resumen y Checkout</h3>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Nombre completo</label>
              <input
                type="text"
                required
                className="input"
                placeholder="Ej. Laura Gómez"
                value={nombreCliente}
                onChange={(e) => setNombreCliente(e.target.value)}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Correo electrónico</label>
              <input
                type="email"
                required
                className="input"
                placeholder="cliente@correo.com"
                value={emailCliente}
                onChange={(e) => setEmailCliente(e.target.value)}
              />
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '0.5rem 0' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
              <span>Subtotal:</span>
              <span>{formatoCOP(subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569' }}>
              <span>IVA (19%):</span>
              <span>{formatoCOP(iva)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 800 }}>
              <span>Total a pagar:</span>
              <span style={{ color: 'var(--primary)' }}>{formatoCOP(total)}</span>
            </div>

            <button type="submit" disabled={procesando} className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
              {procesando ? 'Procesando orden...' : 'Confirmar y Pagar Pedido'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}