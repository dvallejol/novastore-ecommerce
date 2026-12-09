class PedidoRepositoryPort {
  async createTransaction(pedido) {
    throw new Error('Método createTransaction() no implementado.');
  }

  async findAll() {
    throw new Error('Método findAll() no implementado.');
  }

  async findByUsuarioId(usuarioId) {
    throw new Error('Método findByUsuarioId() no implementado.');
  }

  async updateEstado(id, estado) {
    throw new Error('Método updateEstado() no implementado.');
  }
}

module.exports = PedidoRepositoryPort;