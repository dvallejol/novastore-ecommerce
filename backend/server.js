const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ quiet: true });

const { productoController, authController, pedidoController } = require('./src/infrastructure/config/dependencies');
const createProductoRoutes = require('./src/infrastructure/adapters/inbound/http/routes/productoRoutes');
const createAuthRoutes = require('./src/infrastructure/adapters/inbound/http/routes/authRoutes');
const createPedidoRoutes = require('./src/infrastructure/adapters/inbound/http/routes/pedidoRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Endpoints API RESTful
app.use('/api/productos', createProductoRoutes(productoController));
app.use('/api/auth', createAuthRoutes(authController));
app.use('/api/pedidos', createPedidoRoutes(pedidoController));

// Archivos estáticos del Frontend compilado
app.use(express.static(path.join(__dirname, 'public')));

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 NovaStore Hexagonal API activa en http://localhost:${PORT}`);
  });
}

module.exports = app;