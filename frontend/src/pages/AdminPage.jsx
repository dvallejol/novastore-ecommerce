import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  ShieldCheck,
  DollarSign,
  Package,
  ShoppingBag,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';

const FORM_INICIAL = {
  nombre: '',
  categoria_id: 1,
  precio: '',
  descripcion: '',
  imagen: '',
  stock: '',
};

export default function AdminPage() {
  const { esAdmin } = useAuth();
  const { notificar } = useCart();

  const [productos, setProductos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState('');

  const cargarDatos = async () => {
    try {
      const [prodsData, pedsData] = await Promise.all([
        api.getProductos(),
        api.getTodosPedidos().catch(() => []),
      ]);
      setProductos(prodsData);
      setPedidos(pedsData);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (esAdmin) cargarDatos();
  }, [esAdmin]);

  if (!esAdmin) return <Navigate to="/login" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      ...form,
      categoria_id: Number(form.categoria_id),
      precio: Number(form.precio),
      stock: Number(form.stock),
    };

    try {
      if (editandoId) {
        await api.actualizarProducto(editandoId, payload);
        notificar(`Producto #${editandoId} actualizado`);
      } else {
        await api.crearProducto(payload);
        notificar('Nuevo equipo registrado en inventario');
      }
      setForm(FORM_INICIAL);
      setEditandoId(null);
      cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditar = (prod) => {
    setEditandoId(prod.id);
    setForm({
      nombre: prod.nombre,
      categoria_id: prod.categoria_id || 1,
      precio: prod.precio,
      descripcion: prod.descripcion || '',
      imagen: prod.imagen || '',
      stock: prod.stock,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEliminar = async (id, nombre) => {
    if (!window.confirm(`¿Eliminar "${nombre}" del catálogo?`)) return;
    try {
      await api.eliminarProducto(id);
      notificar(`Producto "${nombre}" eliminado`);
      cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCambioEstado = async (pedidoId, nuevoEstado) => {
    try {
      await api.cambiarEstadoPedido(pedidoId, nuevoEstado);
      notificar(`Orden #${pedidoId} actualizada a ${nuevoEstado}`);
      cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  const formatoCOP = (valor) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(valor);

  // KPIs en tiempo real
  const ingresosTotales = pedidos.reduce((acc, p) => acc + Number(p.total || 0), 0);
  const bajoStock = productos.filter((p) => Number(p.stock) <= 5).length;

  return (
    <div className="container" style={{ paddingTop: '2.25rem', paddingBottom: '3.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '1.75rem' }}>
        <ShieldCheck size={30} color="#22d3ee" />
        <h1 style={{ fontSize: '1.85rem', fontWeight: 800 }}>Centro de Control NovaStore</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Tarjetas de KPIs Analíticos */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2.25rem',
        }}
      >
        <div className="card" style={{ padding: '1.35rem', borderColor: 'rgba(6, 182, 212, 0.35)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            <span>Ingresos Totales</span>
            <DollarSign size={18} color="#22d3ee" />
          </div>
          <strong style={{ fontSize: '1.5rem', color: '#22d3ee', marginTop: '0.4rem' }}>
            {formatoCOP(ingresosTotales)}
          </strong>
        </div>

        <div className="card" style={{ padding: '1.35rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            <span>Órdenes Registradas</span>
            <ShoppingBag size={18} color="#818cf8" />
          </div>
          <strong style={{ fontSize: '1.5rem', marginTop: '0.4rem' }}>{pedidos.length}</strong>
        </div>

        <div className="card" style={{ padding: '1.35rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            <span>Productos Activos</span>
            <Package size={18} color="#34d399" />
          </div>
          <strong style={{ fontSize: '1.5rem', marginTop: '0.4rem' }}>{productos.length}</strong>
        </div>

        <div className="card" style={{ padding: '1.35rem', borderColor: bajoStock > 0 ? 'rgba(245, 158, 11, 0.4)' : undefined }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            <span>Alertas Bajo Stock (≤5)</span>
            <AlertTriangle size={18} color="#fbbf24" />
          </div>
          <strong style={{ fontSize: '1.5rem', color: bajoStock > 0 ? '#fbbf24' : '#fff', marginTop: '0.4rem' }}>
            {bajoStock}
          </strong>
        </div>
      </div>

      {/* Formulario CRUD de Producto */}
      <form
        onSubmit={handleSubmit}
        className="card"
        style={{ padding: '1.75rem', marginBottom: '2.5rem', gap: '1.1rem', borderColor: 'var(--border-glow)' }}
      >
        <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
          {editandoId ? `Editando Equipo #${editandoId}` : 'Registrar Nuevo Equipo en Catálogo'}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Nombre del equipo
            </label>
            <input
              type="text"
              required
              className="input"
              placeholder="Ej. Teclado Mecánico Keychron K2"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Categoría
            </label>
            <select
              className="select"
              value={form.categoria_id}
              onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}
            >
              <option value={1}>1 - Laptops & Workstations</option>
              <option value={2}>2 - Periféricos & Audio</option>
              <option value={3}>3 - Monitores Pro</option>
              <option value={4}>4 - Redes & Accesorios</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Precio (COP)
            </label>
            <input
              type="number"
              required
              min="1"
              className="input"
              placeholder="450000"
              value={form.precio}
              onChange={(e) => setForm({ ...form, precio: e.target.value })}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Stock disponible
            </label>
            <input
              type="number"
              required
              min="0"
              className="input"
              placeholder="15"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            URL de Fotografía
          </label>
          <input
            type="url"
            className="input"
            placeholder="https://images.unsplash.com/..."
            value={form.imagen}
            onChange={(e) => setForm({ ...form, imagen: e.target.value })}
          />
        </div>

        <div>
          <label style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            Especificaciones técnicas
          </label>
          <textarea
            rows="2"
            className="textarea"
            placeholder="Describe procesador, conectividad, materiales o garantía..."
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button type="submit" className="btn btn-cyan">
            <Plus size={18} />
            {editandoId ? 'Guardar Cambios' : 'Publicar en Catálogo'}
          </button>
          {editandoId && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setEditandoId(null);
                setForm(FORM_INICIAL);
              }}
            >
              Cancelar edición
            </button>
          )}
        </div>
      </form>

      {/* Tabla de Inventario */}
      <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1rem' }}>Inventario en Vivo</h2>
      <div className="table-responsive" style={{ marginBottom: '2.75rem' }}>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Equipo</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id}>
                <td style={{ color: 'var(--text-muted)' }}>#{p.id}</td>
                <td style={{ fontWeight: 700 }}>{p.nombre}</td>
                <td style={{ color: '#22d3ee', fontWeight: 700 }}>{formatoCOP(p.precio)}</td>
                <td>
                  <span className={`stock-badge ${p.stock === 0 ? 'out' : p.stock <= 5 ? 'low' : ''}`}>
                    {p.stock} uds
                  </span>
                </td>
                <td style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={() => handleEditar(p)}
                    className="btn btn-outline"
                    style={{ padding: '0.45rem 0.7rem' }}
                    title="Editar"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => handleEliminar(p.id, p.nombre)}
                    className="btn btn-danger"
                    style={{ padding: '0.45rem 0.7rem' }}
                    title="Eliminar"
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Gestión de Pedidos */}
      {pedidos.length > 0 && (
        <>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1rem' }}>
            Órdenes de Clientes
          </h2>
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Orden</th>
                  <th>Cliente</th>
                  <th>Total</th>
                  <th>Estado de Envío</th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map((ped) => (
                  <tr key={ped.id}>
                    <td style={{ fontWeight: 800, color: '#22d3ee' }}>{ped.numero_orden}</td>
                    <td>
                      {ped.nombre_cliente}{' '}
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                        ({ped.email_cliente})
                      </span>
                    </td>
                    <td style={{ fontWeight: 800 }}>{formatoCOP(ped.total)}</td>
                    <td>
                      <select
                        className="select"
                        style={{ width: '170px', padding: '0.4rem 0.6rem' }}
                        value={ped.estado || 'CONFIRMADO'}
                        onChange={(e) => handleCambioEstado(ped.id, e.target.value)}
                      >
                        <option value="CONFIRMADO">CONFIRMADO</option>
                        <option value="EN_CAMINO">EN_CAMINO</option>
                        <option value="ENTREGADO">ENTREGADO</option>
                        <option value="CANCELADO">CANCELADO</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}