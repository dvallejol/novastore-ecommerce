const Pedido = require('../../../domain/entities/Pedido');

class ObtenerPedidosUseCase {
  constructor(pedidoRepository) {
    this.pedidoRepository = pedidoRepository;
  }

  async execute() {
    return await this.pedidoRepository.findAll();
  }

  async executePorUsuario(usuarioId) {
    return await this.pedidoRepository.findByUsuarioId(usuarioId);
  }
}

module.exports = ObtenerPedidosUseCase;