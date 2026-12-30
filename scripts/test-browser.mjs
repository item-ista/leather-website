import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
const browser=await chromium.launch({channel:'chrome',headless:true})
const data=JSON.parse(await readFile('Frontend/src/data/catalog.json','utf8'))
const url='http://localhost:5173',admin='http://localhost:5174/admin/'
const page=await browser.newPage({viewport:{width:1440,height:1000}})
const errors=[];page.on('pageerror',e=>errors.push(e.message))
try{
await mkdir('test-results',{recursive:true})
await page.goto(url);await page.getByRole('heading',{name:'Our Best-Selling Leather Jackets'}).waitFor()
await page.locator('img').evaluateAll(images=>{images.forEach(i=>i.loading='eager')});await page.waitForFunction(()=>[...document.images].every(i=>i.complete));assert.equal(await page.locator('img').evaluateAll(images=>images.some(i=>!i.naturalWidth)),false)
await page.screenshot({path:'test-results/home-desktop.png',fullPage:true})
assert.equal(await page.locator('.product-card').count(),12)
await page.getByRole('button',{name:'Mens',exact:true}).click();assert.ok(await page.getByRole('link',{name:'View All Mens Jackets',exact:true}).isVisible())
await page.getByRole('link',{name:'View All Mens Jackets',exact:true}).click();await page.locator('.collection-products').waitFor();assert.equal(await page.locator('.product-card').count(),16)
await page.getByRole('combobox',{name:'Sort products'}).selectOption('price')
assert.ok(page.url().includes('sort=price'))
await page.getByRole('button',{name:'2',exact:true}).click();assert.ok(page.url().includes('page=2'))
await page.goto(url+'/'+data.products[0].slug);await page.getByRole('button',{name:'Add to cart',exact:true}).click();await page.getByRole('alert').filter({hasText:'Please select a size'}).waitFor()
await page.getByRole('button',{name:'Size Guide',exact:true}).click();await page.getByRole('dialog',{name:'Size Guide'}).waitFor();await page.getByRole('button',{name:'Close dialog'}).click()
await page.getByRole('button',{name:'M',exact:true}).click();await page.getByRole('button',{name:'Add to cart',exact:true}).click();await page.getByRole('dialog',{name:/Shopping Bag/}).waitFor()
await page.getByRole('link',{name:'View cart',exact:true}).click();await page.getByRole('heading',{name:'Shopping Cart',exact:true}).waitFor()
await page.getByRole('textbox',{name:'Coupon code'}).fill('XMAS10');await page.getByRole('button',{name:'Apply coupon'}).click();await page.getByRole('status').filter({hasText:'Coupon applied'}).waitFor()
assert.ok((await page.locator('.grand-total').innerText()).includes('$179.00'))
await page.reload();await page.locator('.cart-row').waitFor();assert.equal(await page.locator('.cart-row').count(),1)
await page.getByRole('link',{name:'Proceed to checkout'}).click();await page.getByRole('heading',{name:'Checkout',exact:true}).waitFor()
for(const [name,value]of Object.entries({firstName:'Test',lastName:'Customer',address:'123 Test Street',city:'St Petersburg',state:'Florida',postcode:'33702',phone:'+15555550123',email:'test@example.com'}))await page.locator(`input[name="${name}"]`).fill(value)
await page.locator('input[name="terms"]').check();await page.getByRole('button',{name:'Preview order',exact:true}).click();await page.getByRole('heading',{name:'Order preview ready'}).waitFor();assert.ok((await page.locator('main').innerText()).includes('No real order has been placed'))
console.log('PASS: desktop navigation, pagination, product selection, size guide, cart persistence, coupon and checkout preview')
await page.goto(url+'/my-account');await page.locator('input[name="login"]').fill('test@example.com');await page.locator('.auth-section').first().locator('input[name="password"]').fill('Example-password-123');await page.getByRole('button',{name:'Log in',exact:true}).click();await page.getByRole('alert').filter({hasText:'No credentials are saved'}).waitFor()
await page.goto(url+'/my-account/lost-password');await page.getByRole('heading',{name:'Lost your password?',exact:true}).waitFor()
await page.goto(url+'/order-tracking');await page.getByRole('heading',{name:'Track Your Order'}).waitFor()
await page.goto(url+'/contact-us');await page.getByRole('heading',{name:'Contact Us',exact:true}).waitFor()
for(const route of ['/terms-and-condition','/privacy-policy','/our-story','/blog','/this-page-does-not-exist']){await page.goto(url+route);await page.locator('main h1').first().waitFor()}
for(const post of data.blogs){await page.goto(url+'/'+post.slug);assert.equal(await page.locator('main h1').innerText(),post.title)}
await page.goto(url+'/mens-leathers-jacket/page/2');await page.locator('.collection-products').waitFor();assert.ok((await page.locator('.collection-toolbar p').innerText()).includes('17–32'))
await page.goto(url+'/?s=Arthur');await page.locator('.collection-products').waitFor();assert.ok(await page.locator('.product-card').count()>0)
console.log('PASS: account, password recovery, tracking, contact, policies, blog and 404 routes')
await page.setViewportSize({width:390,height:844});await page.goto(url);await page.getByRole('button',{name:'Open menu'}).click();await page.getByRole('dialog',{name:'Menu'}).waitFor();await page.locator('.mobile-drawer details').first().locator('summary').click();await page.locator('.mobile-drawer').getByRole('link',{name:'View All Mens Jackets',exact:true}).click();await page.getByRole('button',{name:'Filters',exact:true}).click();await page.locator('.filters-open').waitFor();await page.getByRole('button',{name:/Show \d+ products/}).click()
for(const route of ['/',`/${data.products[0].slug}`,'/mens-leathers-jacket','/cart','/checkout','/my-account','/contact-us']){await page.goto(url+route);await page.locator('main').waitFor();const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert.equal(overflow,false,'Horizontal overflow on '+route)}
await page.goto(url);await page.locator('img').evaluateAll(images=>{images.forEach(i=>i.loading='eager')});await page.waitForFunction(()=>[...document.images].every(i=>i.complete));await page.screenshot({path:'test-results/home-mobile.png',fullPage:true})
console.log('PASS: mobile navigation, filters and responsive layout')
await page.setViewportSize({width:1440,height:1000});await page.goto(admin);await page.getByRole('button',{name:'Open read-only preview'}).click();await page.getByRole('heading',{name:'Store overview'}).waitFor();await page.screenshot({path:'test-results/admin-desktop.png',fullPage:true})
await page.getByRole('link',{name:'Products',exact:true}).click();await page.getByRole('textbox',{name:'Search products'}).fill('Arthur');assert.equal(await page.locator('.products-table tbody tr').count(),1);await page.getByRole('button',{name:'Edit',exact:true}).click();await page.getByRole('dialog',{name:'Edit product'}).waitFor();assert.ok(await page.getByRole('button',{name:'Save product'}).isDisabled());await page.getByRole('button',{name:'Close dialog'}).click()
for(const name of ['Orders','Customers','Messages','Reviews','Settings']){await page.getByRole('link',{name,exact:true}).click();await page.locator('main h1').waitFor()}
await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false)
console.log('PASS: admin preview, product search, read-only protection and management routes')
assert.deepEqual(errors,[])
console.log('Browser checks passed with no uncaught JavaScript errors.')
}finally{await browser.close()}
