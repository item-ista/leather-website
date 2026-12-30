import {readFile,writeFile} from 'node:fs/promises'
import {makeStoreCopy} from './store-copy.mjs'
const file='Frontend/src/data/catalog.json'
const data=makeStoreCopy(JSON.parse(await readFile(file,'utf8')))
await writeFile(file,JSON.stringify(data,null,2))
console.log('Original storefront copy prepared; reference product facts and visual assets retained.')
