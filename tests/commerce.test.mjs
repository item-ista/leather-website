import test from 'node:test'
import assert from 'node:assert/strict'
import {cartTotals,addCartItem,itemKey,money} from '../Frontend/src/lib/commerce.js'
const products=[{id:1,price:189,stock:5},{id:2,price:149,stock:10}]
const item=(id,size='M',quantity=1)=>({key:itemKey(id,size,'Real leather'),productId:id,size,material:'Real leather',quantity})
test('XMAS10 applies only above $150 and prices come from the catalog',()=>{assert.equal(cartTotals([item(1)],products,'XMAS10').total,179);assert.equal(cartTotals([item(2)],products,'XMAS10').discount,0);assert.equal(cartTotals([item(1)],products,'INVALID').total,189);assert.equal(cartTotals([item(1)],products.map(p=>({...p,price:150})),'XMAS10').discount,0);assert.equal(cartTotals([{...item(1),price:1}],products).total,189)})
test('different sizes are separate cart lines while repeated variants merge',()=>{let items=addCartItem([],item(1),5);items=addCartItem(items,item(1),5);items=addCartItem(items,item(1,'L'),5);assert.equal(items.length,2);assert.equal(items[0].quantity,2);assert.equal(items[1].quantity,1)})
test('quantity is capped by available stock',()=>{const result=addCartItem([item(1,'M',4)],item(1,'M',4),5);assert.equal(result[0].quantity,5)})
test('custom size surcharge and coupons compose correctly',()=>{const totals=cartTotals([item(1,'Custom Size',2)],products,'XMAS10');assert.equal(totals.subtotal,418);assert.equal(totals.total,408);assert.equal(totals.lines[0].price,209)})
test('removed catalog entries cannot contribute to totals',()=>{const totals=cartTotals([item(999)],products);assert.equal(totals.total,0);assert.equal(totals.lines.length,0)})
test('currency conversion is presentation only',()=>{assert.equal(money(100,'USD'),'$100.00');assert.equal(money(100,'GBP'),'£79.00');assert.equal(cartTotals([item(1)],products).total,189)})
