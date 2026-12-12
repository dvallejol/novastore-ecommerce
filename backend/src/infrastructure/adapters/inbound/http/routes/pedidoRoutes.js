const express = require('express');
const { verificarToken, soloAdmin } = require('../middlewares/authMiddleware');

function createPedidoRoutes(pedidoController) {
  const router = express.Router();

  // Rutas protegidas para usuarios autenticados
  router.post('/', verificarToken, pedidoController.crear);
  router.get('/usuario/:usuarioId', verificarToken, pedidoController.listarPorUsuario);

  // Rutas exclusivas de Administrador
  router.get('/', verificarToken, soloAdmin, pedidoController.listarTodos);
  router.patch('/:id/estado', verificarToken, soloAdmin, pedidoController.cambiarEstado);

  return router;
}

module.exports = createPedidoRoutes;