class Usuario {
  constructor({ id = null, nombre, email, password, rol_id = 2, rol = null }) {
    this.validar({ nombre, email, password });

    this.id = id ? Number(id) : null;
    this.nombre = nombre.trim();
    this.email = email.trim().toLowerCase();
    this.password = password;
    this.rol_id = Number(rol_id);
    this.rol = rol || (this.rol_id === 1 ? 'ADMIN' : 'CLIENTE');
  }

  validar({ nombre, email, password }) {
    if (!nombre || nombre.trim().length < 3) {
      const error = new Error('El nombre debe tener al menos 3 caracteres.');
      error.statusCode = 400;
      throw error;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      const error = new Error('El correo electrónico no tiene un formato válido.');
      error.statusCode = 400;
      throw error;
    }
    if (!password || String(password).length < 6) {
      const error = new Error('La contraseña debe tener al menos 6 caracteres.');
      error.statusCode = 400;
      throw error;
    }
  }

  toPublicJSON() {
    return {
      id: this.id,
      nombre: this.nombre,
      email: this.email,
      rol_id: this.rol_id,
      rol: this.rol
    };
  }
}

module.exports = Usuario;