const express = require('express');
const { verificarToken, soloAdmin } = require('../middlewares/authMiddleware');

function createProductoRoutes(productoController) {
  const router = express.Router();

  // Rutas públicas (Catálogo)
  router.get('/', productoController.listar);
  router.get('/:id', productoController.obtenerPorId);

  // Rutas protegidas (Solo Administrador con JWT válido)
  router.post('/', verificarToken, soloAdmin, productoController.crear);
  router.put('/:id', verificarToken, soloAdmin, productoController.actualizar);
  router.delete('/:id', verificarToken, soloAdmin, productoController.eliminar);

  return router;
}

module.exports = createProductoRoutes;