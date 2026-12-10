class EliminarProductoUseCase {
  constructor(productoRepository) {
    this.productoRepository = productoRepository;
  }

  async execute(id) {
    const existente = await this.productoRepository.findById(id);
    if (!existente) {
      const error = new Error(`No se puede eliminar: Producto con ID ${id} no encontrado.`);
      error.statusCode = 404;
      throw error;
    }

    await this.productoRepository.delete(id);
    return { mensaje: 'Producto eliminado correctamente.', id: Number(id) };
  }
}

module.exports = EliminarProductoUseCase;