class ProductoController {
  constructor({ obtenerProductosUseCase, crearProductoUseCase, actualizarProductoUseCase, eliminarProductoUseCase }) {
    this.obtenerProductosUseCase = obtenerProductosUseCase;
    this.crearProductoUseCase = crearProductoUseCase;
    this.actualizarProductoUseCase = actualizarProductoUseCase;
    this.eliminarProductoUseCase = eliminarProductoUseCase;
  }

  listar = async (req, res) => {
    try {
      const productos = await this.obtenerProductosUseCase.execute();
      res.status(200).json(productos);
    } catch (error) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  };

  obtenerPorId = async (req, res) => {
    try {
      const producto = await this.obtenerProductosUseCase.execute(req.params.id);
      res.status(200).json(producto);
    } catch (error) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  };

  crear = async (req, res) => {
    try {
      const producto = await this.crearProductoUseCase.execute(req.body);
      res.status(201).json(producto);
    } catch (error) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  };

  actualizar = async (req, res) => {
    try {
      const producto = await this.actualizarProductoUseCase.execute(req.params.id, req.body);
      res.status(200).json(producto);
    } catch (error) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  };

  eliminar = async (req, res) => {
    try {
      const resultado = await this.eliminarProductoUseCase.execute(req.params.id);
      res.status(200).json(resultado);
    } catch (error) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  };
}

module.exports = ProductoController;