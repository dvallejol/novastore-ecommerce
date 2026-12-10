const Producto = require('../../../domain/entities/Producto');

class ActualizarProductoUseCase {
  constructor(productoRepository) {
    this.productoRepository = productoRepository;
  }

  async execute(id, datosNuevos) {
    const existente = await this.productoRepository.findById(id);
    if (!existente) {
      const error = new Error(`No se puede actualizar: Producto con ID ${id} no encontrado.`);
      error.statusCode = 404;
      throw error;
    }

    const productoActualizado = new Producto({
      ...existente,
      ...datosNuevos,
      id: Number(id)
    });

    return await this.productoRepository.update(id, productoActualizado);
  }
}

module.exports = ActualizarProductoUseCase;