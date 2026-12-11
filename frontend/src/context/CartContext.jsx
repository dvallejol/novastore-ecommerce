import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('novastore_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [favoritos, setFavoritos] = useState(() => {
    const saved = localStorage.getItem('novastore_favs');
    return saved ? JSON.parse(saved) : [];
  });

  const [drawerAbierto, setDrawerAbierto] = useState(false);
  const [busquedaGlobal, setBusquedaGlobal] = useState('');
  const [descuentoPorcentaje, setDescuentoPorcentaje] = useState(0);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    localStorage.setItem('novastore_cart', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('novastore_favs', JSON.stringify(favoritos));
  }, [favoritos]);

  const notificar = (texto) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, texto }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const toggleFavorito = (producto) => {
    setFavoritos((prev) => {
      const existe = prev.some((f) => f.id === producto.id);
      if (existe) {
        notificar(`Quitado de favoritos: ${producto.nombre}`);
        return prev.filter((f) => f.id !== producto.id);
      }
      notificar(`Guardado en favoritos: ${producto.nombre}`);
      return [...prev, producto];
    });
  };

  const esFavorito = (id) => favoritos.some((f) => f.id === id);

  const agregarAlCarrito = (producto, cantidad = 1, abrirDrawer = true) => {
    setItems((prev) => {
      const existe = prev.find((item) => item.id === producto.id);
      if (existe) {
        const nuevaCant = Math.min(existe.cantidad + cantidad, producto.stock);
        return prev.map((item) =>
          item.id === producto.id ? { ...item, cantidad: nuevaCant } : item
        );
      }
      return [...prev, { ...producto, cantidad: Math.min(cantidad, producto.stock) }];
    });
    notificar(`Añadido al carrito: ${producto.nombre}`);
    if (abrirDrawer) setDrawerAbierto(true);
  };

  const actualizarCantidad = (id, cantidad) => {
    if (cantidad <= 0) {
      eliminarDelCarrito(id);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, cantidad: Math.min(cantidad, item.stock) } : item
      )
    );
  };

  const eliminarDelCarrito = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const vaciarCarrito = () => {
    setItems([]);
    setDescuentoPorcentaje(0);
  };

  const aplicarCupon = (codigo) => {
    if (codigo.trim().toUpperCase() === 'NOVA10') {
      setDescuentoPorcentaje(10);
      notificar('Cupón NOVA10 aplicado (10% de descuento)');
      return true;
    }
    return false;
  };

  const totalItems = items.reduce((acc, item) => acc + item.cantidad, 0);
  const subtotalBruto = items.reduce((acc, item) => acc + Number(item.precio) * item.cantidad, 0);
  const montoDescuento = Math.round(subtotalBruto * (descuentoPorcentaje / 100));
  const subtotal = subtotalBruto - montoDescuento;
  const iva = Math.round(subtotal * 0.19);
  const total = subtotal + iva;

  return (
    <CartContext.Provider
      value={{
        items,
        favoritos,
        drawerAbierto,
        setDrawerAbierto,
        busquedaGlobal,
        setBusquedaGlobal,
        descuentoPorcentaje,
        montoDescuento,
        aplicarCupon,
        totalItems,
        subtotalBruto,
        subtotal,
        iva,
        total,
        agregarAlCarrito,
        actualizarCantidad,
        eliminarDelCarrito,
        vaciarCarrito,
        toggleFavorito,
        esFavorito,
        notificar,
        toasts,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);