const PedidoRepositoryPort = require('../../../../domain/ports/PedidoRepositoryPort');

class MySQLPedidoRepository extends PedidoRepositoryPort {
  constructor(pool) {
    super();
    this.pool = pool;
  }

  async createTransaction(pedido) {
    const connection = await this.pool.getConnection();
    try {
      await connection.beginTransaction();

      // 1. Insertar cabecera del pedido
      const [resPedido] = await connection.query(
        'INSERT INTO pedidos (numero_orden, usuario_id, nombre_cliente, email_cliente, subtotal, iva, total, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [pedido.numero_orden, pedido.usuario_id, pedido.nombre_cliente, pedido.email_cliente, pedido.subtotal, pedido.iva, pedido.total, pedido.estado]
      );
      const pedidoId = resPedido.insertId;

      // 2. Insertar detalles y descontar stock verificando disponibilidad
      for (const item of pedido.items) {
        const [prodRows] = await connection.query('SELECT nombre, stock FROM productos WHERE id = ? FOR UPDATE', [item.producto_id]);
        if (!prodRows[0] || prodRows[0].stock < item.cantidad) {
          throw new Error(`Stock insuficiente para el producto ID ${item.producto_id}`);
        }

        await connection.query(
          'INSERT INTO detalle_pedidos (pedido_id, producto_id, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)',
          [pedidoId, item.producto_id, item.cantidad, item.precio_unitario, item.subtotal]
        );

        await connection.query(
          'UPDATE productos SET stock = stock - ? WHERE id = ?',
          [item.cantidad, item.producto_id]
        );
      }

      await connection.commit();
      return { ...pedido, id: pedidoId };
    } catch (error) {
      await connection.rollback();
      error.statusCode = error.statusCode || 400;
      throw error;
    } finally {
      connection.release();
    }
  }

 async findAll() {
    const [rows] = await this.pool.query(
      `SELECT id, numero_orden, usuario_id, nombre_cliente, email_cliente, subtotal, iva, total, estado, fecha
       FROM pedidos
       ORDER BY id DESC`
    );
    return rows;
  }

  async findByUsuarioId(usuarioId) {
    const [rows] = await this.pool.query(
      `SELECT id, numero_orden, usuario_id, nombre_cliente, email_cliente, subtotal, iva, total, estado, fecha
       FROM pedidos
       WHERE usuario_id = ?
       ORDER BY id DESC`,
      [usuarioId]
    );
    return rows;
  }

  async updateEstado(id, estado) {
    const [result] = await this.pool.query('UPDATE pedidos SET estado = ? WHERE id = ?', [estado, id]);
    if (result.affectedRows === 0) return null;
    const [rows] = await this.pool.query('SELECT * FROM pedidos WHERE id = ?', [id]);
    return rows[0];
  }
}

module.exports = MySQLPedidoRepository;