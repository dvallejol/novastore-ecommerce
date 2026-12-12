const express = require('express');
const { verificarToken } = require('../middlewares/authMiddleware');

function createPagoRoutes(pagoController) {
  const router = express.Router();
  router.post('/procesar', verificarToken, pagoController.procesarPago);
  return router;
}

module.exports = createPagoRoutes;