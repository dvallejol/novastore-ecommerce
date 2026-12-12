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
  BarChart3,
  Boxes,
  ClipboardList,
  Users,
  Search,
  Download,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api } from '../services/api';
import AdminAnalyticsTab from '../components/AdminAnalyticsTab';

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

  const [pestanaActiva, setPestanaActiva] = useState('analitica');
  const [productos, setProductos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [filtroProducto, setFiltroProducto] = useState('');
  const [soloBajoStock, setSoloBajoStock] = useState(false);
  const [filtroEstadoPedido, setFiltroEstadoPedido] = useState('TODOS');
  const [busquedaOrden, setBusquedaOrden] = useState('');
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
    setPestanaActiva('inventario');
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

  const exportarCSV = () => {
    const encabezados = ['ID,Numero_Orden,Cliente,Email,Subtotal,IVA,Total,Estado,Fecha'];
    const filas = pedidos.map(
      (p) =>
        `${p.id},${p.numero_orden},"${p.nombre_cliente}",${p.email_cliente},${p.subtotal},${p.iva},${p.total},${p.estado},${p.fecha || ''}`
    );
    const blob = new Blob([encabezados.concat(filas).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reporte_ventas_novastore_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    notificar('Reporte CSV descargado');
  };

  const formatoCOP = (valor) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(valor);

  // KPIs Generales
  const ingresosTotales = pedidos.reduce((acc, p) => acc + Number(p.total || 0), 0);
  const ticketPromedio = pedidos.length > 0 ? Math.round(ingresosTotales / pedidos.length) : 0;
  const bajoStock = productos.filter((p) => Number(p.stock) <= 5).length;

  // Filtros de Inventario
  const productosFiltrados = productos.filter((p) => {
    const coincideNombre = p.nombre.toLowerCase().includes(filtroProducto.toLowerCase());
    const coincideStock = !soloBajoStock || Number(p.stock) <= 5;
    return coincideNombre && coincideStock;
  });

  // Filtros de Órdenes
  const pedidosFiltrados = pedidos.filter((p) => {
    const coincideEstado = filtroEstadoPedido === 'TODOS' || (p.estado || 'PAGADO') === filtroEstadoPedido;
    const coincideBusqueda =
      p.numero_orden.toLowerCase().includes(busquedaOrden.toLowerCase()) ||
      p.nombre_cliente.toLowerCase().includes(busquedaOrden.toLowerCase());
    return coincideEstado && coincideBusqueda;
  });

  // Consolidado de Clientes para Pestaña 4
  const clientesConsolidados = Object.values(
    pedidos.reduce((acc, p) => {
      const email = (p.email_cliente || '').toLowerCase();
      if (!acc[email]) {
        acc[email] = {
          nombre: p.nombre_cliente,
          email,
          ordenes: 0,
          totalGastado: 0,
          ultimaCompra: p.fecha || p.fecha_pedido,
        };
      }
      acc[email].ordenes += 1;
      acc[email].totalGastado += Number(p.total || 0);
      return acc;
    }, {})
  ).sort((a, b) => b.totalGastado - a.totalGastado);

  return (
    <div className="container" style={{ paddingTop: '2.25rem', paddingBottom: '3.5rem' }}>
      {/* Cabecera */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ShieldCheck size={32} color="#22d3ee" />
          <div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 800 }}>Centro de Inteligencia NovaStore</h1>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Analítica de ventas, control de inventario y fidelización de clientes
            </p>
          </div>
        </div>

        <button onClick={exportarCSV} className="btn btn-outline">
          <Download size={16} /> Exportar Reporte CSV
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Tarjetas de KPIs Superiores */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem',
          marginBottom: '2rem',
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
            <span>Ticket Promedio</span>
            <TrendingUp size={18} color="#34d399" />
          </div>
          <strong style={{ fontSize: '1.5rem', marginTop: '0.4rem' }}>
            {formatoCOP(ticketPromedio)}
          </strong>
        </div>

        <div className="card" style={{ padding: '1.35rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            <span>Órdenes / Equipos</span>
            <ShoppingBag size={18} color="#818cf8" />
          </div>
          <strong style={{ fontSize: '1.5rem', marginTop: '0.4rem' }}>
            {pedidos.length} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>/ {productos.length} SKUs</span>
          </strong>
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

      {/* Barra de Navegación por Pestañas */}
      <div className="admin-tabs">
        <button
          type="button"
          className={`admin-tab-btn ${pestanaActiva === 'analitica' ? 'active' : ''}`}
          onClick={() => setPestanaActiva('analitica')}
        >
          <BarChart3 size={18} />
          Dashboard & Gráficas
        </button>

        <button
          type="button"
          className={`admin-tab-btn ${pestanaActiva === 'inventario' ? 'active' : ''}`}
          onClick={() => setPestanaActiva('inventario')}
        >
          <Boxes size={18} />
          Inventario & Productos ({productos.length})
        </button>

        <button
          type="button"
          className={`admin-tab-btn ${pestanaActiva === 'ordenes' ? 'active' : ''}`}
          onClick={() => setPestanaActiva('ordenes')}
        >
          <ClipboardList size={18} />
          Órdenes de Clientes ({pedidos.length})
        </button>

        <button
          type="button"
          className={`admin-tab-btn ${pestanaActiva === 'clientes' ? 'active' : ''}`}
          onClick={() => setPestanaActiva('clientes')}
        >
          <Users size={18} />
          Clientes VIP ({clientesConsolidados.length})
        </button>
      </div>

      {/* PESTAÑA 1: DASHBOARD & ANALÍTICA */}
      {pestanaActiva === 'analitica' && (
        <AdminAnalyticsTab pedidos={pedidos} formatoCOP={formatoCOP} />
      )}

      {/* PESTAÑA 2: INVENTARIO CRUD */}
      {pestanaActiva === 'inventario' && (
        <div>
          <form
            onSubmit={handleSubmit}
            className="card"
            style={{ padding: '1.75rem', marginBottom: '2.25rem', gap: '1.1rem', borderColor: 'var(--border-glow)' }}
          >
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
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

          {/* Barra de filtro rápido de inventario */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: 340 }}>
              <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                className="input"
                style={{ paddingLeft: '2.3rem' }}
                placeholder="Filtrar producto por nombre..."
                value={filtroProducto}
                onChange={(e) => setFiltroProducto(e.target.value)}
              />
            </div>

            <button
              type="button"
              onClick={() => setSoloBajoStock(!soloBajoStock)}
              className={`btn ${soloBajoStock ? 'btn-danger' : 'btn-outline'}`}
            >
              <AlertTriangle size={16} />
              {soloBajoStock ? 'Mostrando Bajo Stock' : 'Filtrar Bajo Stock (≤5)'}
            </button>
          </div>

          <div className="table-responsive">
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
                {productosFiltrados.map((p) => (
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
                      <button onClick={() => handleEditar(p)} className="btn btn-outline" style={{ padding: '0.45rem 0.7rem' }}>
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleEliminar(p.id, p.nombre)} className="btn btn-danger" style={{ padding: '0.45rem 0.7rem' }}>
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PESTAÑA 3: ÓRDENES DE CLIENTES */}
      {pestanaActiva === 'ordenes' && (
        <div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: 360 }}>
              <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                className="input"
                style={{ paddingLeft: '2.3rem' }}
                placeholder="Buscar por orden o nombre de cliente..."
                value={busquedaOrden}
                onChange={(e) => setBusquedaOrden(e.target.value)}
              />
            </div>

            <select
              className="select"
              style={{ width: 200 }}
              value={filtroEstadoPedido}
              onChange={(e) => setFiltroEstadoPedido(e.target.value)}
            >
              <option value="TODOS">Todos los estados</option>
              <option value="PAGADO">PAGADO</option>
              <option value="CONFIRMADO">CONFIRMADO</option>
              <option value="EN_CAMINO">EN_CAMINO</option>
              <option value="ENTREGADO">ENTREGADO</option>
              <option value="CANCELADO">CANCELADO</option>
            </select>
          </div>

          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>N° Orden</th>
                  <th>Cliente</th>
                  <th>Fecha</th>
                  <th>Total</th>
                  <th>Estado Logístico</th>
                </tr>
              </thead>
              <tbody>
                {pedidosFiltrados.map((ped) => (
                  <tr key={ped.id}>
                    <td style={{ fontWeight: 800, color: '#22d3ee' }}>{ped.numero_orden}</td>
                    <td>
                      <strong>{ped.nombre_cliente}</strong>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{ped.email_cliente}</div>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {ped.fecha ? new Date(ped.fecha).toLocaleDateString('es-CO') : 'Reciente'}
                    </td>
                    <td style={{ fontWeight: 800 }}>{formatoCOP(ped.total)}</td>
                    <td>
                      <select
                        className="select"
                        style={{ width: '170px', padding: '0.4rem 0.6rem' }}
                        value={ped.estado || 'PAGADO'}
                        onChange={(e) => handleCambioEstado(ped.id, e.target.value)}
                      >
                        <option value="PAGADO">PAGADO</option>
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
        </div>
      )}

      {/* PESTAÑA 4: FIDELIZACIÓN Y CLIENTES VIP */}
      {pestanaActiva === 'clientes' && (
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Posición</th>
                <th>Cliente</th>
                <th>Correo</th>
                <th>Compras</th>
                <th>Total Invertido</th>
                <th>Nivel de Fidelidad</th>
              </tr>
            </thead>
            <tbody>
              {clientesConsolidados.map((c, idx) => (
                <tr key={c.email}>
                  <td style={{ fontWeight: 800, color: '#22d3ee' }}>#{idx + 1}</td>
                  <td style={{ fontWeight: 700 }}>{c.nombre}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{c.email}</td>
                  <td>{c.ordenes} órdenes</td>
                  <td style={{ fontWeight: 800, color: '#34d399' }}>{formatoCOP(c.totalGastado)}</td>
                  <td>
                    <span className={c.totalGastado >= 3000000 ? 'vip-badge-gold' : 'stock-badge'}>
                      {c.totalGastado >= 3000000 ? '💎 Cliente Diamante' : '⭐ Cliente Frecuente'}
                    </span>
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