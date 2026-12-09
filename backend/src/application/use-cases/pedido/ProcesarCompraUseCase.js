class ObtenerPedidosUseCase {
  constructor(pedidoRepository) {
    this.pedidoRepository = pedidoRepository;
  }

  async execute(usuarioId = null) {
    if (usuarioId) {
      return await this.pedidoRepository.findByUsuarioId(usuarioId);
    }
    return await this.pedidoRepository.findAll();
  }
}

module.exports = ObtenerPedidosUseCase;