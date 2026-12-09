const UsuarioRepositoryPort = require('../../../../domain/ports/UsuarioRepositoryPort');

class MySQLUsuarioRepository extends UsuarioRepositoryPort {
  constructor(pool) {
    super();
    this.pool = pool;
  }

  async findByEmail(email) {
    const [rows] = await this.pool.query(`
      SELECT u.*, r.nombre AS rol 
      FROM usuarios u 
      INNER JOIN roles r ON u.rol_id = r.id 
      WHERE u.email = ?
    `, [email]);
    return rows[0] || null;
  }

  async save(usuario) {
    const [result] = await this.pool.query(
      'INSERT INTO usuarios (nombre, email, password, rol_id) VALUES (?, ?, ?, ?)',
      [usuario.nombre, usuario.email, usuario.password, usuario.rol_id]
    );
    return { ...usuario, id: result.insertId };
  }
}

module.exports = MySQLUsuarioRepository;