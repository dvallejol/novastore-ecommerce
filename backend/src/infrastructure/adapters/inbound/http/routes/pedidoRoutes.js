const express = require('express');

function createPedidoRoutes(pedidoController) {
  const router = express.Router();
  router.get('/', pedidoController.listarTodos);
  router.get('/usuario/:usuarioId', pedidoController.listarPorUsuario);
  router.post('/', pedidoController.crear);
  router.patch('/:id/estado', pedidoController.cambiarEstado);
  return router;
}

module.exports = createPedidoRoutes;