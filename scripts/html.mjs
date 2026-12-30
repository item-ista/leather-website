// Small read-only HTML extraction adapter using public, patched parser APIs.
import {parseDocument} from 'htmlparser2'
import {selectAll} from 'css-select'
import {textContent,removeElement} from 'domutils'
export function load(html){
  const document=parseDocument(html,{decodeEntities:true})
  class Selection{
    constructor(nodes=[]){this.nodes=[...new Set(nodes.filter(Boolean))];this.length=this.nodes.length}
    [Symbol.iterator](){return this.nodes[Symbol.iterator]()}
    attr(name){return this.nodes[0]?.attribs?.[name]}
    text(){return textContent(this.nodes)}
    first(){return new Selection(this.nodes.slice(0,1))}
    find(selector){return new Selection(this.nodes.flatMap(n=>selectAll(selector,n.children||[])))}
    each(fn){this.nodes.forEach((node,index)=>fn(index,node));return this}
    map(fn){const values=this.nodes.map((node,index)=>fn(index,node)).flat().filter(v=>v!=null);return {get:index=>index===undefined?values:values[index]}}
    get(index){return index===undefined?this.nodes:this.nodes[index]}
    remove(){this.nodes.forEach(removeElement);return this}
  }
  return function $(selector){if(typeof selector==='string')return new Selection(selectAll(selector,document.children));return new Selection(Array.isArray(selector)?selector:[selector])}
}
