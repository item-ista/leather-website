import PHPParser from 'php-parser'
import {readdir,readFile} from 'node:fs/promises'
const parser=new PHPParser({parser:{extractDoc:true,phpVersion:'8.4'},ast:{withPositions:true}})
for(const file of (await readdir('api')).filter(f=>f.endsWith('.php'))){parser.parseCode(await readFile('api/'+file,'utf8'),file);console.log('PHP parsed:',file)}
console.log('Static PHP syntax validation passed. A PHP/MySQL runtime is still required for integration testing.')
