const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ quiet: true });

const { productoController, authController, pedidoController } = require('./src/infrastructure/config/dependencies');
const createProductoRoutes = require('./src/infrastructure/adapters/inbound/http/routes/productoRoutes');
const createAuthRoutes = require('./src/infrastructure/adapters/inbound/http/routes/authRoutes');
const createPedidoRoutes = require('./src/infrastructure/adapters/inbound/http/routes/pedidoRoutes');

// Pasarela de Pagos Sandbox (Adaptador + Controlador + Rutas)
const PasarelaPagoAdapter = require('./src/infrastructure/adapters/outbound/payment/PasarelaPagoAdapter');
const PagoController = require('./src/infrastructure/adapters/inbound/http/controllers/PagoController');
const createPagoRoutes = require('./src/infrastructure/adapters/inbound/http/routes/pagoRoutes');

const app = express();

app.use(cors());
app.use(express.json());

const pasarelaPagoAdapter = new PasarelaPagoAdapter();
const pagoController = new PagoController(pasarelaPagoAdapter);

// Endpoints API RESTful
app.use('/api/productos', createProductoRoutes(productoController));
app.use('/api/auth', createAuthRoutes(authController));
app.use('/api/pedidos', createPedidoRoutes(pedidoController));
app.use('/api/pagos', createPagoRoutes(pagoController));

// Archivos estáticos del Frontend compilado (Producción / Hostinger)
app.use(express.static(path.join(__dirname, 'public')));

// Fallback SPA compatible con Express 5 (sin comodín '*')
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
  res.sendFile(path.join(__dirname, 'public', 'index.html'), (err) => {
    if (err) next();
  });
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 NovaStore Hexagonal API activa en http://localhost:${PORT}`);
  });
}

module.exports = app;