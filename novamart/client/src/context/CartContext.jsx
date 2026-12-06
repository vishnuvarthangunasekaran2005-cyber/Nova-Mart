import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], total: 0, itemCount: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!user) {
      setCart({ items: [], total: 0, itemCount: 0 });
      return;
    }
    try {
      setLoading(true);
      const { data } = await cartService.getCart();
      setCart(data.cart || { items: [], total: 0, itemCount: 0 });
    } catch {
      /* silent */
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId, quantity = 1, variant = null) => {
    const { data } = await cartService.addToCart(productId, quantity, variant);
    setCart(data.cart);
    return data;
  };

  const updateItem = async (itemId, quantity) => {
    const { data } = await cartService.updateCartItem(itemId, quantity);
    setCart(data.cart);
  };

  const removeItem = async (itemId) => {
    const { data } = await cartService.removeCartItem(itemId);
    setCart(data.cart);
  };

  const clearCart = async () => {
    await cartService.clearCart();
    setCart({ items: [], total: 0, itemCount: 0 });
  };

  const refreshCart = fetchCart;

  return (
    <CartContext.Provider value={{ cart, loading, addToCart, updateItem, removeItem, clearCart, refreshCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
