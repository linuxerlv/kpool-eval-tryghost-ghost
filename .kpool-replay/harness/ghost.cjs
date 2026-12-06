const path=require('node:path');
const {bundle}=require('./bundle.cjs');
const {JSDOM}=require('jsdom');
(async()=>{
const {render,LexicalHTMLRenderer}=await bundle("export {render} from './koenig/kg-markdown-html-renderer/src/index.ts'; export {default as LexicalHTMLRenderer} from './koenig/kg-lexical-html-renderer/src/LexicalHTMLRenderer.ts';",{
 aliases:{'@tryghost/kg-utils':path.join(process.env.GRADE_SOURCE,'koenig/kg-utils/src/index.ts')}
});
const dom=new JSDOM();const lexical=new LexicalHTMLRenderer({dom,onError(e){throw e;}});
const toId=html=>JSDOM.fragment(html).querySelector('h2')?.id;
function documentFor(text){return {root:{children:[{children:[{detail:0,format:0,mode:'normal',style:'',text,type:'text',version:1}],direction:'ltr',format:'',indent:0,type:'heading',version:1,tag:'h2'}],direction:'ltr',format:'',indent:0,type:'root',version:1}};}
const cases=[
 ['ordinary heading','Setup Linux','setup-linux'],
 ['single literal separator','a-b','a-b'],
 ['spaced separator','Setup - Linux','setup-linux'],
 ['dotted text and separator','node.js - intro','nodejs-intro'],
 ['multiple literal separators','a--b','a-b'],
 ['adjacent outside whitespace','x -y','x-y'],
 ['legacy markdown','a--b','ab',{ghostVersion:'3.0',type:'markdown'}]
];
const results=[];
for(const [test,input,expected,options] of cases){
 const markdown=render('## '+input,options);
 const actual={markdown:toId(markdown)};
 if(!options){actual.lexical=toId(await lexical.render(JSON.stringify(documentFor(input))));}
 results.push({test,input,expected,actual,pass:Object.values(actual).every(id=>id===expected)});
}
console.log(JSON.stringify({results},null,2));
process.exitCode=Number(results.some(x=>!x.pass));
})().catch(e=>{console.error(e);process.exitCode=2;});
