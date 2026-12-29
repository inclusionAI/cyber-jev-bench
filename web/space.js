(()=>{
'use strict';
// Route exclusively by a bounded, allowlisted fragment. The document's query is never read.
const sections=new Set(['ranking','results','frontier','compare','domains','scoring','inside','updates']);
const fields={
 lang:/^(en|zh)$/,modality:/^(text|vision)$/,theme:/^(light|dark)$/,metric:/^(custom|public)$/,
 size:/^(tiny|small|medium|large|leaders)$/,sizeModel:/^[\w-]{1,128}$/,challenger:/^[\w-]{1,128}$/,
 modelA:/^[a-z0-9][a-z0-9-]{0,127}$/,modelB:/^[a-z0-9][a-z0-9-]{0,127}$/,
 mix:/^\d{1,3}$/,weights:/^[\d.,]{1,128}$/
};
function readRoute(hash) {
  const [key,raw='']=hash.slice(1).split('?',2);
  const model=key.match(/^models\/(text|vision)\/([\w-]{1,128})\.html$/);
  const name=model||sections.has(key)?key:'ranking';
  const opts=new URLSearchParams();
  for(const [k,pattern] of Object.entries(fields)){
    const match=raw.match(new RegExp('(?:^|&)'+k+'=([a-zA-Z0-9_.,%-]{1,384})(?:&|$)'));
    if(!match)continue;
    const v=match[1].replace(/%2C/gi,',');
    if(pattern.test(v))opts.set(k,v);
  }
  if(model)opts.set('modality',model[1]);
  return {name,mode:model?.[1],id:model?.[2],opts,hash:'#'+name+(opts.size?'?'+opts:'')};
}
const pageTemplates={home:document.querySelector('#homeTemplate'),model:document.querySelector('#modelTemplate')};
const nativeRAF=window.requestAnimationFrame.bind(window);
let app,active,lastPath,serial=0;
const memory=new Map();
function mount(page,snapshot){
  const life=new AbortController();
  const cleanups=[];
  const alive=fn=>(...args)=>{if(!life.signal.aborted)return fn(...args)};
  const requestAnimationFrame=fn=>nativeRAF(alive(fn));
  const setTimeout=(fn,ms,...args)=>window.setTimeout(alive(fn),ms,...args);
  function listen(target,type,fn,options){
    const settings=typeof options==='boolean'?{capture:options}:{...options};
    if(settings.signal){
      if(AbortSignal.any)settings.signal=AbortSignal.any([settings.signal,life.signal]);
      else life.signal.addEventListener('abort',()=>target.removeEventListener(type,fn,settings));
    }
    else settings.signal=life.signal;
    target.addEventListener(type,fn,settings);
  }
  const scoped=Base=>class extends Base{
    constructor(fn){super(alive(fn));cleanups.push(()=>this.disconnect())}
  };
  const ResizeObserver=scoped(window.ResizeObserver);
  const IntersectionObserver=scoped(window.IntersectionObserver);
  document.getElementById('homeStyle').media=page.id?'not all':'all';
  document.getElementById('modelStyle').media=page.id?'all':'not all';
  if(page.id){
    document.body.dataset.mode=page.mode;
    document.body.dataset.model=page.id;
  }else{
    delete document.body.dataset.mode;delete document.body.dataset.model;
  }
  document.body.replaceChildren(pageTemplates[page.id?'model':'home'].content.cloneNode(true));
  const urlQ=page.opts;
  let renderProfile,renderDuel;
  const profilePath=(mode,id,q)=>'#models/'+mode+'/'+encodeURIComponent(id)+'.html?'+q;
  const boardPath=(section,q)=>'#'+section+'?'+q;
  const visitUpdates=()=>navigate(homeUrl('updates'));
  const showUpdates=()=>active.name==='updates';
  function syncView(section){
    const next=readRoute('#'+(section||active.name)+'?'+viewQuery(active.opts));
    if(next.hash===lastPath)return;
    history.replaceState(history.state,'',location.pathname+next.hash);
    active=next;
    lastPath=next.hash;
    const seq=history.state?.cjb;
    if(memory.has(seq))memory.set(seq,app.snapshot());
  }
  // __SITE_CODE__
  if(!page.id&&snapshot?.board){
    const saved=snapshot.board;
    state.sort=saved.sort;state.desc=saved.desc;
    state.pairs=saved.pairs;
    state.leaders=saved.leaders;state.min=saved.min;state.max=saved.max;
    mix.ref=saved.ref;mix.expanded=saved.expanded;
    $('query').value=saved.query;
    details.ranks=saved.ranks;
    renderHome();
    const reel=document.querySelector('.chartWindow');
    if(reel)reel.scrollLeft=saved.scroll;
    $('scorebox').scrollTop=saved.tableY;$('scorebox').scrollLeft=saved.tableX;
  }
  return {
    stop(){life.abort();for(const dispose of cleanups)dispose();document.getAnimations().forEach(a=>a.cancel())},
    snapshot(){
      const board=isProfile?null:{sort:state.sort,desc:state.desc,pairs:structuredClone(state.pairs),min:state.min,max:state.max,
         leaders:state.leaders,ref:mix.ref,expanded:mix.expanded,query:$('query').value,ranks:details.ranks,
         scroll:document.querySelector('.chartWindow')?.scrollLeft||0,tableY:$('scorebox').scrollTop,tableX:$('scorebox').scrollLeft};
      return {board,y:window.scrollY,hash:'#'+active.name+'?'+viewQuery(active.opts)};
    },
    scroll(section,y){
      const place=()=>{
        if(Number.isFinite(y))window.scrollTo({top:y,behavior:'instant'});
        else if(page.id||section==='ranking'||section==='updates')window.scrollTo({top:0,behavior:'instant'});
        else document.getElementById(section)?.scrollIntoView({behavior:'instant'});
      };
      place();requestAnimationFrame(place);
    }
  };
}
function display(route,snapshot){
  app?.stop();
  active=route;app=mount(route,snapshot);
  app.scroll(route.name,snapshot?.y);
}
function remember(){
  const item=app.snapshot();
  const seq=++serial;
  memory.set(seq,item);
  if(memory.size>48)memory.delete(memory.keys().next().value);
  history.replaceState({cjb:seq},'',location.pathname+readRoute(item.hash).hash);
}
function navigate(hash){
  const page=readRoute(hash);
  const here=!active.id&&!page.id&&!page.opts.size&&page.name!=='updates';
  const snapshot=app.snapshot();
  if(here){
    const opts=readRoute(snapshot.hash).opts;
    const dest=readRoute('#'+page.name+'?'+opts);
    if(active.name!==page.name){
      remember();history.pushState(null,'',location.pathname+dest.hash);
    }else history.replaceState(null,'',location.pathname+dest.hash);
    active=dest;
    lastPath=dest.hash;
    document.getElementById(page.name)?.scrollIntoView({block:'start'});
    return;
  }
  remember();
  history.pushState(null,'',location.pathname+page.hash);
  lastPath=page.hash;
  display(page);
}
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href^="#"]');if(!a||a.target)return;
  e.preventDefault();const route=a.getAttribute('href');queueMicrotask(()=>navigate(route));
});
function onTraversal(){
  const route=readRoute(location.hash);
  if(location.hash.includes('?') && route.hash!==location.hash){
    history.replaceState(history.state,'',location.pathname+route.hash);
  }
  if(lastPath===route.hash)return;
  const prev=memory.get(history.state?.cjb);
  lastPath=route.hash;
  if(!active.id&&!route.id&&!prev&&!route.opts.size&&active.name!=='updates'&&route.name!=='updates'){
    active=route;app.scroll(route.name);return;
  }
  display(route,prev);
}
history.scrollRestoration='manual';
const first=readRoute(location.hash);
history.replaceState(null,'',location.pathname+first.hash);
lastPath=first.hash;
display(first);
window.addEventListener('popstate',onTraversal);
window.addEventListener('hashchange',onTraversal);
})();
