import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { PackageCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function MisPedidosPage() {
  const { usuario } = useAuth();
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!usuario) return;
    api
      .getPedidosUsuario(usuario.id)
      .then((data) => setPedidos(data))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [usuario]);

  if (!usuario) return <Navigate to="/login" replace />;

  const formatoCOP = (valor) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
        <PackageCheck size={28} color="#4f46e5" />
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Historial de Mis Pedidos</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {cargando ? (
        <p style={{ color: '#64748b' }}>Consultando órdenes...</p>
      ) : pedidos.length === 0 ? (
        <div className="card" style={{ padding: '2.5rem', textAlign: 'center', gap: '1rem', alignItems: 'center' }}>
          <p style={{ color: '#64748b' }}>Aún no tienes órdenes registradas con tu cuenta.</p>
          <Link to="/" className="btn btn-primary">Ir a comprar</Link>
        </div>
      ) : (
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>N° Orden</th>
                <th>Fecha</th>
                <th>Subtotal</th>
                <th>IVA (19%)</th>
                <th>Total</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map((ped) => (
                <tr key={ped.id}>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{ped.numero_orden}</td>
                  <td>{new Date(ped.fecha_pedido).toLocaleDateString('es-CO')}</td>
                  <td>{formatoCOP(ped.subtotal)}</td>
                  <td>{formatoCOP(ped.iva)}</td>
                  <td style={{ fontWeight: 800 }}>{formatoCOP(ped.total)}</td>
                  <td>
                    <span className="stock-badge">{ped.estado || 'CONFIRMADO'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}