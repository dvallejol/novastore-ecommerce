import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2,
  ShoppingBag,
  CheckCircle2,
  Tag,
  CreditCard,
  Smartphone,
  Landmark,
  Lock,
  LogIn,
  ShieldAlert,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const METODOS_PAGO = [
  { id: 'nequi', nombre: 'Nequi / DaviPlata', icon: Smartphone },
  { id: 'pse', nombre: 'Transferencia PSE', icon: Landmark },
  { id: 'tarjeta', nombre: 'Tarjeta Crédito / Débito', icon: CreditCard },
];

export default function CarritoPage() {
  const {
    items,
    subtotalBruto,
    descuentoPorcentaje,
    montoDescuento,
    aplicarCupon,
    subtotal,
    iva,
    total,
    actualizarCantidad,
    eliminarDelCarrito,
    vaciarCarrito,
    notificar,
  } = useCart();
  const { usuario } = useAuth();
  const navigate = useNavigate();

  const [nombreCliente, setNombreCliente] = useState(usuario?.nombre || '');
  const [emailCliente, setEmailCliente] = useState(usuario?.email || '');
  const [metodoPago, setMetodoPago] = useState('nequi');
  const [codigoCupon, setCodigoCupon] = useState('');
  const [errorCupon, setErrorCupon] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [ordenConfirmada, setOrdenConfirmada] = useState(null);

  useEffect(() => {
    if (usuario) {
      setNombreCliente(usuario.nombre || '');
      setEmailCliente(usuario.email || '');
    }
  }, [usuario]);

  const formatoCOP = (valor) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(valor);

  const handleAplicarCupon = () => {
    setErrorCupon('');
    if (!aplicarCupon(codigoCupon)) {
      setErrorCupon('Código inválido. Prueba con NOVA10 para 10% OFF.');
    }
  };

  const handleConfirmarCompra = async (e) => {
    e.preventDefault();

    if (!usuario) {
      notificar('Debes iniciar sesión para completar tu pedido');
      navigate('/login?redirect=/carrito');
      return;
    }

    setError('');
    setProcesando(true);

    try {
      const factorDescuento = 1 - descuentoPorcentaje / 100;
      const payload = {
        usuario_id: usuario.id,
        nombre_cliente: nombreCliente,
        email_cliente: emailCliente,
        items: items.map((item) => ({
          producto_id: item.id,
          cantidad: item.cantidad,
          precio_unitario: Math.round(Number(item.precio) * factorDescuento),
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
      <div className="container" style={{ padding: '3.5rem 1.5rem', maxWidth: '640px' }}>
        <div
          className="card"
          style={{
            padding: '2.75rem 2rem',
            textAlign: 'center',
            gap: '1.1rem',
            alignItems: 'center',
            borderColor: 'rgba(16, 185, 129, 0.45)',
          }}
        >
          <CheckCircle2 size={62} color="#10b981" />
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>¡Orden Procesada con Éxito!</h2>
          <p style={{ color: 'var(--text-muted)' }}>
            Tu transacción fue validada, asociada a tu cuenta y el inventario se descontó en MySQL.
          </p>

          <div
            style={{
              background: 'rgba(6, 9, 19, 0.75)',
              border: '1px solid var(--border-glow)',
              padding: '1.25rem 1.5rem',
              borderRadius: '14px',
              width: '100%',
              margin: '0.5rem 0',
            }}
          >
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Código de Seguimiento
            </p>
            <p style={{ fontSize: '1.45rem', fontWeight: 800, color: '#22d3ee', margin: '0.2rem 0' }}>
              {ordenConfirmada.numero_orden}
            </p>
            <p style={{ fontWeight: 700, fontSize: '1.05rem' }}>
              Total Pagado: {formatoCOP(ordenConfirmada.total)}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.85rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <Link to="/mis-pedidos" className="btn btn-cyan">
              Ver en Mis Pedidos
            </Link>
            <Link to="/" className="btn btn-outline">
              Seguir explorando
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: '2.25rem', paddingBottom: '3.5rem' }}>
      <h1 style={{ fontSize: '1.85rem', fontWeight: 800, marginBottom: '1.5rem' }}>
        Carrito & Checkout Seguro
      </h1>

      {error && <div className="alert alert-error">{error}</div>}

      {items.length === 0 ? (
        <div
          className="card"
          style={{ padding: '3.5rem', textAlign: 'center', alignItems: 'center', gap: '1rem' }}
        >
          <ShoppingBag size={52} color="#6366f1" />
          <h3>Tu carrito está vacío</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            Añade equipos desde nuestro catálogo tecnológico para continuar.
          </p>
          <Link to="/" className="btn btn-primary">
            Explorar Catálogo
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))',
            gap: '2rem',
            alignItems: 'start',
          }}
        >
          {/* Lista de Productos */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Equipo</th>
                    <th>Unitario</th>
                    <th>Cant.</th>
                    <th>Total</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 700 }}>{item.nombre}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{formatoCOP(item.precio)}</td>
                      <td>
                        <input
                          type="number"
                          min="1"
                          max={item.stock}
                          value={item.cantidad}
                          onChange={(e) => actualizarCantidad(item.id, Number(e.target.value))}
                          className="input"
                          style={{ width: '72px', padding: '0.4rem 0.5rem' }}
                        />
                      </td>
                      <td style={{ fontWeight: 800, color: '#22d3ee' }}>
                        {formatoCOP(item.precio * item.cantidad)}
                      </td>
                      <td>
                        <button
                          onClick={() => eliminarDelCarrito(item.id)}
                          className="btn btn-danger"
                          style={{ padding: '0.45rem' }}
                          title="Quitar"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cupón de Descuento */}
            <div className="card" style={{ padding: '1.25rem', gap: '0.75rem' }}>
              <label style={{ fontSize: '0.88rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Tag size={16} color="#22d3ee" /> ¿Tienes un código promocional?
              </label>
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <input
                  type="text"
                  className="input"
                  placeholder="Ingresa NOVA10"
                  value={codigoCupon}
                  onChange={(e) => setCodigoCupon(e.target.value)}
                />
                <button type="button" onClick={handleAplicarCupon} className="btn btn-outline">
                  Aplicar
                </button>
              </div>
              {errorCupon && <span style={{ fontSize: '0.82rem', color: '#fb7185' }}>{errorCupon}</span>}
              {descuentoPorcentaje > 0 && (
                <span style={{ fontSize: '0.82rem', color: '#34d399', fontWeight: 600 }}>
                  ✓ Descuento del {descuentoPorcentaje}% activado
                </span>
              )}
            </div>
          </div>

          {/* Columna Derecha: Bloqueo por Login o Formulario de Pago */}
          {!usuario ? (
            <div
              className="card"
              style={{
                padding: '2rem',
                gap: '1.15rem',
                borderColor: 'rgba(245, 158, 11, 0.45)',
                textAlign: 'center',
                alignItems: 'center',
              }}
            >
              <ShieldAlert size={46} color="#fbbf24" />
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Inicia sesión para finalizar</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Para garantizar la trazabilidad de tu compra, facturación electrónica y seguimiento
                en <strong>Mis Pedidos</strong>, debes autenticarte antes de confirmar la orden.
              </p>

              <div
                style={{
                  width: '100%',
                  background: 'rgba(6, 9, 19, 0.6)',
                  padding: '1rem',
                  borderRadius: '12px',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: 800,
                }}
              >
                <span>Total estimado (IVA inc.):</span>
                <span style={{ color: '#22d3ee' }}>{formatoCOP(total)}</span>
              </div>

              <Link
                to="/login?redirect=/carrito"
                className="btn btn-cyan"
                style={{ width: '100%', marginTop: '0.25rem' }}
              >
                <LogIn size={18} />
                Iniciar Sesión o Crear Cuenta
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleConfirmarCompra}
              className="card"
              style={{ padding: '1.75rem', gap: '1.1rem', borderColor: 'var(--border-glow)' }}
            >
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Datos de Facturación y Pago</h3>

              <div>
                <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                  Nombre del titular
                </label>
                <input
                  type="text"
                  required
                  className="input"
                  value={nombreCliente}
                  onChange={(e) => setNombreCliente(e.target.value)}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                  Correo asociado a tu cuenta
                </label>
                <input
                  type="email"
                  required
                  readOnly
                  className="input"
                  style={{ opacity: 0.75, cursor: 'not-allowed' }}
                  value={emailCliente}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem' }}>
                  Método de pago preferido
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.5rem' }}>
                  {METODOS_PAGO.map((m) => {
                    const Icono = m.icon;
                    const activo = metodoPago === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMetodoPago(m.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.65rem',
                          padding: '0.7rem 0.9rem',
                          borderRadius: '10px',
                          background: activo ? 'rgba(99, 102, 241, 0.18)' : 'rgba(6, 9, 19, 0.6)',
                          border: `1px solid ${activo ? '#818cf8' : 'var(--border-subtle)'}`,
                          color: '#fff',
                          fontWeight: 600,
                          fontSize: '0.88rem',
                          cursor: 'pointer',
                        }}
                      >
                        <Icono size={18} color={activo ? '#22d3ee' : '#94a3b8'} />
                        {m.nombre}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.5rem',
                  fontSize: '0.92rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                  <span>Subtotal productos</span>
                  <span>{formatoCOP(subtotalBruto)}</span>
                </div>
                {montoDescuento > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#34d399' }}>
                    <span>Descuento ({descuentoPorcentaje}%)</span>
                    <span>- {formatoCOP(montoDescuento)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                  <span>IVA (19%)</span>
                  <span>{formatoCOP(iva)}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '1.3rem',
                    fontWeight: 800,
                    marginTop: '0.35rem',
                  }}
                >
                  <span>Total a pagar</span>
                  <span style={{ color: '#22d3ee' }}>{formatoCOP(total)}</span>
                </div>
              </div>

              <button type="submit" disabled={procesando} className="btn btn-cyan" style={{ marginTop: '0.35rem' }}>
                <Lock size={16} />
                {procesando ? 'Validando transacción...' : 'Confirmar Orden Ahora'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}