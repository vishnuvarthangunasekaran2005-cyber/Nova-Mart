import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { wishlistService } from '../services/wishlistService';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (!user) { setWishlist([]); return; }
    try {
      setLoading(true);
      const { data } = await wishlistService.getWishlist();
      setWishlist(data.items || []);
    } catch {
      /* silent */
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const toggleWishlist = async (productId) => {
    const isInWishlist = wishlist.some(
      (item) => (item._id || item) === productId || item?.product?._id === productId
    );
    if (isInWishlist) {
      await wishlistService.removeFromWishlist(productId);
      setWishlist((prev) =>
        prev.filter((item) => item?.product?._id !== productId && item !== productId)
      );
    } else {
      const { data } = await wishlistService.addToWishlist(productId);
      setWishlist(data.items || []);
    }
  };

  const isWishlisted = (productId) =>
    wishlist.some((item) => item?.product?._id === productId || item === productId);

  return (
    <WishlistContext.Provider value={{ wishlist, loading, toggleWishlist, isWishlisted, fetchWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within WishlistProvider');
  return context;
}
