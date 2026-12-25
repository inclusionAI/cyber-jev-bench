'use strict';

// The static website uses files. The embedded build supplies its own fragment router.
const urlQ=new URLSearchParams(location.search);
// Retired metric links keep the selected model, language and section.
if(urlQ.has('metric') && !['public','custom'].includes(urlQ.get('metric'))){
 urlQ.delete('metric');
 const query=urlQ.toString();
 history.replaceState(history.state,'',location.pathname+(query?'?'+query:'')+location.hash);
}
const showUpdates=location.hash==='#updates';
const visitUpdates=()=>location.assign(homeUrl('updates'));
const listen=(target,type,fn,options)=>target.addEventListener(type,fn,options);
const profilePath=(mode,id,q)=>(isProfile?'../../':'')+'models/'+mode+'/'+encodeURIComponent(id)+'.html?'+q;
const boardPath=(section,q)=>(isProfile?'../../':'')+'index.html?'+q+'#'+section;
let renderProfile,renderDuel;

function syncView(){
 const q=queryForPage();
 q.set('theme',artist()?'dark':'light');
 history.replaceState(null,'','?'+q+location.hash);
}
