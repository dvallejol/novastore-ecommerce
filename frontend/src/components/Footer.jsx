import { Link } from 'react-router-dom';
import { Cpu, ShieldCheck, Truck, CreditCard } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '2rem',
            paddingBottom: '2rem',
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="brand" style={{ fontSize: '1.25rem' }}>
              <div className="brand-icon">
                <Cpu size={18} color="#fff" />
              </div>
              Nova<span>Store</span>
            </div>
            <p style={{ fontSize: '0.86rem' }}>
              Hardware de alto rendimiento, estaciones de trabajo y periféricos de última generación
              con arquitectura empresarial escalable.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.88rem' }}>
            <strong style={{ color: '#fff', marginBottom: '0.25rem' }}>Navegación</strong>
            <Link to="/">Catálogo Tecnológico</Link>
            <Link to="/carrito">Carrito y Checkout</Link>
            <Link to="/mis-pedidos">Seguimiento de Órdenes</Link>
            <Link to="/login">Acceso Clientes / Admin</Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.86rem' }}>
            <strong style={{ color: '#fff', marginBottom: '0.25rem' }}>Garantías NovaStore</strong>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Truck size={16} color="#22d3ee" /> Envío asegurado 24-48h
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={16} color="#10b981" /> Garantía directa de fabricante
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CreditCard size={16} color="#818cf8" /> Pagos cifrados (PSE, Nequi, Tarjeta)
            </span>
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.82rem' }}>
          NovaStore E-Commerce © 2026 — Arquitectura Hexagonal & SOLID · Diego Vallejo & Johanna Camacho
        </p>
      </div>
    </footer>
  );
}