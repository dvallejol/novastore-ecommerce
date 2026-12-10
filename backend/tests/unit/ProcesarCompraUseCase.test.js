const ProcesarCompraUseCase = require('../../src/application/use-cases/pedido/ProcesarCompraUseCase');

describe('Pruebas Unitarias - ProcesarCompraUseCase (Cálculos de Dominio)', () => {

  test('Caso 4 (Éxito): Debe calcular correctamente subtotal, IVA 19% y total de la compra', async () => {
    const mockPedidoRepo = {
      createTransaction: jest.fn().mockImplementation((pedido) => Promise.resolve({ ...pedido, id: 1 }))
    };
    const useCase = new ProcesarCompraUseCase(mockPedidoRepo);

    const datosCompra = {
      usuario_id: 2,
      nombre_cliente: 'Johanna Camacho',
      email_cliente: 'johanna@novastore.com',
      items: [
        { producto_id: 1, cantidad: 2, precio_unitario: 100000 }, // 200.000
        { producto_id: 2, cantidad: 1, precio_unitario: 50000 }   //  50.000
      ]
    };

    const pedidoCreado = await useCase.execute(datosCompra);

    expect(pedidoCreado.subtotal).toBe(250000);
    expect(pedidoCreado.iva).toBe(47500);
    expect(pedidoCreado.total).toBe(297500);
    expect(pedidoCreado.numero_orden).toMatch(/^ORD-/);
    expect(mockPedidoRepo.createTransaction).toHaveBeenCalledTimes(1);
  });

  test('Caso 5 (Excepción 400): Debe impedir procesar una compra con carrito vacío', async () => {
    const mockPedidoRepo = { createTransaction: jest.fn() };
    const useCase = new ProcesarCompraUseCase(mockPedidoRepo);

    const compraVacia = {
      nombre_cliente: 'Diego Vallejo',
      email_cliente: 'diego@novastore.com',
      items: []
    };

    await expect(useCase.execute(compraVacia)).rejects.toThrow('El pedido debe contener al menos un producto.');
    expect(mockPedidoRepo.createTransaction).not.toHaveBeenCalled();
  });

});