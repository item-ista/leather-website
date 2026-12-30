import { createContext, useContext, useEffect, useState } from 'react'
import catalog from '../data/catalog.json'
import { addCartItem, cartTotals, itemKey, money } from '../lib/commerce'
import { request } from '../lib/api'
const Context = createContext(null)
function read(key, fallback) { try { return JSON.parse(localStorage.getItem(`pj:${key}`)) ?? fallback } catch { return fallback } }
export function StoreProvider({ children }) {
  const [products, setProducts] = useState(catalog.products)
  const [cart, setCart] = useState(() => read('cart', []))
  const [wishlist, setWishlist] = useState(() => read('wishlist', []))
  const [currency, setCurrency] = useState(() => read('currency', 'USD'))
  const [coupon, setCoupon] = useState(() => read('coupon', ''))
  const [user, setUser] = useState(null)
  const [online, setOnline] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState('')
  useEffect(() => { let active = true; request('session').then(s => { if (!active || s.mode === 'preview') return; setOnline(true); setUser(s.user); return request('catalog') }).then(data => { if (active && Array.isArray(data?.products)) setProducts(data.products) }).catch(() => {}); return () => { active = false } }, [])
  useEffect(() => { localStorage.setItem('pj:cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { localStorage.setItem('pj:wishlist', JSON.stringify(wishlist)) }, [wishlist])
  useEffect(() => { localStorage.setItem('pj:currency', JSON.stringify(currency)) }, [currency])
  useEffect(() => { localStorage.setItem('pj:coupon', JSON.stringify(coupon)) }, [coupon])
  useEffect(() => { if (toast) { const timer = setTimeout(() => setToast(''), 4000); return () => clearTimeout(timer) } }, [toast])
  const notify = message => setToast(message)
  const addItem = (p, size, quantity = 1, measurements = '') => { setCart(items => addCartItem(items, { key: itemKey(p.id, size, p.material), productId: p.id, size, material: p.material, quantity, measurements }, p.stock)); setCartOpen(true) }
  const setQuantity = (key, quantity) => setCart(items => items.map(item => item.key === key ? { ...item, quantity: Math.max(1, Math.min(products.find(p => p.id === item.productId)?.stock || 30, quantity)) } : item))
  const removeItem = key => setCart(items => items.filter(i => i.key !== key))
  const toggleWish = id => setWishlist(items => items.includes(id) ? items.filter(x => x !== id) : [...items, id])
  const logout = async () => { try { await request('logout', { method: 'POST' }); setUser(null); notify('You have been signed out.') } catch (e) { notify(e.message) } }
  return <Context.Provider value={{ catalog, products, cart, setCart, wishlist, toggleWish, currency, setCurrency, format: n => money(n, currency), coupon, setCoupon, totals: cartTotals(cart, products, coupon), user, setUser, online, addItem, setQuantity, removeItem, cartOpen, setCartOpen, notify, logout }}>{children}{toast && <div role="status" className="toast">{toast}</div>}</Context.Provider>
}
export const useStore = () => useContext(Context)
