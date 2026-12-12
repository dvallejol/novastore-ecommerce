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
  ShieldCheck,
  X,
  Loader2,
  MessageCircle,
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
  const [datoPago, setDatoPago] = useState('3242699355');
  const [bancoPse, setBancoPse] = useState('Bancolombia');
  const [codigoCupon, setCodigoCupon] = useState('');
  const [errorCupon, setErrorCupon] = useState('');

  const [modalPasarelaAbierto, setModalPasarelaAbierto] = useState(false);
  const [procesandoBanco, setProcesandoBanco] = useState(false);
  const [error, setError] = useState('');
  const [comprobanteFinal, setComprobanteFinal] = useState(null);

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

  const handleAbrirPasarela = (e) => {
    e.preventDefault();
    if (!usuario) {
      notificar('Debes iniciar sesión para completar tu pedido');
      navigate('/login?redirect=/carrito');
      return;
    }
    setError('');
    setModalPasarelaAbierto(true);
  };

  const ejecutarTransaccionBackend = async (simularRechazo = false) => {
    setProcesandoBanco(true);
    setError('');

    try {
      const pagoRes = await api.procesarPago({
        monto: total,
        moneda: 'COP',
        metodoPago,
        cliente: {
          nombre: nombreCliente,
          email: emailCliente,
          datoPago: simularRechazo ? '3104560000' : datoPago,
          banco: bancoPse,
        },
        referenciaOrden: `REF-${Date.now()}`,
      });

      const factorDescuento = 1 - descuentoPorcentaje / 100;
      const payloadPedido = {
        usuario_id: usuario.id,
        nombre_cliente: nombreCliente,
        email_cliente: emailCliente,
        items: items.map((item) => ({
          producto_id: item.id,
          cantidad: item.cantidad,
          precio_unitario: Math.round(Number(item.precio) * factorDescuento),
        })),
      };

      const pedidoRes = await api.crearPedido(payloadPedido);

      setModalPasarelaAbierto(false);
      setComprobanteFinal({
        pedido: pedidoRes.pedido,
        transaccion: pagoRes.transaccion,
        telefonoWhatsapp: datoPago,
      });
      vaciarCarrito();
    } catch (err) {
      setModalPasarelaAbierto(false);
      setError(err.message);
    } finally {
      setProcesandoBanco(false);
    }
  };

  // Construye el enlace real de WhatsApp con el comprobante formateado
  const generarUrlWhatsApp = (pedido, transaccion, telefono) => {
    const limpio = String(telefono || '').replace(/\D/g, '');
    // Si es un celular colombiano de 10 dígitos, antepone 57; si no, abre WhatsApp sin número fijo
    const destino = limpio.length === 10 ? `57${limpio}` : '';

    const mensaje = [
      `✅ *COMPROBANTE DE PAGO - NOVASTORE*`,
      ``,
      `Hola *${nombreCliente}*, tu pago fue aprobado con éxito.`,
      `📦 *Orden:* ${pedido.numero_orden}`,
      `🧾 *Transacción:* ${transaccion.transaccion_id}`,
      `💳 *Método:* ${transaccion.metodo_pago} (${transaccion.entidad})`,
      `💰 *Total Pagado:* ${formatoCOP(pedido.total)}`,
      ``,
      `Gracias por comprar en NovaStore S.A.S.`,
    ].join('\n');

    return `https://wa.me/${destino}?text=${encodeURIComponent(mensaje)}`;
  };

  if (comprobanteFinal) {
    const { pedido, transaccion, telefonoWhatsapp } = comprobanteFinal;
    const urlWhatsApp = generarUrlWhatsApp(pedido, transaccion, telefonoWhatsapp);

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
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>¡Pago Aprobado y Orden Creada!</h2>
          <p style={{ color: 'var(--text-muted)' }}>
            Transacción autorizada por <strong>{transaccion.entidad}</strong>.
          </p>

          <div
            style={{
              background: 'rgba(6, 9, 19, 0.75)',
              border: '1px solid var(--border-glow)',
              padding: '1.35rem 1.5rem',
              borderRadius: '14px',
              width: '100%',
              margin: '0.5rem 0',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.45rem',
            }}
          >
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Número de Orden NovaStore
            </p>
            <p style={{ fontSize: '1.35rem', fontWeight: 800, color: '#22d3ee' }}>
              {pedido.numero_orden}
            </p>

            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginTop: '0.5rem' }}>
              Comprobante Pasarela ({transaccion.metodo_pago})
            </p>
            <p style={{ fontSize: '0.95rem', fontWeight: 700, color: '#34d399' }}>
              {transaccion.transaccion_id}
            </p>

            <p style={{ fontWeight: 800, fontSize: '1.1rem', marginTop: '0.5rem' }}>
              Total Pagado: {formatoCOP(pedido.total)}
            </p>
          </div>

          {/* Botón directo a WhatsApp real */}
          <a
            href={urlWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
            style={{
              background: '#25D366',
              color: '#062011',
              fontWeight: 800,
              width: '100%',
              maxWidth: '360px',
              justifyContent: 'center',
              padding: '0.85rem 1.25rem',
              borderRadius: '12px',
              textDecoration: 'none',
            }}
          >
            <MessageCircle size={20} />
            Enviar Comprobante por WhatsApp
          </a>

          <div style={{ display: 'flex', gap: '0.85rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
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
        Carrito & Pasarela de Pagos Segura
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

          {/* Columna Derecha: Bloqueo por Login o Resumen de Checkout */}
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
                Para proteger tu transacción con <strong>JWT</strong> y registrar tu compra en{' '}
                <strong>Mis Pedidos</strong>, debes autenticarte antes de pagar.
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
              onSubmit={handleAbrirPasarela}
              className="card"
              style={{ padding: '1.75rem', gap: '1.1rem', borderColor: 'var(--border-glow)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Resumen y Medio de Pago</h3>
                <span className="stock-badge" style={{ fontSize: '0.72rem' }}>
                  <ShieldCheck size={13} /> TLS 1.3
                </span>
              </div>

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
                  Correo de facturación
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
                  Selecciona medio de pago
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.5rem' }}>
                  {METODOS_PAGO.map((m) => {
                    const Icono = m.icon;
                    const activo = metodoPago === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setMetodoPago(m.id);
                          setDatoPago(m.id === 'tarjeta' ? '4532015112830366' : '3242699355');
                        }}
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

              <button type="submit" className="btn btn-cyan" style={{ marginTop: '0.35rem' }}>
                <Lock size={16} />
                Ir a Pasarela de Pagos
              </button>
            </form>
          )}
        </div>
      )}

      {/* MODAL SIMPLE DE PASARELA DE PAGOS */}
      {modalPasarelaAbierto && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(3, 7, 18, 0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '1rem',
          }}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: '450px',
              padding: '2rem',
              borderColor: '#22d3ee',
              boxShadow: '0 0 40px rgba(6, 182, 212, 0.25)',
              gap: '1.15rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={22} color="#22d3ee" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>NovaPay Gateway Sandbox</h3>
              </div>
              {!procesandoBanco && (
                <button
                  type="button"
                  onClick={() => setModalPasarelaAbierto(false)}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                >
                  <X size={20} />
                </button>
              )}
            </div>

            <div
              style={{
                background: 'rgba(6, 9, 19, 0.75)',
                padding: '1rem',
                borderRadius: '12px',
                border: '1px solid var(--border-subtle)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Comercio: NovaStore S.A.S</span>
                <p style={{ fontWeight: 700, fontSize: '0.92rem' }}>{emailCliente}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Monto a debitar</span>
                <p style={{ fontWeight: 800, fontSize: '1.2rem', color: '#22d3ee' }}>{formatoCOP(total)}</p>
              </div>
            </div>

            {metodoPago === 'nequi' && (
              <div>
                <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                  Número de celular Nequi / WhatsApp
                </label>
                <input
                  type="text"
                  maxLength={10}
                  className="input"
                  value={datoPago}
                  onChange={(e) => setDatoPago(e.target.value)}
                />
                <p style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: '0.35rem' }}>
                  Al aprobar el pago podrás enviar el comprobante directo a este WhatsApp.
                </p>
              </div>
            )}

            {metodoPago === 'pse' && (
              <div>
                <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                  Selecciona tu Banco (ACH PSE)
                </label>
                <select
                  className="select"
                  value={bancoPse}
                  onChange={(e) => setBancoPse(e.target.value)}
                >
                  <option value="Bancolombia">Bancolombia</option>
                  <option value="Davivienda">Davivienda</option>
                  <option value="Banco de Bogotá">Banco de Bogotá</option>
                  <option value="Nequi PSE">Nequi</option>
                  <option value="Nu Colombia">Nu Colombia</option>
                </select>
              </div>
            )}

            {metodoPago === 'tarjeta' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    Número de Tarjeta Crédito / Débito
                  </label>
                  <input
                    type="text"
                    maxLength={16}
                    className="input"
                    value={datoPago}
                    onChange={(e) => setDatoPago(e.target.value)}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                      Vencimiento
                    </label>
                    <input type="text" defaultValue="09/29" className="input" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                      CVV
                    </label>
                    <input type="text" maxLength={3} defaultValue="842" className="input" />
                  </div>
                </div>
              </div>
            )}

            {procesandoBanco ? (
              <div style={{ textAlign: 'center', padding: '1rem 0', color: '#22d3ee' }}>
                <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 0.5rem' }} />
                <p style={{ fontWeight: 700 }}>Procesando transacción...</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => ejecutarTransaccionBackend(false)}
                  className="btn btn-cyan"
                  style={{ width: '100%' }}
                >
                  <Lock size={16} /> Autorizar y Pagar {formatoCOP(total)}
                </button>
                <button
                  type="button"
                  onClick={() => ejecutarTransaccionBackend(true)}
                  className="btn btn-danger"
                  style={{ width: '100%', fontSize: '0.82rem' }}
                >
                  Simular Rechazo Bancario (Pruebas QA)
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}