const ProductoRepositoryPort = require('../../../../domain/ports/ProductoRepositoryPort');

class MySQLProductoRepository extends ProductoRepositoryPort {
  constructor(pool) {
    super();
    this.pool = pool;
  }

  async findAll() {
    const [rows] = await this.pool.query(`
      SELECT p.*, c.nombre AS categoria 
      FROM productos p 
      INNER JOIN categorias c ON p.categoria_id = c.id 
      ORDER BY p.id DESC
    `);
    return rows;
  }

  async findById(id) {
    const [rows] = await this.pool.query(`
      SELECT p.*, c.nombre AS categoria 
      FROM productos p 
      INNER JOIN categorias c ON p.categoria_id = c.id 
      WHERE p.id = ?
    `, [id]);
    return rows[0] || null;
  }

  async save(producto) {
    const [result] = await this.pool.query(
      'INSERT INTO productos (nombre, categoria_id, precio, descripcion, imagen, stock) VALUES (?, ?, ?, ?, ?, ?)',
      [producto.nombre, producto.categoria_id, producto.precio, producto.descripcion, producto.imagen, producto.stock]
    );
    return await this.findById(result.insertId);
  }

  async update(id, producto) {
    await this.pool.query(
      'UPDATE productos SET nombre = ?, categoria_id = ?, precio = ?, descripcion = ?, imagen = ?, stock = ? WHERE id = ?',
      [producto.nombre, producto.categoria_id, producto.precio, producto.descripcion, producto.imagen, producto.stock, id]
    );
    return await this.findById(id);
  }

  async delete(id) {
    const [result] = await this.pool.query('DELETE FROM productos WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = MySQLProductoRepository;