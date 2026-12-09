class ActualizarEstadoPedidoUseCase {
  constructor(pedidoRepository) {
    this.pedidoRepository = pedidoRepository;
  }

  async execute(id, estado) {
    const estadosPermitidos = ['PAGADO', 'ENVIADO', 'ENTREGADO', 'CANCELADO'];
    if (!estadosPermitidos.includes(estado)) {
      const error = new Error(`Estado inválido. Permitidos: ${estadosPermitidos.join(', ')}`);
      error.statusCode = 400;
      throw error;
    }

    const actualizado = await this.pedidoRepository.updateEstado(id, estado);
    if (!actualizado) {
      const error = new Error('Pedido no encontrado.');
      error.statusCode = 404;
      throw error;
    }
    return actualizado;
  }
}

module.exports = ActualizarEstadoPedidoUseCase;