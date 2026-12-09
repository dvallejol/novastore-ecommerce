class Pedido {
  constructor({ id = null, numero_orden = null, usuario_id = null, nombre_cliente, email_cliente, items = [], estado = 'PAGADO' }) {
    this.validar({ nombre_cliente, email_cliente, items });

    this.id = id;
    this.numero_orden = numero_orden || `ORD-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
    this.usuario_id = usuario_id ? Number(usuario_id) : null;
    this.nombre_cliente = nombre_cliente.trim();
    this.email_cliente = email_cliente.trim().toLowerCase();
    this.estado = estado;

    this.items = items.map((item) => ({
      producto_id: Number(item.producto_id || item.id),
      cantidad: Number(item.cantidad),
      precio_unitario: Number(item.precio_unitario || item.precio),
      subtotal: Number(item.cantidad) * Number(item.precio_unitario || item.precio)
    }));

    this.calcularTotales();
  }

  validar({ nombre_cliente, email_cliente, items }) {
    if (!nombre_cliente || nombre_cliente.trim().length < 3) {
      const error = new Error('El nombre del cliente es obligatorio.');
      error.statusCode = 400;
      throw error;
    }
    if (!email_cliente || !email_cliente.includes('@')) {
      const error = new Error('El correo del cliente es obligatorio.');
      error.statusCode = 400;
      throw error;
    }
    if (!Array.isArray(items) || items.length === 0) {
      const error = new Error('El pedido debe contener al menos un producto.');
      error.statusCode = 400;
      throw error;
    }
  }

  calcularTotales() {
    this.subtotal = Number(this.items.reduce((acc, item) => acc + item.subtotal, 0).toFixed(2));
    this.iva = Number((this.subtotal * 0.19).toFixed(2));
    this.total = Number((this.subtotal + this.iva).toFixed(2));
  }
}

module.exports = Pedido;