import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();
  const [cart, setCart] = useState({ items: [], total_items: 0, subtotal: 0, product_subtotal: 0, food_subtotal: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart({ items: [], total_items: 0, subtotal: 0, product_subtotal: 0, food_subtotal: 0 });
      return;
    }
    setLoading(true);
    try {
      const { data } = await cartService.getCart();
      setCart(data);
    } catch {
      // silent fallback
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addProductToCart = async (productId, quantity = 1) => {
    if (!isAuthenticated) {
      addToast('Please log in to add items to your cart.', 'error');
      return false;
    }
    try {
      const { data } = await cartService.addItem({ item_type: 'product', product: productId, quantity });
      setCart(data);
      addToast('Product added to cart.', 'success');
      return true;
    } catch (err) {
      addToast(err.response?.data?.detail || err.response?.data?.non_field_errors?.[0] || 'Could not add product.', 'error');
      return false;
    }
  };

  const addFoodToCart = async (foodId, quantity = 1) => {
    if (!isAuthenticated) {
      addToast('Please log in to order food.', 'error');
      return false;
    }
    try {
      const { data } = await cartService.addItem({ item_type: 'food', food_item: foodId, quantity });
      setCart(data);
      addToast('Dish added to cart.', 'success');
      return true;
    } catch (err) {
      addToast(err.response?.data?.detail || err.response?.data?.non_field_errors?.[0] || 'Could not add dish.', 'error');
      return false;
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const { data } = await cartService.updateItem(itemId, quantity);
      setCart(data);
    } catch (err) {
      addToast(err.response?.data?.detail || 'Could not update quantity.', 'error');
    }
  };

  const removeItem = async (itemId) => {
    try {
      const { data } = await cartService.removeItem(itemId);
      setCart(data);
      addToast('Item removed from cart.', 'info');
    } catch {
      addToast('Could not remove item.', 'error');
    }
  };

  const clearCart = async () => {
    try {
      const { data } = await cartService.clearCart();
      setCart(data);
    } catch {
      // ignore
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        fetchCart,
        addProductToCart,
        addFoodToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
