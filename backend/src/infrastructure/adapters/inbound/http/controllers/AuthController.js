class AuthController {
  constructor({ registrarUsuarioUseCase, loginUsuarioUseCase }) {
    this.registrarUsuarioUseCase = registrarUsuarioUseCase;
    this.loginUsuarioUseCase = loginUsuarioUseCase;
  }

  registro = async (req, res) => {
    try {
      const usuario = await this.registrarUsuarioUseCase.execute(req.body);
      res.status(201).json({ mensaje: 'Cuenta creada con éxito.', usuario });
    } catch (error) {
      res.status(error.statusCode || 500).json({ mensaje: error.message });
    }
  };

  login = async (req, res) => {
    try {
      const usuario = await this.loginUsuarioUseCase.execute(req.body);
      res.status(200).json({ mensaje: 'Sesión iniciada correctamente.', usuario });
    } catch (error) {
      res.status(error.statusCode || 500).json({ mensaje: error.message });
    }
  };
}

module.exports = AuthController;