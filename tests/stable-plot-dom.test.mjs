import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
const exports={};
new Function('exports',ts.transpileModule(readFileSync(new URL('../src/app/practice/stable-plot-dom.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(exports);
const {StablePlotDom}=exports;
class Root{
 elements=new Map();
 writes=0;
 set innerHTML(markup){this.elements.clear();for(const selector of markup.split(' ').filter(Boolean))this.elements.set(selector,new Element(this,selector));}
 querySelector(selector){return this.elements.get(selector)??null;}
}
class Element{
 constructor(root,selector){this.root=root;this.selector=selector;}
 set innerHTML(markup){this.markup=markup;this.root.writes++;}
 replaceWith(prior){this.root.elements.set(this.selector,prior);}
}
const plot=(selector,markup)=>({selector,markup});
test('reuses exact unchanged plots independently when controls/table markup changes',()=>{
 const root=new Root(),dom=new StablePlotDom(root);
 dom.render('.year .detail',[plot('.year','year'),plot('.detail','detail')]);
 const year=root.querySelector('.year'),detail=root.querySelector('.detail');
 assert.equal(root.writes,2);
 dom.render('.year .detail',[plot('.year','year'),plot('.detail','changed')]);
 assert.equal(root.querySelector('.year'),year);assert.notEqual(root.querySelector('.detail'),detail);assert.equal(root.writes,3);
 const changed=root.querySelector('.detail');
 dom.render('.year .detail',[plot('.year','year'),plot('.detail','changed')]);
 assert.equal(root.querySelector('.year'),year);assert.equal(root.querySelector('.detail'),changed);assert.equal(root.writes,3);
});
test('resize updates only changed plot markup; invalidated or externally replaced slots render again',()=>{
 const root=new Root(),dom=new StablePlotDom(root);
 dom.render('.plot',[plot('.plot','a')]);const a=root.querySelector('.plot');
 dom.update('.plot','a');assert.equal(root.writes,1);
 dom.update('.plot','b');assert.equal(root.querySelector('.plot'),a);assert.equal(root.writes,2);
 dom.update('.plot','b');assert.equal(root.writes,2);
 root.innerHTML='.plot';dom.update('.plot','b');assert.notEqual(root.querySelector('.plot'),a);assert.equal(root.writes,3);
 dom.render('',[]);dom.render('.plot',[plot('.plot','b')]);assert.equal(root.writes,4);
});
