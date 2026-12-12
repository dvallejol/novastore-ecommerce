const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middlewares/authMiddleware');

class AuthController {
  constructor({ registrarUsuarioUseCase, loginUsuarioUseCase }) {
    this.registrarUsuarioUseCase = registrarUsuarioUseCase;
    this.loginUsuarioUseCase = loginUsuarioUseCase;
  }

  generarToken(usuario) {
    return jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        rol_id: usuario.rol_id,
        nombre: usuario.nombre,
      },
      JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );
  }

  registro = async (req, res) => {
    try {
      const usuario = await this.registrarUsuarioUseCase.execute(req.body);
      const token = this.generarToken(usuario);
      res.status(201).json({
        mensaje: 'Usuario registrado exitosamente.',
        usuario,
        token,
      });
    } catch (error) {
      res.status(error.statusCode || 400).json({ error: error.message });
    }
  };

  login = async (req, res) => {
    try {
      const usuario = await this.loginUsuarioUseCase.execute(req.body);
      const token = this.generarToken(usuario);
      res.status(200).json({
        mensaje: 'Autenticación exitosa.',
        usuario,
        token,
      });
    } catch (error) {
      res.status(error.statusCode || 401).json({ error: error.message });
    }
  };
}

module.exports = AuthController;