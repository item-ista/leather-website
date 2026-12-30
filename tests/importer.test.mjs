import test from 'node:test'
import assert from 'node:assert/strict'
import {load} from '../scripts/html.mjs'
test('reference parser extracts headings, nested attributes and list content without script text',()=>{const $=load('<main><h1>Test &amp; title</h1><article class="product"><a href="/jacket"><img src="/images/a.webp"></a><ul><li>Leather</li><li>Black</li></ul><script>ignored()</script></article></main>');$('script').remove();assert.equal($('h1').text(),'Test & title');assert.equal($('.product').find('a').attr('href'),'/jacket');assert.deepEqual($('li').map((_,n)=>$(n).text()).get(),['Leather','Black']);assert.equal($('article img').first().attr('src'),'/images/a.webp');assert.ok(!$('main').text().includes('ignored()'))})
