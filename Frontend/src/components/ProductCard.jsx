import { Heart, Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/Store'
export default function ProductCard({ product: p }) {
  const { format, wishlist, toggleWish } = useStore()
  return <article className="product-card"><div className="product-image"><Link to={`/${p.slug}`}><img src={p.image} alt={p.name} loading="lazy" width="400" height="400"/></Link><span className="sale-badge">Sale!</span><button className={`wish-button ${wishlist.includes(p.id) ? 'wished' : ''}`} aria-label={`${wishlist.includes(p.id) ? 'Remove from' : 'Add to'} wishlist: ${p.name}`} onClick={() => toggleWish(p.id)}><Heart size={18} fill={wishlist.includes(p.id) ? 'currentColor' : 'none'}/></button><Link className="quick-view" to={`/${p.slug}`}><Eye size={17}/> Select options</Link></div><Link to={`/${p.slug}`} className="product-name">{p.name}</Link><div className="rating" aria-label={`Rated ${p.rating} out of 5`}><span>★★★★★</span></div><div className="product-price">{p.originalPrice > p.price && <del>{format(p.originalPrice)}</del>}<strong>{format(p.price)}</strong></div><Link to={`/${p.slug}`} className="options-link">Select Options</Link></article>
}
