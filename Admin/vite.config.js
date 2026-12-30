import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
const previewApi={name:'preview-api-status',configureServer(server){server.middlewares.use('/api',(req,res)=>{res.setHeader('Content-Type','application/json');res.statusCode=req.url?.includes('route=session')?200:503;res.end(JSON.stringify(req.url?.includes('route=session')?{mode:'preview',user:null}:{error:'The PHP/MySQL store API is not connected. Configure the backend to use this feature.'}))})}}
export default defineConfig(({mode})=>{const env=loadEnv(mode,process.cwd(),'');return {base:'/admin/', plugins:[react(),tailwindcss(),...(!env.VITE_API_PROXY?[previewApi]:[])], server:{proxy:{'/images':'http://localhost:5173',...(env.VITE_API_PROXY?{'/api':env.VITE_API_PROXY}:{})}},build:{rolldownOptions:{output:{codeSplitting:{groups:[{name:'catalog',test:/catalog\.json/},{name:'vendor',test:/node_modules/}]}}}}}})
