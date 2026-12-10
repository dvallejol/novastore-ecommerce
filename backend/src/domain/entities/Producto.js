class Producto {
  constructor({ id = null, nombre, categoria_id = 1, precio, descripcion, imagen, stock = 5 }) {
    this.validar({ nombre, precio, descripcion, imagen, stock });

    this.id = id ? Number(id) : null;
    this.nombre = nombre.trim();
    this.categoria_id = Number(categoria_id);
    this.precio = Number(precio);
    this.descripcion = descripcion.trim();
    this.imagen = imagen.trim();
    this.stock = Number(stock);
  }

  validar({ nombre, precio, descripcion, imagen, stock }) {
    if (!nombre || typeof nombre !== 'string' || nombre.trim().length < 3) {
      const error = new Error('El nombre del producto debe tener al menos 3 caracteres.');
      error.statusCode = 400;
      throw error;
    }
    if (isNaN(Number(precio)) || Number(precio) <= 0) {
      const error = new Error('El precio debe ser un valor numérico mayor a 0.');
      error.statusCode = 400;
      throw error;
    }
    if (!descripcion || typeof descripcion !== 'string' || descripcion.trim().length < 5) {
      const error = new Error('La descripción debe tener al menos 5 caracteres.');
      error.statusCode = 400;
      throw error;
    }
    if (!imagen || typeof imagen !== 'string' || imagen.trim().length === 0) {
      const error = new Error('La URL de la imagen es obligatoria.');
      error.statusCode = 400;
      throw error;
    }
    if (isNaN(Number(stock)) || Number(stock) < 0) {
      const error = new Error('El stock no puede ser negativo.');
      error.statusCode = 400;
      throw error;
    }
  }

  tieneStockSuficiente(cantidad) {
    return this.stock >= Number(cantidad);
  }
}

module.exports = Producto;