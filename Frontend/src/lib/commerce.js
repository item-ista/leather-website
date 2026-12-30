export const money = (value, currency = 'USD') => new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(value * ({ USD: 1, GBP: .79, EUR: .95, CAD: 1.39, AUD: 1.54 }[currency] || 1))
export const itemKey = (id, size, material) => `${id}:${size}:${material}`
export function cartTotals(items, products, coupon = '') {
  const lines = items.map(item => {
    const product = products.find(p => p.id === item.productId)
    if (!product) return null
    const price = Number(product.price) + (item.size === 'Custom Size' ? 20 : 0)
    return { ...item, product, price, total: price * item.quantity }
  }).filter(Boolean)
  const subtotal = Math.round(lines.reduce((sum, l) => sum + l.total, 0) * 100) / 100
  const discount = coupon.toUpperCase() === 'XMAS10' && subtotal > 150 ? 10 : 0
  return { lines, subtotal, discount, shipping: 0, total: Math.round((subtotal - discount) * 100) / 100 }
}
export function addCartItem(items, item, stock = 30) {
  const previous = items.find(i => i.key === item.key)
  const quantity = Math.min(Math.max(1, stock), (previous?.quantity || 0) + item.quantity)
  return previous ? items.map(i => i.key === item.key ? { ...i, quantity } : i) : [...items, { ...item, quantity }]
}
