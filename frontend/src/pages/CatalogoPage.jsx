import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ShoppingCart, Eye } from 'lucide-react';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';

const CATEGORIAS = [
  { id: 0, nombre: 'Todas las categorías' },
  { id: 1, nombre: 'Computadores y Laptops' },
  { id: 2, nombre: 'Periféricos y Audio' },
  { id: 3, nombre: 'Monitores y Pantallas' },
  { id: 4, nombre: 'Accesorios y Redes' },
];

export default function CatalogoPage() {
  const [productos, setProductos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaId, setCategoriaId] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensajeAgregado, setMensajeAgregado] = useState('');

  const { agregarAlCarrito } = useCart();

  useEffect(() => {
    api
      .getProductos()
      .then((data) => setProductos(data))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  const handleAgregar = (producto) => {
    agregarAlCarrito(producto, 1);
    setMensajeAgregado(`"${producto.nombre}" agregado al carrito`);
    setTimeout(() => setMensajeAgregado(''), 2500);
  };

  const filtrados = productos.filter((p) => {
    const coincideTexto =
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      (p.descripcion && p.descripcion.toLowerCase().includes(busqueda.toLowerCase()));
    const coincideCat = categoriaId === 0 || Number(p.categoria_id) === categoriaId;
    return coincideTexto && coincideCat;
  });

  const formatoCOP = (valor) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);

  return (
    <div className="container">
      <section className="hero">
        <h1>Tecnología de alto rendimiento en un solo lugar</h1>
        <p>
          Explora nuestro catálogo actualizado en tiempo real. Compra de forma segura con cálculo
          automático de impuestos y seguimiento inmediato de órdenes.
        </p>
      </section>

      {mensajeAgregado && <div className="alert alert-success">{mensajeAgregado}</div>}
      {error && <div className="alert alert-error">Error al cargar catálogo: {error}</div>}

      <div className="filters-bar">
        <div style={{ position: 'relative', flex: '1 1 280px' }}>
          <Search
            size={18}
            color="#64748b"
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            className="input"
            style={{ paddingLeft: '2.4rem' }}
            placeholder="Buscar portátiles, monitores, teclados..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <select
          className="select"
          style={{ flex: '0 1 240px' }}
          value={categoriaId}
          onChange={(e) => setCategoriaId(Number(e.target.value))}
        >
          {CATEGORIAS.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nombre}
            </option>
          ))}
        </select>
      </div>

      {cargando ? (
        <p style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>Cargando catálogo...</p>
      ) : filtrados.length === 0 ? (
        <p style={{ textAlign: 'center', padding: '3rem', color: '#64748b' }}>
          No se encontraron productos con los filtros seleccionados.
        </p>
      ) : (
        <div className="products-grid">
          {filtrados.map((prod) => (
            <article key={prod.id} className="card">
              <img
                src={prod.imagen || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=500'}
                alt={prod.nombre}
                className="product-img"
              />
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    className={`stock-badge ${
                      prod.stock === 0 ? 'out' : prod.stock <= 5 ? 'low' : ''
                    }`}
                  >
                    {prod.stock === 0 ? 'Agotado' : `Stock: ${prod.stock} uds`}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{prod.nombre}</h3>
                <p style={{ fontSize: '0.88rem', color: '#64748b', flex: 1 }}>
                  {prod.descripcion?.slice(0, 85)}
                  {prod.descripcion?.length > 85 ? '...' : ''}
                </p>

                <div className="price">{formatoCOP(prod.precio)}</div>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <Link to={`/producto/${prod.id}`} className="btn btn-outline" style={{ flex: 1 }}>
                    <Eye size={16} />
                    Ver
                  </Link>
                  <button
                    onClick={() => handleAgregar(prod)}
                    disabled={prod.stock === 0}
                    className="btn btn-primary"
                    style={{ flex: 2 }}
                  >
                    <ShoppingCart size={16} />
                    Agregar
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}