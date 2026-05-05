import React, { createContext, useContext, useState } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);

  const addToCart = (drug) => {
    setCart(prev => {
      const existing = prev.find(i => i.drug.id === drug.id);
      if (existing) {
        return prev.map(i =>
          i.drug.id === drug.id
            ? { ...i, quantity: Math.min(i.quantity + 1, drug.stock) }
            : i
        );
      }
      return [...prev, { drug, quantity: 1 }];
    });
  };

  const updateQty = (drugId, quantity) => {
    if (quantity < 1) return removeFromCart(drugId);
    setCart(prev => prev.map(i => i.drug.id === drugId ? { ...i, quantity } : i));
  };

  const removeFromCart = (drugId) => {
    setCart(prev => prev.filter(i => i.drug.id !== drugId));
  };

  const clearCart = () => setCart([]);

  const total = cart.reduce((sum, i) => sum + i.drug.discounted_price * i.quantity, 0);
  const itemCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, updateQty, removeFromCart, clearCart, total, itemCount }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
