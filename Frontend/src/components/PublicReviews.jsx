import {useEffect,useState} from 'react'
import {useStore} from '../context/Store'
import {request} from '../lib/api'
export default function PublicReviews({productId}){
  const {online}=useStore(),[reviews,setReviews]=useState([])
  useEffect(()=>{let active=true;setReviews([]);if(online)request(`reviews/${productId}`).then(r=>{if(active)setReviews(r.reviews||[])}).catch(()=>{});return()=>{active=false}},[productId,online])
  return <div className="public-reviews">{reviews.map(r=><article key={r.id}><div className="rating" aria-label={`${r.rating} stars`}>{'★'.repeat(r.rating)}</div><strong>{r.name}</strong><small>{new Date(r.created_at).toLocaleDateString()}</small><p>{r.review}</p></article>)}</div>
}
