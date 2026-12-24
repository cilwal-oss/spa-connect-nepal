import { createContext, useContext, useEffect, useState } from "react";

const CartCtx = createContext(null);
const KEY = "scn_cart_v1";

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(items)); }, [items]);

  const add = (p, qty = 1) => setItems((cur) => {
    const found = cur.find((i) => i.id === p.id);
    if (found) return cur.map((i) => (i.id === p.id ? { ...i, qty: Math.min(100, i.qty + qty) } : i));
    return [...cur, { id: p.id, slug: p.slug, name: p.name, price_npr: p.price_npr, image: p.image, qty }];
  });
  const setQty = (id, qty) => setItems((cur) => cur.map((i) => (i.id === id ? { ...i, qty: Math.max(1, Math.min(100, qty)) } : i)));
  const remove = (id) => setItems((cur) => cur.filter((i) => i.id !== id));
  const clear = () => setItems([]);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.qty * i.price_npr, 0);

  return <CartCtx.Provider value={{ items, add, setQty, remove, clear, count, total }}>{children}</CartCtx.Provider>;
}

export const useCart = () => useContext(CartCtx);
