import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ShoppingCart,
  Eye,
  Heart,
  Zap,
  Shield,
  Sparkles,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';

const CATEGORIAS = [
  { id: 0, nombre: 'Todo el Hardware' },
  { id: 1, nombre: 'Laptops & Workstations' },
  { id: 2, nombre: 'Periféricos & Audio' },
  { id: 3, nombre: 'Monitores Pro' },
  { id: 4, nombre: 'Redes & Accesorios' },
];

export default function CatalogoPage() {
  const [productos, setProductos] = useState([]);
  const [categoriaId, setCategoriaId] = useState(0);
  const [orden, setOrden] = useState('relevancia');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [searchParams, setSearchParams] = useSearchParams();
  const soloFavoritos = searchParams.get('favoritos') === '1';

  const {
    agregarAlCarrito,
    toggleFavorito,
    esFavorito,
    busquedaGlobal,
    setBusquedaGlobal,
  } = useCart();

  useEffect(() => {
    api
      .getProductos()
      .then((data) => setProductos(data))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  const filtrados = productos
    .filter((p) => {
      if (soloFavoritos && !esFavorito(p.id)) return false;
      const coincideTexto =
        p.nombre.toLowerCase().includes(busquedaGlobal.toLowerCase()) ||
        (p.descripcion && p.descripcion.toLowerCase().includes(busquedaGlobal.toLowerCase()));
      const coincideCat = categoriaId === 0 || Number(p.categoria_id) === categoriaId;
      return coincideTexto && coincideCat;
    })
    .sort((a, b) => {
      if (orden === 'precio-asc') return Number(a.precio) - Number(b.precio);
      if (orden === 'precio-desc') return Number(b.precio) - Number(a.precio);
      if (orden === 'stock') return Number(b.stock) - Number(a.stock);
      return 0;
    });

  const formatoCOP = (valor) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(valor);

  return (
    <div className="container">
      {/* Hero Banner Cyberpunk */}
      {!soloFavoritos && (
        <section className="hero-cyber">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <span className="hero-tag">
              <Zap size={14} /> Nueva Generación 2026
            </span>
            <h1>
              Potencia extrema para tu <span>Setup Profesional</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: 540 }}>
              Equipos seleccionados de alto rendimiento, periféricos de precisión y monitores de
              baja latencia. Usa el código <strong style={{ color: '#22d3ee' }}>NOVA10</strong> en el
              checkout para un 10% de descuento.
            </p>

            <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
              <a href="#catalogo-grid" className="btn btn-cyan">
                <Sparkles size={17} /> Explorar Catálogo
              </a>
              <Link to="/login" className="btn btn-outline">
                <Shield size={17} /> Acceso Corporativo
              </Link>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div
              style={{
                background: 'rgba(6, 9, 19, 0.65)',
                border: '1px solid var(--border-glow)',
                borderRadius: 16,
                padding: '1.35rem',
              }}
            >
              <p style={{ fontSize: '0.8rem', color: '#22d3ee', fontWeight: 700, textTransform: 'uppercase' }}>
                Inventario en Vivo · API Hexagonal
              </p>
              <h3 style={{ fontSize: '1.25rem', marginTop: '0.35rem' }}>
                Disponibilidad sincronizada con MySQL
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                Cada compra reserva unidades en tiempo real y genera trazabilidad instantánea de orden.
              </p>
              <div className="hero-stats">
                <div className="hero-stat-box">
                  <strong style={{ fontSize: '1.2rem', color: '#22d3ee' }}>{productos.length}</strong>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Referencias</p>
                </div>
                <div className="hero-stat-box">
                  <strong style={{ fontSize: '1.2rem', color: '#818cf8' }}>24h</strong>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Despacho</p>
                </div>
                <div className="hero-stat-box">
                  <strong style={{ fontSize: '1.2rem', color: '#34d399' }}>100%</strong>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Garantía</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {error && <div className="alert alert-error">Error al conectar con la API: {error}</div>}

      {/* Barra de Categorías y Ordenamiento */}
      <div
        id="catalogo-grid"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap',
          margin: '1.5rem 0',
        }}
      >
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {CATEGORIAS.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setCategoriaId(cat.id);
                if (soloFavoritos) setSearchParams({});
              }}
              className={`btn ${categoriaId === cat.id && !soloFavoritos ? 'btn-primary' : 'btn-outline'}`}
              style={{ padding: '0.5rem 0.95rem', fontSize: '0.84rem' }}
            >
              {cat.nombre}
            </button>
          ))}

          {soloFavoritos && (
            <button
              onClick={() => setSearchParams({})}
              className="btn btn-danger"
              style={{ padding: '0.5rem 0.95rem', fontSize: '0.84rem' }}
            >
              Mostrando Favoritos · Ver Todo
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <SlidersHorizontal size={16} color="#94a3b8" />
          <select
            className="select"
            style={{ width: '210px', padding: '0.5rem 0.8rem', fontSize: '0.85rem' }}
            value={orden}
            onChange={(e) => setOrden(e.target.value)}
          >
            <option value="relevancia">Ordenar: Destacados</option>
            <option value="precio-asc">Precio: Menor a Mayor</option>
            <option value="precio-desc">Precio: Mayor a Menor</option>
            <option value="stock">Mayor disponibilidad</option>
          </select>
        </div>
      </div>

      {/* Cuadrícula de Productos */}
      {cargando ? (
        <p style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          Sincronizando catálogo con el servidor...
        </p>
      ) : filtrados.length === 0 ? (
        <div className="card" style={{ padding: '3rem', textAlign: 'center', alignItems: 'center', gap: '1rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>No hay equipos que coincidan con tu búsqueda.</p>
          <button
            onClick={() => {
              setBusquedaGlobal('');
              setCategoriaId(0);
              setSearchParams({});
            }}
            className="btn btn-outline"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="products-grid">
          {filtrados.map((prod) => (
            <article key={prod.id} className="card product-card">
              <div className="product-img-wrap">
                <img
                  src={
                    prod.imagen ||
                    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600'
                  }
                  alt={prod.nombre}
                  className="product-img"
                />
                <button
                  type="button"
                  onClick={() => toggleFavorito(prod)}
                  className={`wishlist-float ${esFavorito(prod.id) ? 'active' : ''}`}
                  title="Guardar en favoritos"
                >
                  <Heart size={17} fill={esFavorito(prod.id) ? '#f43f5e' : 'none'} />
                </button>
              </div>

              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    className={`stock-badge ${
                      prod.stock === 0 ? 'out' : prod.stock <= 5 ? 'low' : ''
                    }`}
                  >
                    {prod.stock === 0 ? 'Agotado' : `${prod.stock} disponibles`}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.8rem', color: '#fbbf24' }}>
                    <Star size={14} fill="#fbbf24" /> 4.9
                  </span>
                </div>

                <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginTop: '0.2rem' }}>{prod.nombre}</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', flex: 1 }}>
                  {prod.descripcion?.slice(0, 88)}
                  {prod.descripcion?.length > 88 ? '...' : ''}
                </p>

                <div className="price">{formatoCOP(prod.precio)}</div>

                <div style={{ display: 'flex', gap: '0.55rem', marginTop: '0.4rem' }}>
                  <Link to={`/producto/${prod.id}`} className="btn btn-outline" style={{ flex: 1 }}>
                    <Eye size={16} />
                    Detalle
                  </Link>
                  <button
                    onClick={() => agregarAlCarrito(prod, 1, true)}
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