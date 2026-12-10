const Producto = require('../../../domain/entities/Producto');

class CrearProductoUseCase {
  constructor(productoRepository) {
    this.productoRepository = productoRepository;
  }

  async execute(datosEntrada) {
    const nuevoProducto = new Producto(datosEntrada);
    return await this.productoRepository.save(nuevoProducto);
  }
}

module.exports = CrearProductoUseCase;