'use strict';

/*__PUBLIC_SNAPSHOT__*/

const ICONS={
  "Crown": "<path fill=\"currentColor\" fill-opacity=\".13\" d=\"M2.25 6.5 7.9 10.4 12 3.5l4.1 6.9 5.65-3.9-2.65 10.85H4.9Z\"/><path d=\"M5.7 20.5h12.6\"/>",
  "Search": "<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>",
  "Moon": "<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>",
  "Sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2\"/><path d=\"M12 20v2\"/><path d=\"m4.93 4.93 1.41 1.41\"/><path d=\"m17.66 17.66 1.41 1.41\"/><path d=\"M2 12h2\"/><path d=\"M20 12h2\"/><path d=\"m6.34 17.66-1.41 1.41\"/><path d=\"m19.07 4.93-1.41 1.41\"/>",
  "ChevronDown": "<path d=\"m6 9 6 6 6-6\"/>",
  "ChevronRight": "<path d=\"m9 18 6-6-6-6\"/>",
  "X": "<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>",
  "ArrowDown": "<path d=\"M12 5v14\"/><path d=\"m19 12-7 7-7-7\"/>",
  "ArrowUp": "<path d=\"m5 12 7-7 7 7\"/><path d=\"M12 19V5\"/>",
  "ArrowLeftRight": "<path d=\"M8 3 4 7l4 4\"/><path d=\"M4 7h16\"/><path d=\"m16 21 4-4-4-4\"/><path d=\"M20 17H4\"/>",
  "ArrowRight": "<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>",
  "Globe": "<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>",
  "SlidersHorizontal": "<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>",
  "Check": "<path d=\"M20 6 9 17l-5-5\"/>",
  "RefreshCw": "<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>",
  "GitCompareArrows": "<circle cx=\"5\" cy=\"6\" r=\"3\"/><path d=\"M12 6h5a2 2 0 0 1 2 2v7\"/><path d=\"m15 9-3-3 3-3\"/><circle cx=\"19\" cy=\"18\" r=\"3\"/><path d=\"M12 18H7a2 2 0 0 1-2-2V9\"/><path d=\"m9 15 3 3-3 3\"/>",
  "Menu": "<path d=\"M4 5h16\"/><path d=\"M4 12h16\"/><path d=\"M4 19h16\"/>",
  "ArrowUpRight": "<path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/>",
  "Network": "<rect x=\"16\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"2\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"9\" y=\"2\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3\"/><path d=\"M12 12V8\"/>"
};

const $=id=>document.getElementById(id), all=(sel,host=document)=>Array.from(host.querySelectorAll(sel));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ico=name=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(ICONS[name]||'')+'</svg>';

const isProfile=!!document.body.dataset.model;
const edition='V1.0';
const reference=DATA.text.models.find(m=>m.id===DATA.text.meta.referenceId);
const refId=reference?.id,previousJevId='typesafe-jev-1-14-20261014',karpoId='karpo-31b';
const refName=reference?.name.replace(/^TypeSafe /,'');
const jevRole=m=>m.id===refId?t('参考模型','Reference'):m.id===previousJevId?t('早期版本','Earlier version'):'';
const state={
 lang:urlQ.get('lang')==='zh'?'zh':'en',
 mode:document.body.dataset.mode||(urlQ.get('modality')==='vision'?'vision':'text'),
 metric:!isProfile&&urlQ.get('metric')==='custom'?'custom':'public',
 pairs:{text:comparisonPair('text'),vision:comparisonPair('vision')},sharePair:false,
 offset:0,sort:'score',desc:true,leaders:false,min:0,max:0,domain:-1
};
const t=(zh,en)=>state.lang==='zh'?zh:en, B=()=>DATA[state.mode], getModel=id=>B().models.find(m=>m.id===id);
// The parameter column is numeric, independent of commercial model names.
// Lower bounds are inclusive. A model with exactly 2B belongs to Small.
const sizeBands=[
 {key:'t',min:0,en:'Tiny',zh:'微型'},
 {key:'s',min:2,en:'Small',zh:'小型'},
 {key:'m',min:6,en:'Medium',zh:'中型'},
 {key:'l',min:20,en:'Large',zh:'大型'}
];
const classKeys=sizeBands.map(b=>b.key);
const sizeClass=m=>Number.isFinite(m.sizeB)&&m.sizeB>0?sizeBands.findLast(b=>m.sizeB>=b.min).key:'u';
const sizeText=v=>!Number.isFinite(v)||v<=0?'—':v<.8?Math.round(v*1000)+'M':(Math.round(v*10)/10).toFixed(1)+'B';
const classLabel=k=>sizeBands.find(b=>b.key===k)?.[state.lang]||t('未披露','Undisclosed');
function classRange(k){
 const i=classKeys.indexOf(k);
 if(i<0)return '—';
 const a=sizeBands[i].min,b=sizeBands[i+1]?.min;
 return !a?'< '+b+'B':!b?'≥ '+a+'B':a+'B – < '+b+'B';
}
// Keep slider stops on the same side of a class boundary as the original value.
function sliderSize(n){
 const rounded=n<.8?Math.round(n*1000)/1000:Math.round(n*10)/10;
 if(n<.8&&rounded>=.8)return n;
 return sizeClass({sizeB:rounded})===sizeClass({sizeB:n})?rounded:n;
}
const testLabel=()=>t('核心领域','Core Domains');
const newTestLabel=()=>t('新领域','New Domains');
function privateBreakdown(m,cls=''){
 const row=(label,weight,value,key)=>'<div><span>'+label+'</span><small>'+t('权重 '+weight+'%',weight+'% weight')+'</small><b class="tip-'+key+'">'+fmt(value)+'</b></div>';
 return '<div class="test-breakdown '+cls+'">'+row(testLabel(),80,m.privateScores.standard,'private')+row(newTestLabel(),20,m.privateScores.newDomains,'new')+'</div>';
}
const whole=n=>Number.isFinite(n)?n.toLocaleString('en-US'):'—',fmt=(n,d=2)=>Number.isFinite(n)?n.toFixed(d):'—';
const custom=()=>state.metric==='custom';
const scoreText=v=>fmt(v),dvals=m=>m.adj;
const metricName=()=>custom()?t('自定义分','Custom Score'):t('安全指数','Security Index');
const domainShort=i=>t(['终端','网络','应用','身份','供应链','数据','智能体'][i],['Endpoint','Network','Application','Identity','Supply Chain','Data','AI Agents'][i]);
const domainName=i=>B().domains[i].name[state.lang];
const modeName=()=>state.mode==='vision'?t('视觉榜','Vision'):t('文本榜','Text');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const artist=()=>document.documentElement.dataset.theme==='dark';
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const avatar=m=>'<span aria-hidden="true" class="avatar monogram">'+esc(m.name.charAt(0).toUpperCase())+'</span>';
// A pair always belongs to one track. Preserve legacy links that only specify A.
function comparisonPair(mode,params){
 const rows=DATA[mode].models;
 const known=id=>rows.some(m=>m.id===id);
 const defaults=mode==='text'?[karpoId,refId]:[karpoId,'piccolo-27b-vl-1124'];
 const requested=params?.get('modelA'),legacy=params?.get('challenger');
 const a=[requested,legacy,defaults[0]].find(known)||rows[0].id;
 const peer=mode==='text'?refId:karpoId;
 const b=[params?.get('modelB'),peer,...defaults].find(id=>id!==a&&known(id))
         ||rows.find(m=>m.id!==a)?.id;
 return b?[a,b]:[a];
}
function restorePair(params){
 state.sharePair=['modelA','modelB','challenger'].some(k=>getModel(params.get(k)));
 state.pairs[state.mode]=comparisonPair(state.mode,params);
}
restorePair(urlQ);
function score(m){return !m.eligible?null:custom()?mix.scores.get(m):m.metrics.public}
function rankOf(m){if(custom())return mix.customRanks.get(m);const s=score(m);return Number.isFinite(s)?B().models.filter(x=>score(x)>s).length+1:'—'}
function queryForPage(){
 const q=new URLSearchParams({lang:state.lang,modality:state.mode});
 if(state.sharePair){
  const [a,b]=state.pairs[state.mode];
  if(a&&b){q.set('modelA',a);q.set('modelB',b)}
 }
 if(state.metric!=='public')q.set('metric',state.metric);
 if(custom())writeMix(q);
 if(isProfile&&urlQ.get('metric')==='custom'){
  for(const k of ['metric','mix','weights'])if(urlQ.has(k))q.set(k,urlQ.get(k));
 }
 if(artist())q.set('theme','dark');
 return q;
}
// Preserve view-specific options while replacing the entire scoring selection.
function viewQuery(options){
 const q=new URLSearchParams(options);
 for(const key of ['metric','mix','weights','modelA','modelB','challenger'])q.delete(key);
 for(const [key,value] of queryForPage())q.set(key,value);
 q.set('theme',artist()?'dark':'light');
 return q;
}
function modelUrl(m,official=false,mode=state.mode){
 const q=queryForPage();
 q.set('modality',mode);
 if(mode!==state.mode){q.delete('modelA');q.delete('modelB')}
 if(official)for(const k of ['metric','mix','weights'])q.delete(k);
 return profilePath(mode,m.id,q);
}
function homeUrl(section='ranking',value=''){
 const q=queryForPage();
 if(isProfile&&section==='frontier')q.set('sizeModel',document.body.dataset.model);
 if(section==='compare'&&value){
  q.delete('modelA');q.delete('modelB');q.set('challenger',value);
 }
 if(!isProfile&&!value)return '#'+section;
 return boardPath(section,q);
}
function setTheme(dark){
 document.documentElement.dataset.theme=dark?'dark':'light';
 try{localStorage.setItem('cjb3-theme',dark?'dark':'light')}catch{}
}
let savedTheme;
try{savedTheme=localStorage.getItem('cjb3-theme')}catch{}
setTheme((urlQ.get('theme')||savedTheme)==='dark');
function standardLabels(){
 document.documentElement.lang=state.lang==='zh'?'zh-CN':'en';
 all('[data-zh]').forEach(n=>n.textContent=n.dataset[state.lang]);
 const links=[['ranking','排行榜','Rankings'],['results','成绩明细','Scores'],['frontier','模型尺寸','Sizes'],['compare','模型对比','Compare'],['domains','评测领域','Domains'],['scoring','计分方法','Scoring']];
 $('nav').classList.remove('pointing');
 $('nav').innerHTML=links.map(([id,zh,en])=>'<a data-jump="'+id+'" href="'+esc(homeUrl(id))+'">'+t(zh,en)+'</a>').join('');
 $('topLogo').href=homeUrl('ranking');
 $('nav').setAttribute('aria-label',t('主导航','Main navigation'));
 $('langToggle').innerHTML=ico('Globe')+t('EN','中文');
 $('theme').innerHTML=ico(artist()?'Sun':'Moon');
 $('theme').title=artist()?t('浅色模式','Light mode'):t('深色模式','Dark mode');
 $('theme').setAttribute('aria-label',$('theme').title);
 $('langToggle').setAttribute('aria-label',t('Switch to English','切换到中文'));
 $('menu').setAttribute('aria-label',t('导航菜单','Menu'));
 $('menu').innerHTML=ico('Menu');
 $('siteEdition').textContent=t('网络安全决策模型榜单','Cybersecurity Decision Benchmark');
 $('backTop').innerHTML=ico('ArrowUp')+t('返回顶部','Back to top');
 document.title=(isProfile?(getModel(document.body.dataset.model)?.name??t('本期未收录该模型','Model unavailable'))+' · ':'')+'Cyber-Jev-Bench'+(isProfile?'':t(' · 网络安全决策模型榜单',' · Cybersecurity Decision Benchmark'));
}
function refreshSite(){
 standardLabels();
 if(isProfile)renderProfile(getModel(document.body.dataset.model));else renderHome();
}
if(isProfile){
 for(const link of document.querySelectorAll('[data-journal="updates"]'))link.onclick=()=>visitUpdates();
}
listen(document,'click',e=>{
 const command=e.target.closest('[data-cmd]')?.dataset.cmd;
 if(command!=='menu'){
  $('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false');
 }
 if(command==='menu')$('menu').setAttribute('aria-expanded',String($('nav').classList.toggle('open')));
 if(command==='top')window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
 if(command==='lang'||command==='theme'){
   const box=$('scorebox');
   const pos=box&&{x:box.scrollLeft,y:box.scrollTop,offset:state.offset};
   if(command==='lang')state.lang=t('en','zh');else setTheme(!artist());
   refreshSite();
   syncView();
   if(pos){
     if(pos.offset){state.offset=pos.offset;renderChart()}
     box.scrollTo(pos.x,pos.y);
   }
 }
});
listen(document,'keydown',e=>{if(e.key==='Escape'){$('nav').classList.remove('open');$('menu').setAttribute('aria-expanded','false')}});

// A single moving highlight follows the pointer or keyboard. The underline
// stays on the section being read. No per-frame pointer tracking.
(()=>{
 const nav=$('nav'),desktop=matchMedia('(min-width:901px)');
 const clear=()=>nav.classList.remove('pointing');
 const point=el=>{
  if(!desktop.matches||!el?.matches('a[data-jump]'))return clear();
  const rect=el.getBoundingClientRect(),base=nav.getBoundingClientRect();
  nav.style.setProperty('--nav-x',(rect.left-base.left)+'px');
  nav.style.setProperty('--nav-width',rect.width+'px');
  // On initial entry, start at the actual target, not at the previous
  // pointer position or the far left of the page.
  if(!nav.classList.contains('pointing'))void getComputedStyle(nav,'::before').width;
  nav.classList.add('pointing');
 };
 nav.addEventListener('pointerover',e=>{if(e.pointerType!=='touch'&&e.target.closest('a'))point(e.target.closest('a'))});
 nav.addEventListener('pointerleave',()=>point(nav.querySelector('a:focus-visible')));
 nav.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))point(e.target)});
 nav.addEventListener('focusout',clear);
 listen(window,'blur',clear);
 listen(window,'resize',clear,{passive:true});
})();

// Keep the needle rigid through all seven bearings and the open arc.
const sectorAngle=i=>49+i*262/6;
function wireDial(trigger,needle,faces,prepare){
 const large=!!prepare;
 const duration=large?1380:1060;
 let motion=[],request=0;
 function stop(){
  request++;
  for(const a of motion)a.cancel();
  motion=[];
 }
 async function sweep(){
  if(reduced.matches||!needle.animate||motion[0]?.playState==='running')return;
  // Let the manual reading return to its rest first. A new reading, theme
  // or motion setting cancels the pending turn.
  if(prepare){
   const token=++request,returning=prepare();
   if(returning.length)await Promise.allSettled(returning.map(a=>a.finished));
   if(request!==token||reduced.matches)return;
  }
  const hand=(offset,angle,easing='linear')=>({
   offset,transform:'rotate('+angle+'deg)',easing
  });
  motion=[needle.animate([
   hand(0,0,'cubic-bezier(.36,0,.73,.56)'),
   hand(.16,40),hand(.84,320,'cubic-bezier(.27,.44,.64,1)'),hand(1,360)
  ],{duration})];
  faces.forEach((face,i)=>{
   const at=.16+((sectorAngle(i)-40)/280)*.68;
   const neutral={transform:'scale(1)',filter:'brightness(1)'};
   const lit={transform:'scale('+(large?1.045:1.07)+')',filter:'brightness('+(artist()?1.17:1.29)+')'};
   motion.push(face.animate([
    {...neutral,offset:0},{...neutral,offset:at-.092,easing:'ease-out'},
    {...lit,offset:at,easing:'ease-in-out'},{...neutral,offset:at+.15},{...neutral,offset:1}
   ],{duration}));
  });
  const handMotion=motion[0];
  handMotion.onfinish=()=>{if(motion[0]===handMotion)motion=[]};
 }
 trigger.onpointerenter=e=>{if(e.pointerType!=='touch')sweep()};
 trigger.onfocus=()=>{if(trigger.matches(':focus-visible'))sweep()};
 if(large)trigger.onclick=sweep;
 listen(reduced,'change',stop);
 return {stop,dispose(){stop();reduced.removeEventListener('change',stop)}};
}
$('topLogo').querySelector('svg').setAttribute('aria-hidden','true');
// One Lock. Share the seven sectors with the domain illustration.
(()=>{
 const logo=$('topLogo');
 const hand=logo.querySelector('.pointer');
 hand.setAttribute('d',"M41 27H64V36H59V42H52V36H41A10 10 0 1 1 41 27ZM28 31.5A4 4 0 1 0 36 31.5A4 4 0 1 0 28 31.5Z");
 hand.setAttribute('fill','#123761');
 hand.setAttribute('class','pin');
 all('.sector',logo).forEach((segment,i)=>segment.style.setProperty('--step',i));
 logo.querySelector('span').classList.add('srOnly');
 logo.insertAdjacentHTML('beforeend',"<svg class=\"one-word\" aria-hidden=\"true\" focusable=\"false\" viewBox=\"0 -3 1235 106\"><g class=\"glyph g0\" style=\"--step:0\" transform=\"translate(1 0) scale(1)\"><path class=\"\" fill=\"#171f2b\" fill-rule=\"evenodd\" d=\"M92 68C86 89 69 102 47 102C19 102 0 81 0 50C0 20 19 -2 47 -2C70 -2 87 12 92 32L71 37C67 25 60 18 47 18C31 18 22 31 22 50C22 69 31 82 47 82C59 82 68 75 71 63Z\" /></g><g class=\"glyph g1\" style=\"--step:1\" transform=\"translate(91 0) scale(1)\"><path class=\"\" fill=\"#171f2b\" fill-rule=\"evenodd\" d=\"M0 0H25L41 28L29 50ZM36 56L67 0H93L58 59V100H36Z\" /></g><g class=\"glyph g2\" style=\"--step:2\" transform=\"translate(187 0) scale(1)\"><path class=\"\" fill=\"#171f2b\" fill-rule=\"evenodd\" d=\"M0 0H41C61 0 74 10 74 26C74 36 69 44 60 48C71 51 77 60 77 72C77 91 63 100 43 100H0ZM22 18V40H39C48 40 52 36 52 29C52 22 47 18 39 18ZM22 57V82H41C50 82 55 77 55 69C55 61 49 57 41 57Z\" /></g><g class=\"glyph g3\" style=\"--step:3\" transform=\"translate(273 0) scale(1)\"><path class=\"\" fill=\"#171f2b\" fill-rule=\"evenodd\" d=\"M0 0H69V19H22V40H63V58H22V81H69V100H0Z\" /></g><g class=\"glyph g4\" style=\"--step:4\" transform=\"translate(352 0) scale(1)\"><path class=\"\" fill=\"#171f2b\" fill-rule=\"evenodd\" d=\"M0 0H42C65 0 79 13 79 33C79 48 71 59 58 64L83 100H57L35 67H22V100H0ZM22 19V48H40C50 48 56 43 56 33C56 24 50 19 40 19Z\" /></g><g class=\"glyph g5\" style=\"--step:5\" transform=\"translate(439 0) scale(1)\"><path class=\"\" fill=\"#171f2b\" fill-rule=\"evenodd\" d=\"M7 42H44L37 59H0Z\" /></g><g class=\"glyph g6\" style=\"--step:6\" transform=\"translate(484 0) scale(1)\"><path class=\"\" fill=\"#171f2b\" fill-rule=\"evenodd\" d=\"M16 0H71V66C71 89 58 102 35 102C15 102 2 90 0 70L21 64C22 75 27 82 35 82C45 82 49 76 49 65V19H8Z\" /></g><g class=\"glyph g7\" style=\"--step:7\" transform=\"translate(567 0) scale(1)\"><path class=\"\" fill=\"#171f2b\" fill-rule=\"evenodd\" d=\"M0 0H69V19H22V40H63V58H22V81H69V100H0Z\" /></g><g class=\"glyph g8\" style=\"--step:8\" transform=\"translate(640 0) scale(1)\"><path class=\"\" fill=\"#171f2b\" fill-rule=\"evenodd\" d=\"M0 0H24L44 52L32 83ZM37 100L76 0H101L62 100Z\" /></g><g class=\"glyph g9\" style=\"--step:9\" transform=\"translate(733 0) scale(1)\"><path class=\"\" fill=\"#171f2b\" fill-rule=\"evenodd\" d=\"M7 42H44L37 59H0Z\" /></g><g class=\"glyph g10\" style=\"--step:10\" transform=\"translate(787 0) scale(1)\"><path class=\"vault\" fill=\"#123761\" fill-rule=\"evenodd\" d=\"M0 0H46C66 0 78 11 78 26C78 36 73 44 64 48C76 51 82 59 82 72C82 91 68 100 48 100H0ZM34 46A15.5 15.5 0 1 1 44.5 46L52 78H26Z\" /></g><g class=\"glyph g11\" style=\"--step:11\" transform=\"translate(879 0) scale(1)\"><path class=\"\" fill=\"#171f2b\" fill-rule=\"evenodd\" d=\"M0 0H69V19H22V40H63V58H22V81H69V100H0Z\" /></g><g class=\"glyph g12\" style=\"--step:12\" transform=\"translate(958 0) scale(1)\"><path class=\"\" fill=\"#171f2b\" fill-rule=\"evenodd\" d=\"M0 0H21L64 63V0H85V100H64L21 37V100H0Z\" /></g><g class=\"glyph g13\" style=\"--step:13\" transform=\"translate(1052 0) scale(1)\"><path class=\"\" fill=\"#171f2b\" fill-rule=\"evenodd\" d=\"M92 68C86 89 69 102 47 102C19 102 0 81 0 50C0 20 19 -2 47 -2C70 -2 87 12 92 32L71 37C67 25 60 18 47 18C31 18 22 31 22 50C22 69 31 82 47 82C59 82 68 75 71 63Z\" /></g><g class=\"glyph g14\" style=\"--step:14\" transform=\"translate(1152 0) scale(1)\"><path class=\"\" fill=\"#171f2b\" fill-rule=\"evenodd\" d=\"M0 0H22V39H60V0H82V100H60V59H22V100H0Z\" /></g></svg>");
 const vault=logo.querySelector('.vault');
 const closed=vault.getAttribute('d');
 const highContrast=matchMedia('(forced-colors:active)');
 const duration=1800;
 // The counter stays upright and centered inside the lower bowl.
 // Match the original cutout at rest, including its optical correction.
 function keyway(p){
  const k=1-.31*p, x=39.25, y=47+20*p;
  const r=15.5*k;
  return 'M'+(x-5.25*k)+' '+(y-k)+'A'+r+' '+r+' 0 1 1 '+(x+5.25*k)+' '+(y-k)+
   'L'+(x+12.75*k)+' '+(y+31*k)+'L'+(x-13.25*k)+' '+(y+31*k)+'Z';
 }
 const svgTag=(tag,attrs)=>{
  const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  return node;
 };
 // Only the part of the shackle above the shoulder is visible. It never
 // passes behind the transparent cutout in the B.
 const sleeve=svgTag('svg',{class:'shackle-window',x:0,y:-78,width:82,height:90,viewBox:'0 -78 82 90',
  overflow:'hidden','aria-hidden':'true','pointer-events':'none'});
 const hoop=svgTag('path',{class:'lock-arc'});
 const polish=svgTag('path',{class:'lock-glint',pathLength:1,'stroke-dasharray':'.16 1.2'});
 sleeve.append(hoop,polish);

 const ease=(t,from,to)=>{
  const p=Math.max(0,Math.min(1,(t-from)/(to-from)));
  return p*p*(3-2*p);
 };

 // Keep the stem and the lower bowl on the wordmark baseline.
 function bowl(open){
  const lerp=(a,b)=>a+open*(b-a);
  return 'M0 '+32*open+'H'+lerp(46,48)+
   'C'+lerp(66,58)+' '+32*open+' '+lerp(78,66)+' '+lerp(11,36)+' '+lerp(78,72)+' '+lerp(26,42)+
   'C'+lerp(78,75)+' '+lerp(36,45)+' '+lerp(73,77)+' '+lerp(44,49)+' '+lerp(64,79)+' '+lerp(48,54)+
   'C'+lerp(76,81)+' '+lerp(51,59)+' 82 '+lerp(59,64)+' 82 '+lerp(72,66)+
   'C82 '+lerp(91,86)+' 68 100 48 100H0Z';
 }

 function drawLatch(t){
  const body=ease(t,845,1040)-ease(t,1470,1730);
  if(body<=0){
   if(sleeve.parentNode){
    sleeve.remove();
    vault.setAttribute('d',closed);
   }
   return;
  }
  if(!sleeve.parentNode)vault.before(sleeve);
  const shoulder=32*body;
  sleeve.setAttribute('y',-78+shoulder);
  vault.setAttribute('d',bowl(body)+keyway(body));
  // Keep the original spring timing. The shackle is drawn in a viewport
  // that follows the shoulder, so its absolute rise stays independent of it.
  const lift=27*(ease(t,917,1080)-ease(t,1400,1590))
            +3*(ease(t,976,1070)-ease(t,1070,1170));
  const top=37-10*body-lift-shoulder;
  const d='M7.5 '+(39-shoulder)+'V'+top+'a29.5 29.5 0 0 1 59 0V'+(39-lift-shoulder);
  hoop.setAttribute('d',d);
  polish.setAttribute('d',d);
  const light=ease(t,963,1310);
  polish.setAttribute('stroke-dashoffset',.12-.99*light);
  polish.setAttribute('opacity',.58*Math.sin(Math.PI*light));
 }

 function paint(t){
  const degrees=322*ease(t,0,810)+41*ease(t,808,943)-3*ease(t,943,1040);
  logo.classList.add('turning');
  hand.style.transform='rotate('+degrees+'deg)';
  drawLatch(t);
 }

 function restore(){
  sleeve.remove();
  vault.setAttribute('d',closed);
  hand.style.removeProperty('transform');
  logo.classList.remove('turning');
 }

 let frameId=null,started;
 function reset(){
  if(frameId===null)return;
  cancelAnimationFrame(frameId);
  frameId=null;
  restore();
 }
 function keyStep(now){
  if(frameId===null)return;
  if(started===null)started=now;
  const ms=now-started;
  if(ms>=duration){reset();return}
  paint(ms);
  frameId=requestAnimationFrame(keyStep);
 }
 function turn(){
  if(frameId!==null||reduced.matches||highContrast.matches)return;
  started=null;
  frameId=requestAnimationFrame(keyStep);
 }
 logo.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')turn()});
 logo.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')turn()},{passive:true});
 logo.addEventListener('focus',()=>{if(logo.matches(':focus-visible'))turn()});
 logo.addEventListener('click',turn);
 listen(reduced,'change',reset);
 listen(highContrast,'change',reset);
 listen(document,'visibilitychange',reset);
 listen(window,'pagehide',reset);
})();
