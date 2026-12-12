const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'novastore_hexagonal_super_secreto_2026';

function verificarToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Acceso denegado. Token JWT no proporcionado.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.usuario = decoded; // { id, email, rol_id, nombre }
    next();
  } catch (err) {
    return res.status(401).json({
      error: 'Token inválido o expirado. Inicia sesión nuevamente.',
    });
  }
}

function soloAdmin(req, res, next) {
  if (!req.usuario || Number(req.usuario.rol_id) !== 1) {
    return res.status(403).json({
      error: 'Acceso prohibido. Se requieren privilegios de Administrador.',
    });
  }
  next();
}

module.exports = { verificarToken, soloAdmin, JWT_SECRET };