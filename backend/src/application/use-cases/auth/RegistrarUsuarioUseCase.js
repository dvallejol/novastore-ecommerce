const bcrypt = require('bcryptjs');
const Usuario = require('../../../domain/entities/Usuario');

class RegistrarUsuarioUseCase {
  constructor(usuarioRepository) {
    this.usuarioRepository = usuarioRepository;
  }

  async execute({ nombre, email, password }) {
    const nuevoUsuario = new Usuario({ nombre, email, password, rol_id: 2 });

    const existente = await this.usuarioRepository.findByEmail(nuevoUsuario.email);
    if (existente) {
      const error = new Error('El correo electrónico ya está registrado.');
      error.statusCode = 400;
      throw error;
    }

    const salt = await bcrypt.genSalt(10);
    nuevoUsuario.password = await bcrypt.hash(password, salt);

    const guardado = await this.usuarioRepository.save(nuevoUsuario);
    return new Usuario(guardado).toPublicJSON();
  }
}

module.exports = RegistrarUsuarioUseCase;