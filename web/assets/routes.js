'use strict';

// The static website uses files. The embedded build supplies its own fragment router.
let urlQ=new URLSearchParams(location.search);
// Retired metric links keep the selected model, language and section.
if(urlQ.has('metric') && !['public','custom'].includes(urlQ.get('metric'))){
 urlQ.delete('metric');
 const query=urlQ.toString();
 history.replaceState(history.state,'',location.pathname+(query?'?'+query:'')+location.hash);
}
const showUpdates=()=>location.hash==='#updates';
const visitUpdates=()=>location.assign(homeUrl('updates'));
const listen=(target,type,fn,options)=>target.addEventListener(type,fn,options);
const profilePath=(mode,id,q)=>(isProfile?'../../':'')+'models/'+mode+'/'+encodeURIComponent(id)+'.html?'+q;
const boardPath=(section,q)=>(isProfile?'../../':'')+'index.html?'+q+'#'+section;
let renderProfile,renderDuel;

let lastSearch=location.search;
function syncView(section){
 const search='?'+viewQuery(location.search);
 const hash=section?'#'+section:location.hash;
 if(search!==location.search||hash!==location.hash)history.replaceState(history.state,'',search+hash);
 lastSearch=location.search;
}

listen(window,'popstate',()=>{
 if(isProfile||location.search===lastSearch)return;
 lastSearch=location.search;
 urlQ=new URLSearchParams(lastSearch);
 restoreBoard();
});
