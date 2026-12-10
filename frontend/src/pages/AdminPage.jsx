import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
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
  const [productos, setProductos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [mensaje, setMensaje] = useState('');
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
    setMensaje('');

    const payload = {
      ...form,
      categoria_id: Number(form.categoria_id),
      precio: Number(form.precio),
      stock: Number(form.stock),
    };

    try {
      if (editandoId) {
        await api.actualizarProducto(editandoId, payload);
        setMensaje('Producto actualizado correctamente.');
      } else {
        await api.crearProducto(payload);
        setMensaje('Producto creado en el inventario.');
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
      setMensaje('Producto eliminado.');
      cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCambioEstado = async (pedidoId, nuevoEstado) => {
    try {
      await api.cambiarEstadoPedido(pedidoId, nuevoEstado);
      setMensaje(`Estado del pedido #${pedidoId} actualizado a ${nuevoEstado}`);
      cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  const formatoCOP = (valor) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
        <ShieldCheck size={28} color="#4f46e5" />
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Panel de Administración NovaStore</h1>
      </div>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Formulario CRUD de Producto */}
      <form onSubmit={handleSubmit} className="card" style={{ padding: '1.5rem', marginBottom: '2.5rem', gap: '1rem' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>
          {editandoId ? `Editando Producto #${editandoId}` : 'Registrar Nuevo Producto'}
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Nombre del producto</label>
            <input
              type="text"
              required
              className="input"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Categoría</label>
            <select
              className="select"
              value={form.categoria_id}
              onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}
            >
              <option value={1}>1 - Computadores y Laptops</option>
              <option value={2}>2 - Periféricos y Audio</option>
              <option value={3}>3 - Monitores y Pantallas</option>
              <option value={4}>4 - Accesorios y Redes</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Precio (COP)</label>
            <input
              type="number"
              required
              min="1"
              className="input"
              value={form.precio}
              onChange={(e) => setForm({ ...form, precio: e.target.value })}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Stock inicial</label>
            <input
              type="number"
              required
              min="0"
              className="input"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>URL de Imagen</label>
          <input
            type="url"
            className="input"
            placeholder="https://images.unsplash.com/..."
            value={form.imagen}
            onChange={(e) => setForm({ ...form, imagen: e.target.value })}
          />
        </div>

        <div>
          <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Descripción técnica</label>
          <textarea
            rows="2"
            className="textarea"
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button type="submit" className="btn btn-primary">
            <Plus size={18} />
            {editandoId ? 'Guardar Cambios' : 'Crear Producto'}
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
      <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '1rem' }}>Inventario Actual</h2>
      <div className="table-responsive" style={{ marginBottom: '2.5rem' }}>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Producto</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id}>
                <td>#{p.id}</td>
                <td style={{ fontWeight: 600 }}>{p.nombre}</td>
                <td>{formatoCOP(p.precio)}</td>
                <td>{p.stock} uds</td>
                <td style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => handleEditar(p)} className="btn btn-outline" style={{ padding: '0.4rem 0.65rem' }}>
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => handleEliminar(p.id, p.nombre)}
                    className="btn btn-danger"
                    style={{ padding: '0.4rem 0.65rem' }}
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
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '1rem' }}>Órdenes Recibidas</h2>
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Orden</th>
                  <th>Cliente</th>
                  <th>Total</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map((ped) => (
                  <tr key={ped.id}>
                    <td style={{ fontWeight: 700 }}>{ped.numero_orden}</td>
                    <td>{ped.nombre_cliente} ({ped.email_cliente})</td>
                    <td style={{ fontWeight: 700 }}>{formatoCOP(ped.total)}</td>
                    <td>
                      <select
                        className="select"
                        style={{ width: '160px', padding: '0.35rem 0.5rem' }}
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