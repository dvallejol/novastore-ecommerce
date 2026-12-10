class ProductoRepositoryPort {
  async findAll() {
    throw new Error('Método findAll() no implementado.');
  }

  async findById(id) {
    throw new Error('Método findById() no implementado.');
  }

  async save(producto) {
    throw new Error('Método save() no implementado.');
  }

  async update(id, producto) {
    throw new Error('Método update() no implementado.');
  }

  async delete(id) {
    throw new Error('Método delete() no implementado.');
  }
}

module.exports = ProductoRepositoryPort;