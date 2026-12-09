const express = require('express');

function createAuthRoutes(authController) {
  const router = express.Router();
  router.post('/registro', authController.registro);
  router.post('/login', authController.login);
  return router;
}

module.exports = createAuthRoutes;