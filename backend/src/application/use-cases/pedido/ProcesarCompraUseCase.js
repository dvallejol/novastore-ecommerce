const Pedido = require('../../../domain/entities/Pedido');

class ProcesarCompraUseCase {
  constructor(pedidoRepository) {
    this.pedidoRepository = pedidoRepository;
  }

  async execute(datosCompra) {
    const nuevoPedido = new Pedido(datosCompra);
    return await this.pedidoRepository.createTransaction(nuevoPedido);
  }
}

module.exports = ProcesarCompraUseCase;