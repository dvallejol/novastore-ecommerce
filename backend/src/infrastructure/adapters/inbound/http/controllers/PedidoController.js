class PedidoController {
  constructor({ procesarCompraUseCase, obtenerPedidosUseCase, actualizarEstadoPedidoUseCase }) {
    this.procesarCompraUseCase = procesarCompraUseCase;
    this.obtenerPedidosUseCase = obtenerPedidosUseCase;
    this.actualizarEstadoPedidoUseCase = actualizarEstadoPedidoUseCase;
  }

  crear = async (req, res) => {
    try {
      const pedido = await this.procesarCompraUseCase.execute(req.body);
      res.status(201).json({ mensaje: 'Compra procesada exitosamente.', pedido });
    } catch (error) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  };

  listarTodos = async (req, res) => {
    try {
      const pedidos = await this.obtenerPedidosUseCase.execute();
      res.status(200).json(pedidos);
    } catch (error) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  };

listarPorUsuario = async (req, res) => {
    try {
      const { usuarioId } = req.params;
      const pedidos = await this.obtenerPedidosUseCase.executePorUsuario(Number(usuarioId));
      res.status(200).json(pedidos);
    } catch (error) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
};

  cambiarEstado = async (req, res) => {
    try {
      const pedido = await this.actualizarEstadoPedidoUseCase.execute(req.params.id, req.body.estado);
      res.status(200).json(pedido);
    } catch (error) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  };
}

module.exports = PedidoController;