import {mkdir,writeFile} from 'node:fs/promises'
const response=await fetch('https://primejackets.com/wp-content/woostify-local-fonts/poppins/pxiEyp8kv8JHgFVrJJfecg.woff2')
if(!response.ok)throw Error('Font download failed: '+response.status)
await mkdir('Frontend/public/fonts',{recursive:true})
await writeFile('Frontend/public/fonts/poppins-regular.woff2',Buffer.from(await response.arrayBuffer()))
await mkdir('Admin/public/fonts',{recursive:true})
await writeFile('Admin/public/fonts/poppins-regular.woff2',Buffer.from(await import('node:fs/promises').then(fs=>fs.readFile('Frontend/public/fonts/poppins-regular.woff2'))))
console.log('Poppins font downloaded for both apps.')
