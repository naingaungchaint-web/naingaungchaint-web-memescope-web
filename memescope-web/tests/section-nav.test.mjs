import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const src=await readFile(new URL('../src/sectionNav.ts',import.meta.url),'utf8');
const code=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022}}).outputText;
const {currentSection}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const sections=[{id:'watch',top:190},{id:'scanner',top:-1000},{id:'wallet',top:88}];
test('sticky section chooses last heading above nav line independent of supplied order',()=>{assert.equal(currentSection(sections,100),'wallet');assert.equal(currentSection(sections,200),'watch');assert.equal(currentSection(sections,10),'scanner');});
test('first section before content and final section when bottom reached',()=>{assert.equal(currentSection([{id:'a',top:200},{id:'b',top:400}],100),'a');assert.equal(currentSection(sections,10,true),'watch');assert.equal(currentSection([],100),'');});

test('compact sticky navigation retains linked active tabs without redundant header controls',async()=>{const component=await readFile(new URL('../src/SectionNavigation.tsx',import.meta.url),'utf8');assert.match(component,/className="section-links"/);assert.match(component,/aria-current=\{x\.id===current\.id\?'location':undefined\}/);assert.doesNotMatch(component,/className="section-current"|className="section-jump"|<select\b/);});
