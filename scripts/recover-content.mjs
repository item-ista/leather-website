import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {load} from './html.mjs'
import {makeStoreCopy} from './store-copy.mjs'
const file='Frontend/src/data/catalog.json',data=JSON.parse(await readFile(file,'utf8')),base='https://primejackets.com'
const clean=s=>(s||'').replace(/\s+/g,' ').trim()
const delay=()=>new Promise(r=>setTimeout(r,1800))
async function get(url){const r=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(`Import stopped: HTTP ${r.status}`);return r.text()}
try{
const $=load(await get(base+'/blog/'))
const urls=[...new Set($('article a').map((_,e)=>$(e).attr('href')).get())].filter(x=>x?.startsWith(base)&&!x.includes('#')).slice(0,9)
const blogs=[]
for(const url of urls){await delay();const $=load(await get(url));$('script,style,nav,footer').remove();const title=clean($('h1').first().text());const content=$('.entry-content,.elementor-widget-theme-post-content').first();const blocks=[];content.find('h2,h3,p,li').each((_,e)=>{const text=clean($(e).text());if(text.length>15)blocks.push({type:e.tagName==='li'?'p':e.tagName,text})});const im=$('article img,.elementor-widget-theme-post-featured-image img').first();const src=im.attr('data-src')||im.attr('src')||'';let image='';if(src&&!src.startsWith('data:')){const res=await fetch(src,{signal:AbortSignal.timeout(30000)});if(res.ok){const name='blog-'+new URL(src).pathname.split('/').pop();await writeFile('Frontend/public/images/'+name,Buffer.from(await res.arrayBuffer()));image='/images/'+name}}
if(title&&blocks.length)blogs.push({slug:new URL(url).pathname.replace(/^\/+|\/+$/g,''),title,blocks,image});console.log('Blog recovered:',title)}
if(blogs.length){data.blogs=blogs;makeStoreCopy(data);await writeFile(file,JSON.stringify(data,null,2))}
console.log('Recovered',blogs.length,'blog posts')
}catch(e){console.log(e.message);process.exitCode=1}
