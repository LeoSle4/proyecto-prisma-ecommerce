import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { changeCart, reconcileCart, sanitizeSelection } from './cartState';
import { createVariantResolver, getProducts } from '../../feature/catalog/services/catalogService';

// Namespace exclusivo de la API: los IDs demo nunca se migran a PostgreSQL.
const STORAGE_KEY = 'prisma_store_api_cart_v2';
const CartContext = createContext(null);

function loadInitialCart() {
  try { return sanitizeSelection(JSON.parse(window.localStorage.getItem(STORAGE_KEY))); }
  catch { return []; }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadInitialCart);
  const currentItems = useRef(items);
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const pending = useRef(false);
  const generation = useRef(0);

  const commit = useCallback((next) => {
    currentItems.current = next;
    setItems(next);
  }, []);

  // Una operación a la vez; quitar/vaciar sigue disponible durante una petición.
  const synchronize = useCallback(async (operation) => {
    if (pending.current) return null;
    pending.current = true;
    const ticket = generation.current;
    setStatus('loading');
    setError('');
    try {
      const products = await getProducts();
      if (ticket !== generation.current) return null;
      const resolve = createVariantResolver(products);
      let next = reconcileCart(currentItems.current, resolve);
      if (operation) next = operation(next, resolve);
      commit(next);
      setStatus('ready');
      return next;
    } catch (failure) {
      if (ticket === generation.current) {
        setError(failure.message || 'No pudimos verificar tu carrito.');
        setStatus('error');
      }
      return null;
    } finally {
      pending.current = false;
    }
  }, [commit]);

  useEffect(() => { void synchronize(); }, [synchronize]);
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeSelection(items)));
    } catch { /* Sigue funcionando en memoria. */ }
  }, [items]);

  const refreshCart = useCallback(() => synchronize(), [synchronize]);
  const openCart = useCallback(() => {
    setIsOpen(true);
    void synchronize();
  }, [synchronize]);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const addItem = useCallback(async (id, quantity = 1) => {
    let added = false;
    const next = await synchronize((rows, resolve) => {
      const before = rows.find((row) => row.variantId === Number(id))?.quantity || 0;
      const result = changeCart(rows, id, quantity, resolve, 'add');
      added = (result.find((row) => row.variantId === Number(id))?.quantity || 0) > before;
      return result;
    });
    return Boolean(next && added);
  }, [synchronize]);
  const updateQuantity = useCallback((id, quantity) =>
    synchronize((rows, resolve) => rows.some((row) => row.variantId === Number(id))
      ? changeCart(rows, id, quantity, resolve) : rows), [synchronize]);
  const removeItem = useCallback((id) => {
    commit(currentItems.current.filter((item) => item.variantId !== Number(id)));
  }, [commit]);
  const clear = useCallback(() => {
    generation.current += 1;
    commit([]);
    setStatus('ready');
    setError('');
  }, [commit]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Number(items.reduce((sum, item) =>
    sum + (item.unavailable ? 0 : (item.salePrice || 0) * item.quantity), 0).toFixed(2));
  const canCheckout = status === 'ready' && items.length > 0 && items.every((item) => !item.unavailable);
  return <CartContext.Provider value={{
    items, isOpen, openCart, closeCart, addItem, updateQuantity, removeItem, clear,
    totalItems, subtotal, canCheckout, status, error, refreshCart,
  }}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart debe usarse dentro de un CartProvider');
  return context;
}
export { CartContext };
