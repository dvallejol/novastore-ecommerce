const bcrypt = require('bcryptjs');
const Usuario = require('../../../domain/entities/Usuario');

class LoginUsuarioUseCase {
  constructor(usuarioRepository) {
    this.usuarioRepository = usuarioRepository;
  }

  async execute({ email, password }) {
    if (!email || !password) {
      const error = new Error('Debe ingresar correo y contraseña.');
      error.statusCode = 400;
      throw error;
    }

    const usuarioDB = await this.usuarioRepository.findByEmail(email.trim().toLowerCase());
    if (!usuarioDB) {
      const error = new Error('Credenciales incorrectas.');
      error.statusCode = 401;
      throw error;
    }

    const esHashBcrypt = usuarioDB.password.startsWith('$2a$') || usuarioDB.password.startsWith('$2b$');
    const passwordValida = esHashBcrypt
      ? await bcrypt.compare(password, usuarioDB.password)
      : password === usuarioDB.password;

    if (!passwordValida) {
      const error = new Error('Credenciales incorrectas.');
      error.statusCode = 401;
      throw error;
    }

    return new Usuario(usuarioDB).toPublicJSON();
  }
}

module.exports = LoginUsuarioUseCase;