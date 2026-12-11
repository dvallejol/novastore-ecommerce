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
      .then((data) => {
        const lista = Array.isArray(data) ? data : data.pedidos || data.data || [];
        setPedidos(lista);
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [usuario]);

  if (!usuario) return <Navigate to="/login" replace />;

  const formatoCOP = (valor) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(valor);

  return (
    <div className="container" style={{ paddingTop: '2.25rem', paddingBottom: '3.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '1.5rem' }}>
        <PackageCheck size={28} color="#22d3ee" />
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Historial de Mis Pedidos</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {cargando ? (
        <p style={{ color: 'var(--text-muted)' }}>Consultando órdenes en el servidor...</p>
      ) : pedidos.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', gap: '1rem', alignItems: 'center' }}>
          <p style={{ color: 'var(--text-muted)' }}>Aún no has realizado compras con esta cuenta.</p>
          <Link to="/" className="btn btn-primary">
            Explorar Catálogo
          </Link>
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
                <th>Total Pagado</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map((ped) => {
                const fechaRaw = ped.fecha || ped.fecha_pedido;
                return (
                  <tr key={ped.id}>
                    <td style={{ fontWeight: 800, color: '#22d3ee' }}>{ped.numero_orden}</td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {fechaRaw ? new Date(fechaRaw).toLocaleDateString('es-CO') : 'Hoy'}
                    </td>
                    <td>{formatoCOP(ped.subtotal)}</td>
                    <td>{formatoCOP(ped.iva)}</td>
                    <td style={{ fontWeight: 800 }}>{formatoCOP(ped.total)}</td>
                    <td>
                      <span className="stock-badge">{ped.estado || 'PAGADO'}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}