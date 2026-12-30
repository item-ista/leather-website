import {mkdir,cp,readFile,writeFile,access} from 'node:fs/promises'
import path from 'node:path'
for(const f of ['Frontend/dist/index.html','Admin/dist/index.html','Database/schema.sql','Database/seed.sql'])await access(f)
const dest=path.resolve('release/hostinger')
await mkdir(dest,{recursive:true})
await cp('Frontend/dist',path.join(dest,'public_html'),{recursive:true})
await cp('Admin/dist',path.join(dest,'public_html/admin'),{recursive:true})
await cp('api',path.join(dest,'public_html/api'),{recursive:true,filter:src=>!src.endsWith('config.local.php')&&!src.includes('storage')})
await cp('Database/schema.sql',path.join(dest,'schema.sql'))
await cp('Database/seed.sql',path.join(dest,'seed.sql'))
await cp('Database/promote-admin.sql',path.join(dest,'promote-admin.sql'))
await writeFile(path.join(dest,'HOSTINGER.md'),(await readFile('HOSTINGER.md','utf8')).replaceAll('./Database/','./'))
await writeFile(path.join(dest,'DEPLOYMENT-NOTE.txt'),'Upload only public_html contents into Hostinger public_html. Import schema.sql then seed.sql in phpMyAdmin. Do NOT upload SQL files or this guide into the public web root. Configure api/config.local.php manually. Read HOSTINGER.md before going live.\n')
console.log('Hostinger package ready: '+dest)
