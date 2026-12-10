const request = require('supertest');
const app = require('../../server');
const pool = require('../../src/infrastructure/config/db');

describe('Pruebas de Integración API REST - /api/productos', () => {
  let productoCreadoId;

  afterAll(async () => {
    await pool.end(); // Cierra el pool de MySQL al terminar Jest
  });

  test('Caso 6 (Integración CRUD): Debe crear, leer, actualizar y eliminar un producto vía HTTP', async () => {
    // 1. POST - Crear
    const resCrear = await request(app)
      .post('/api/productos')
      .send({
        nombre: 'Monitor Curvo 27 QA',
        categoria_id: 1,
        precio: 1200000,
        descripcion: 'Monitor de prueba creado por Supertest.',
        imagen: 'https://ejemplo.com/monitor.jpg',
        stock: 4
      });

    expect(resCrear.statusCode).toBe(201);
    expect(resCrear.body).toHaveProperty('id');
    productoCreadoId = resCrear.body.id;

    // 2. GET - Consultar por ID
    const resObtener = await request(app).get(`/api/productos/${productoCreadoId}`);
    expect(resObtener.statusCode).toBe(200);
    expect(resObtener.body.nombre).toBe('Monitor Curvo 27 QA');

    // 3. PUT - Actualizar precio
    const resActualizar = await request(app)
      .put(`/api/productos/${productoCreadoId}`)
      .send({ precio: 1150000 });
    expect(resActualizar.statusCode).toBe(200);
    expect(Number(resActualizar.body.precio)).toBe(1150000);

    // 4. DELETE - Eliminar producto de prueba
    const resEliminar = await request(app).delete(`/api/productos/${productoCreadoId}`);
    expect(resEliminar.statusCode).toBe(200);
  });
});