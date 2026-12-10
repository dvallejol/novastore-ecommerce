const express = require('express');

function createProductoRoutes(productoController) {
  const router = express.Router();

  router.get('/', productoController.listar);
  router.get('/:id', productoController.obtenerPorId);
  router.post('/', productoController.crear);
  router.put('/:id', productoController.actualizar);
  router.delete('/:id', productoController.eliminar);

  return router;
}

module.exports = createProductoRoutes;