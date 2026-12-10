const CrearProductoUseCase = require('../../src/application/use-cases/producto/CrearProductoUseCase');
const ActualizarProductoUseCase = require('../../src/application/use-cases/producto/ActualizarProductoUseCase');

describe('Pruebas Unitarias - Casos de Uso de Producto (SOLID + Hexagonal)', () => {
  
  test('Caso 1 (Éxito): Debe crear un producto válido e invocar el puerto save()', async () => {
    // Arrange: Mock del puerto de salida (Sustitución de Liskov)
    const mockProductoRepo = {
      save: jest.fn().mockImplementation((prod) => Promise.resolve({ ...prod, id: 10 }))
    };
    const useCase = new CrearProductoUseCase(mockProductoRepo);

    const datosEntrada = {
      nombre: 'Teclado Mecánico RGB',
      categoria_id: 1,
      precio: 250000,
      descripcion: 'Teclado mecánico switches red con retroiluminación.',
      imagen: 'https://ejemplo.com/teclado.jpg',
      stock: 12
    };

    // Act
    const resultado = await useCase.execute(datosEntrada);

    // Assert
    expect(resultado.id).toBe(10);
    expect(resultado.nombre).toBe('Teclado Mecánico RGB');
    expect(mockProductoRepo.save).toHaveBeenCalledTimes(1);
  });

  test('Caso 2 (Excepción 400): Debe rechazar un producto con precio negativo o cero desde el Dominio', async () => {
    const mockProductoRepo = { save: jest.fn() };
    const useCase = new CrearProductoUseCase(mockProductoRepo);

    const datosInvalidos = {
      nombre: 'Mouse Defectuoso',
      categoria_id: 1,
      precio: -5000,
      descripcion: 'Descripción válida del producto.',
      imagen: 'https://ejemplo.com/mouse.jpg',
      stock: 5
    };

    await expect(useCase.execute(datosInvalidos)).rejects.toThrow('El precio debe ser un valor numérico mayor a 0.');
    expect(mockProductoRepo.save).not.toHaveBeenCalled();
  });

  test('Caso 3 (Excepción 404): Debe lanzar error 404 al intentar actualizar un producto inexistente', async () => {
    const mockProductoRepo = {
      findById: jest.fn().mockResolvedValue(null),
      update: jest.fn()
    };
    const useCase = new ActualizarProductoUseCase(mockProductoRepo);

    await expect(useCase.execute(999, { precio: 80000 })).rejects.toThrow('No se puede actualizar: Producto con ID 999 no encontrado.');
    expect(mockProductoRepo.update).not.toHaveBeenCalled();
  });

});