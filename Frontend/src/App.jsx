import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation, useParams, Navigate } from 'react-router-dom'
import { StoreProvider, useStore } from './context/Store'
import Layout from './components/Layout'
import Home from './pages/Home'
import Collection from './pages/Collection'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Checkout,{OrderReceived} from './pages/Checkout'
import Account,{PasswordReset} from './pages/Account'
import {Content,Contact,Tracking,Blog,SizeGuide,NotFound} from './pages/Content'
function DynamicPage(){const {slug}=useParams(),{catalog,products}=useStore();const category=catalog.categories.find(c=>c.slug===slug);const product=products.find(p=>p.slug===slug);const post=catalog.blogs.find(b=>b.slug===slug||b.slug===`blog/${slug}`);const page=catalog.pages.find(p=>p.slug===slug);useEffect(()=>{document.title=`${category?.title||product?.name||post?.title||page?.title||'Page not found'} - Prime Jackets`},[slug,category,product,post,page]);return category?<Collection category={category}/>:product?<Product product={product}/>:post?<Blog post={post}/>:page?<Content page={page}/>:<NotFound/>}
function Title(){const location=useLocation();useEffect(()=>{if(location.pathname==='/')document.title='Leather Jackets - Shirts, Hoodies and Trench Leather Coats';else document.title=`${location.pathname.split('/').filter(Boolean).map(s=>s.replaceAll('-',' ')).join(' · ')} - Prime Jackets`},[location.pathname]);return null}
function HomeOrSearch(){return new URLSearchParams(useLocation().search).has('s')?<Collection/>:<Home/>}
export default function App(){return <BrowserRouter><StoreProvider><Title/><Routes>
  <Route element={<Layout/>}>
    <Route index element={<HomeOrSearch/>}/>
    <Route path="shop" element={<Collection/>}/>
    <Route path="wishlist" element={<Collection wishlistOnly/>}/>
    <Route path="cart" element={<Cart/>}/>
    <Route path="checkout" element={<Checkout/>}/>
    <Route path="order-received" element={<OrderReceived/>}/>
    <Route path="checkout/order-received/:id" element={<OrderReceived/>}/>
    <Route path="my-account/lost-password" element={<PasswordReset/>}/>
    <Route path="my-account/reset-password" element={<PasswordReset/>}/>
    <Route path="my-account/*" element={<Account/>}/>
    <Route path="login" element={<Navigate to="/my-account" replace/>}/>
    <Route path="sign-in" element={<Navigate to="/my-account" replace/>}/>
    <Route path="register" element={<Navigate to="/my-account" replace/>}/>
    <Route path="signup" element={<Navigate to="/my-account" replace/>}/>
    <Route path="contact-us" element={<Contact/>}/>
    <Route path="request-call-back" element={<Contact callback/>}/>
    <Route path="order-tracking" element={<Tracking/>}/>
    <Route path="size-guide" element={<SizeGuide/>}/>
    <Route path="blog" element={<Blog/>}/>
    <Route path="blog/:slug" element={<DynamicPage/>}/>
    <Route path=":slug/page/:page" element={<DynamicPage/>}/>
    <Route path=":slug" element={<DynamicPage/>}/>
    <Route path="*" element={<NotFound/>}/>
  </Route>
</Routes></StoreProvider></BrowserRouter>}
