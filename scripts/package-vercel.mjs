import { access, cp, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const storefront = path.join(root, 'Frontend/dist')
const admin = path.join(root, 'Admin/dist')

await access(path.join(storefront, 'index.html'))
await access(path.join(admin, 'index.html'))
await cp(admin, path.join(storefront, 'admin'), { recursive: true })
await access(path.join(storefront, 'admin/index.html'))
for (const entrypoint of ['index.html', 'admin/index.html']) {
  const html = await readFile(path.join(storefront, entrypoint), 'utf8')
  for (const match of html.matchAll(/(?:src|href)="(\/[^\"]+\.(?:js|css))"/g)) {
    await access(path.join(storefront, match[1].slice(1)))
  }
}
JSON.parse(await readFile(path.join(root, 'Frontend/vercel.json'), 'utf8'))
console.log('Vercel static bundle ready: storefront at / and administration at /admin/.')
console.log('Verified both entrypoints and their production JavaScript/CSS files.')
console.log('PHP/MySQL is not deployed by this script. Live accounts/orders require a configured external API proxy.')
