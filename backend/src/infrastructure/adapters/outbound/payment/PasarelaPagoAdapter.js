class PasarelaPagoAdapter {
  /**
   * Procesa la intención de pago contra la API de pasarela (Wompi Sandbox o NovaPay Sandbox).
   * Soporta Nequi/DaviPlata, PSE y Tarjeta Crédito/Débito.
   */
  async procesarTransaccion({ monto, moneda = 'COP', metodoPago, cliente, referenciaOrden }) {
    if (!monto || Number(monto) <= 0) {
      const error = new Error('El monto a cobrar debe ser mayor a 0.');
      error.statusCode = 400;
      throw error;
    }

    const metodosValidos = ['nequi', 'pse', 'tarjeta'];
    if (!metodosValidos.includes(metodoPago)) {
      const error = new Error('Método de pago no soportado por la pasarela.');
      error.statusCode = 400;
      throw error;
    }

    // 1. Integración real opcional con Wompi Sandbox (si configuras WOMPI_PUB_KEY en backend/.env)
    if (process.env.WOMPI_PUB_KEY && metodoPago === 'nequi') {
      try {
        const response = await fetch('https://sandbox.wompi.co/v1/transactions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.WOMPI_PUB_KEY}`,
          },
          body: JSON.stringify({
            amount_in_cents: Math.round(Number(monto) * 100),
            currency: moneda,
            customer_email: cliente?.email || 'cliente@novastore.com',
            reference: referenciaOrden || `REF-${Date.now()}`,
            payment_method: {
              type: 'NEQUI',
              phone_number: String(cliente?.datoPago || '3991111111'),
            },
          }),
        });

        const wompiRes = await response.json();

        if (!response.ok || wompiRes.error) {
          const error = new Error(
            wompiRes.error?.reason || 'Transacción rechazada por Wompi Sandbox.'
          );
          error.statusCode = 402;
          throw error;
        }

        const tx = wompiRes.data;
        return {
          aprobado: true,
          transaccion_id: tx.id || `TRX-WOMPI-${Date.now()}`,
          referencia_orden: tx.reference || referenciaOrden,
          metodo_pago: 'NEQUI',
          monto: Number(monto),
          moneda,
          estado_pasarela: tx.status || 'APPROVED',
          entidad: 'Wompi / Bancolombia Sandbox API',
          fecha_procesamiento: tx.created_at || new Date().toISOString(),
        };
      } catch (err) {
        if (err.statusCode) throw err;
        // Si falla la red externa, continúa con el motor Sandbox local como respaldo
      }
    }

    // 2. Motor NovaPay Gateway Sandbox (100% gratuito, sin dependencias externas)
    await new Promise((resolve) => setTimeout(resolve, 650));

    // Regla de prueba Sandbox: si el celular Nequi o tarjeta termina en 0000, rechaza el pago (HTTP 402)
    if (cliente?.datoPago && String(cliente.datoPago).endsWith('0000')) {
      const error = new Error('Transacción rechazada por la entidad financiera (Fondos insuficientes).');
      error.statusCode = 402;
      throw error;
    }

    const prefijoMetodo = metodoPago.toUpperCase();
    const transaccionId = `TRX-${prefijoMetodo}-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    return {
      aprobado: true,
      transaccion_id: transaccionId,
      referencia_orden: referenciaOrden,
      metodo_pago: prefijoMetodo,
      monto: Number(monto),
      moneda,
      estado_pasarela: 'APPROVED',
      entidad:
        metodoPago === 'nequi'
          ? 'Nequi / Bancolombia Sandbox'
          : metodoPago === 'pse'
          ? `ACH Colombia PSE (${cliente?.banco || 'Bancolombia'})`
          : 'Visa / Mastercard Gateway Sandbox',
      fecha_procesamiento: new Date().toISOString(),
    };
  }
}

module.exports = PasarelaPagoAdapter;