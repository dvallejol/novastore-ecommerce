class UsuarioRepositoryPort {
  async findByEmail(email) {
    throw new Error('Método findByEmail() no implementado.');
  }

  async save(usuario) {
    throw new Error('Método save() no implementado.');
  }
}

module.exports = UsuarioRepositoryPort;