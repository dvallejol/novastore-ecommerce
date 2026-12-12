import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Trophy, TrendingUp, Calendar, Award } from 'lucide-react';

const MESES_NOMBRES = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic',
];

const COLORES_ESTADOS = {
  PAGADO: '#10b981',
  CONFIRMADO: '#06b6d4',
  EN_CAMINO: '#6366f1',
  ENTREGADO: '#8b5cf6',
  CANCELADO: '#f43f5e',
};

export default function AdminAnalyticsTab({ pedidos, formatoCOP }) {
  // 1. Agrupar ventas por mes
  const mapaMeses = {};
  pedidos.forEach((ped) => {
    const fechaObj = new Date(ped.fecha || ped.fecha_pedido || Date.now());
    const mesIdx = fechaObj.getMonth();
    const anio = fechaObj.getFullYear();
    const clave = `${MESES_NOMBRES[mesIdx]} ${anio}`;

    if (!mapaMeses[clave]) {
      mapaMeses[clave] = { mes: clave, ventas: 0, ordenes: 0, ordenCronologico: anio * 100 + mesIdx };
    }
    mapaMeses[clave].ventas += Number(ped.total || 0);
    mapaMeses[clave].ordenes += 1;
  });

  const datosMensuales = Object.values(mapaMeses).sort(
    (a, b) => a.ordenCronologico - b.ordenCronologico
  );

  // Detectar el mes récord de ventas
  const mesTop = datosMensuales.reduce(
    (max, item) => (item.ventas > max.ventas ? item : max),
    { mes: 'Sin datos', ventas: 0, ordenes: 0 }
  );

  // 2. Agrupar órdenes por estado para gráfica circular
  const mapaEstados = {};
  pedidos.forEach((ped) => {
    const est = ped.estado || 'PAGADO';
    mapaEstados[est] = (mapaEstados[est] || 0) + 1;
  });
  const datosEstados = Object.entries(mapaEstados).map(([name, value]) => ({ name, value }));

  // 3. Ranking de Clientes que más compran (agrupado por email)
  const mapaClientes = {};
  pedidos.forEach((ped) => {
    const email = (ped.email_cliente || 'invitado@novastore.com').toLowerCase();
    if (!mapaClientes[email]) {
      mapaClientes[email] = {
        nombre: ped.nombre_cliente || 'Cliente',
        email,
        totalGastado: 0,
        compras: 0,
      };
    }
    mapaClientes[email].totalGastado += Number(ped.total || 0);
    mapaClientes[email].compras += 1;
  });

  const topClientes = Object.values(mapaClientes)
    .sort((a, b) => b.totalGastado - a.totalGastado)
    .slice(0, 5);

  return (
    <div>
      {/* Banner de Insight Inteligente */}
      <div
        className="card"
        style={{
          padding: '1.25rem 1.5rem',
          marginBottom: '1.75rem',
          borderColor: 'rgba(6, 182, 212, 0.4)',
          background: 'linear-gradient(90deg, rgba(17,24,44,0.9), rgba(8,51,68,0.65))',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div className="brand-icon">
            <Calendar size={20} color="#fff" />
          </div>
          <div>
            <p style={{ fontSize: '0.8rem', color: '#22d3ee', fontWeight: 700, textTransform: 'uppercase' }}>
              Mes con Mayor Volumen de Ventas
            </p>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
              {mesTop.mes} — {formatoCOP(mesTop.ventas)}{' '}
              <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                ({mesTop.ordenes} órdenes procesadas)
              </span>
            </h3>
          </div>
        </div>
        <span className="stock-badge">
          <TrendingUp size={14} /> Analítica en Tiempo Real
        </span>
      </div>

      {/* Cuadrícula de Gráficas Interactivas */}
      <div className="charts-grid">
        {/* Gráfica 1: Ventas por Mes */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.35rem' }}>
            Ingresos Mensuales (COP)
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Evolución de facturación por mes registrado en el sistema
          </p>

          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={datosMensuales}>
                <defs>
                  <linearGradient id="cyberBar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.75} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="mes" stroke="#94a3b8" fontSize={12} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`}
                />
                <Tooltip
                  formatter={(value) => [formatoCOP(value), 'Ingresos']}
                  contentStyle={{
                    backgroundColor: '#0b1020',
                    borderColor: '#6366f1',
                    borderRadius: '10px',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="ventas" fill="url(#cyberBar)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfica 2: Distribución por Estado */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.35rem' }}>
            Estado Logístico de Órdenes
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Proporción de pedidos según su etapa de despacho
          </p>

          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={datosEstados}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={95}
                  paddingAngle={4}
                >
                  {datosEstados.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={COLORES_ESTADOS[entry.name] || '#818cf8'}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b1020',
                    borderColor: '#06b6d4',
                    borderRadius: '10px',
                    color: '#fff',
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Podio de Reconocimiento: Top Clientes que más compran */}
      <div className="card" style={{ padding: '1.65rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
          <Trophy size={22} color="#fbbf24" />
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              Reconocimiento Top Compradores (Clientes VIP)
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Usuarios con mayor volumen de compra acumulada en NovaStore
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {topClientes.map((cli, idx) => {
            const medalla =
              idx === 0
                ? { clase: 'vip-badge-gold', texto: '🥇 #1 Top VIP' }
                : idx === 1
                ? { clase: 'vip-badge-silver', texto: '🥈 #2 Plata' }
                : idx === 2
                ? { clase: 'vip-badge-bronze', texto: '🥉 #3 Bronce' }
                : { clase: 'stock-badge', texto: `#${idx + 1} Destacado` };

            return (
              <div key={cli.email} className="vip-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span className={medalla.clase}>{medalla.texto}</span>
                  <div>
                    <p style={{ fontWeight: 800, fontSize: '0.96rem' }}>{cli.nombre}</p>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {cli.email} · <strong>{cli.compras}</strong>{' '}
                      {cli.compras === 1 ? 'pedido' : 'pedidos'}
                    </p>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '1.1rem', fontWeight: 800, color: '#22d3ee' }}>
                    {formatoCOP(cli.totalGastado)}
                  </p>
                  <span style={{ fontSize: '0.75rem', color: '#34d399', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <Award size={13} /> Cliente Verificado
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}