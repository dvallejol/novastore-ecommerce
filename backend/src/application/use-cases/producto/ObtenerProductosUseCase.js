class ObtenerProductosUseCase {
  constructor(productoRepository) {
    this.productoRepository = productoRepository;
  }

  async execute(id = null) {
    if (id) {
      const producto = await this.productoRepository.findById(id);
      if (!producto) {
        const error = new Error(`Producto con ID ${id} no encontrado.`);
        error.statusCode = 404;
        throw error;
      }
      return producto;
    }
    return await this.productoRepository.findAll();
  }
}

module.exports = ObtenerProductosUseCase;