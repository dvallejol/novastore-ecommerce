//(Carrito Reactivo + Cálculo IVA 19%)
import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('novastore_cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('novastore_cart', JSON.stringify(items));
  }, [items]);

  const agregarAlCarrito = (producto, cantidad = 1) => {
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

  const vaciarCarrito = () => setItems([]);

  const totalItems = items.reduce((acc, item) => acc + item.cantidad, 0);
  const subtotal = items.reduce((acc, item) => acc + Number(item.precio) * item.cantidad, 0);
  const iva = Math.round(subtotal * 0.19);
  const total = subtotal + iva;

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        iva,
        total,
        agregarAlCarrito,
        actualizarCantidad,
        eliminarDelCarrito,
        vaciarCarrito,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);