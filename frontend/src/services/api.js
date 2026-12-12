const API_URL = import.meta.env.PROD
  ? '/api'
  : (import.meta.env.VITE_API_URL || 'http://localhost:8080/api');

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('novastore_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || data.mensaje || 'Error en la petición al servidor');
  }

  return data;
}

export const api = {
  // Productos
  getProductos: () => request('/productos'),
  getProductoById: (id) => request(`/productos/${id}`),
  crearProducto: (producto) =>
    request('/productos', { method: 'POST', body: JSON.stringify(producto) }),
  actualizarProducto: (id, producto) =>
    request(`/productos/${id}`, { method: 'PUT', body: JSON.stringify(producto) }),
  eliminarProducto: (id) =>
    request(`/productos/${id}`, { method: 'DELETE' }),

  // Autenticación (devuelve { usuario, token })
  login: (credenciales) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(credenciales) }),
  registro: (datos) =>
    request('/auth/registro', { method: 'POST', body: JSON.stringify(datos) }),

  // Pasarela de Pagos Sandbox
  procesarPago: (datosPago) =>
    request('/pagos/procesar', { method: 'POST', body: JSON.stringify(datosPago) }),

  // Pedidos
  crearPedido: (pedido) =>
    request('/pedidos', { method: 'POST', body: JSON.stringify(pedido) }),
  getPedidosUsuario: (usuarioId) => request(`/pedidos/usuario/${usuarioId}`),
  getTodosPedidos: () => request('/pedidos'),
  cambiarEstadoPedido: (id, estado) =>
    request(`/pedidos/${id}/estado`, { method: 'PATCH', body: JSON.stringify({ estado }) }),
};