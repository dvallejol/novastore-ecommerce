const pool = require('./db');

// Repositorios MySQL (Adaptadores Outbound)
const MySQLProductoRepository = require('../adapters/outbound/mysql/MySQLProductoRepository');
const MySQLUsuarioRepository = require('../adapters/outbound/mysql/MySQLUsuarioRepository');
const MySQLPedidoRepository = require('../adapters/outbound/mysql/MySQLPedidoRepository');

// Casos de Uso - Productos
const ObtenerProductosUseCase = require('../../application/use-cases/producto/ObtenerProductosUseCase');
const CrearProductoUseCase = require('../../application/use-cases/producto/CrearProductoUseCase');
const ActualizarProductoUseCase = require('../../application/use-cases/producto/ActualizarProductoUseCase');
const EliminarProductoUseCase = require('../../application/use-cases/producto/EliminarProductoUseCase');

// Casos de Uso - Auth
const RegistrarUsuarioUseCase = require('../../application/use-cases/auth/RegistrarUsuarioUseCase');
const LoginUsuarioUseCase = require('../../application/use-cases/auth/LoginUsuarioUseCase');

// Casos de Uso - Pedidos
const ProcesarCompraUseCase = require('../../application/use-cases/pedido/ProcesarCompraUseCase');
const ObtenerPedidosUseCase = require('../../application/use-cases/pedido/ObtenerPedidosUseCase');
const ActualizarEstadoPedidoUseCase = require('../../application/use-cases/pedido/ActualizarEstadoPedidoUseCase');

// Controladores (Adaptadores Inbound)
const ProductoController = require('../adapters/inbound/http/controllers/ProductoController');
const AuthController = require('../adapters/inbound/http/controllers/AuthController');
const PedidoController = require('../adapters/inbound/http/controllers/PedidoController');

// Instanciación e Inyección de Dependencias
const productoRepository = new MySQLProductoRepository(pool);
const usuarioRepository = new MySQLUsuarioRepository(pool);
const pedidoRepository = new MySQLPedidoRepository(pool);

const productoController = new ProductoController({
  obtenerProductosUseCase: new ObtenerProductosUseCase(productoRepository),
  crearProductoUseCase: new CrearProductoUseCase(productoRepository),
  actualizarProductoUseCase: new ActualizarProductoUseCase(productoRepository),
  eliminarProductoUseCase: new EliminarProductoUseCase(productoRepository)
});

const authController = new AuthController({
  registrarUsuarioUseCase: new RegistrarUsuarioUseCase(usuarioRepository),
  loginUsuarioUseCase: new LoginUsuarioUseCase(usuarioRepository)
});

const pedidoController = new PedidoController({
  procesarCompraUseCase: new ProcesarCompraUseCase(pedidoRepository),
  obtenerPedidosUseCase: new ObtenerPedidosUseCase(pedidoRepository),
  actualizarEstadoPedidoUseCase: new ActualizarEstadoPedidoUseCase(pedidoRepository)
});

module.exports = {
  productoController,
  authController,
  pedidoController
};