class PagoController {
  constructor(pasarelaPagoAdapter) {
    this.pasarelaPagoAdapter = pasarelaPagoAdapter;
  }

  procesarPago = async (req, res) => {
    try {
      const resultado = await this.pasarelaPagoAdapter.procesarTransaccion(req.body);
      res.status(200).json({
        mensaje: 'Pago aprobado por la pasarela.',
        transaccion: resultado,
      });
    } catch (error) {
      res.status(error.statusCode || 500).json({ error: error.message });
    }
  };
}

module.exports = PagoController;