(()=>{
 if(isProfile)return;
 const view=document.createElement('dialog');
 view.className='cj-sheet';
 view.setAttribute('aria-labelledby','journalTitle');
 document.body.append(view);
 const dateText=entry=>'<time datetime="'+entry.date+'">'+journalDate(entry.date)+'</time>';
 function journal(){
  const events=[...journalEntries].sort((a,b)=>b.date.localeCompare(a.date));
  return '<ol class="journal">'+events.map((entry,i)=>{
   const label=t('榜单快照','Leaderboard snapshot');
   const text=entry.mode==='text';
   const heading=text?t('文本榜 · '+entry.count+' 个模型',entry.count+' Text Models'):t('视觉榜 · '+entry.count+' 个模型',entry.count+' Vision Models');
   const copy=t('覆盖七个安全领域，共 '+whole(entry.questions)+' 道题。',whole(entry.questions)+' questions across seven security domains.');
   const action='<button class="entry-action" data-board="'+entry.mode+'">'+(text?t('查看文本榜','View text rankings'):t('查看视觉榜','View vision rankings'))+ico('ArrowRight')+'</button>';
   return '<li class="journal-entry" style="--item:'+Math.min(i,3)+'"><div class="entry-meta">'+dateText(entry)+'<span>'+label+'</span></div>'+
    '<h3>'+heading+'</h3><p>'+copy+'</p>'+action+'</li>';
  }).join('')+'</ol>';
 }
 function methodology(){
  const notes=$('scoring')._methodNotes;
  const equation='<div class="eq" aria-hidden="true"><span>max(0,</span> <span>100 ×</span> <span class="ratio"><i>s − r</i><i>100 − r</i></span> <span>)</span></div>';
  const sizes=['Tiny','Small','Medium','Large'].map((size,i)=>'<span><i style="--size:var(--sz-'+['t','s','m','l'][i]+')"></i>'+t(['微型','小型','中型','大型'][i],size)+'<b>'+['&lt; 2B','2 – &lt; 6B','6 – &lt; 20B','≥ 20B'][i]+'</b></span>').join('');
  return '<dl class="rule-list">'+notes.map(([name,detail],i)=>{
   let content='<p>'+detail+'</p>';
   if(i===0){
    content='<p>'+t('原始分 s 和随机基线 r 都按 0 至 100 计。','The raw score <i>s</i> and the random baseline <i>r</i> use a 0–100 scale.')+'</p>'+
     '<div class="rule-calc"><span class="srOnly">'+detail+'</span>'+equation+'</div>';
   }
   if(i===4)content='<div class="rule-sizes">'+sizes+'</div><p>'+t('1B 为十亿参数。按实际披露的参数量分档，模型名称中的数字可能经过取整。同档名次按当前榜单和指标计算。未披露参数量的模型仅参与全榜排名。','1B means one billion parameters. A model’s reported size determines its group, even if its name is rounded. Group rank uses the selected metric and the full size group on the current leaderboard. Models of unknown size receive an overall rank only.')+'</p>';
   return '<div><dt>'+name+'</dt><dd>'+content+'</dd></div>';
  }).join('')+'</dl>';
 }
 function display(kind){
  if(view.open)return;
  const isLog=kind==='updates';
  const title=isLog?t('更新记录','Benchmark Updates'):t('计分与排名规则','Scoring and Ranking Rules');
  view.innerHTML='<div class="sheet-shell"><div class="sheet-heading"><h2 id="journalTitle">'+title+'</h2><button class="sheet-close" aria-label="'+t('关闭','Close')+'">'+ico('X')+'</button></div>'+
   '<div class="sheet-content" tabindex="0" role="region" aria-labelledby="journalTitle">'+(isLog?journal():methodology())+'</div></div>';
  view.showModal();view.querySelector('.sheet-close').focus({preventScroll:true});
 }
 listen(document,'click',e=>{
  const link=e.target.closest('[data-journal]');
  if(link)display(link.dataset.journal);
 });
 function clearUpdates(){
  if(view.isConnected&&showUpdates())syncView('ranking');
 }
 view.addEventListener('close',clearUpdates);
 view.addEventListener('cancel',clearUpdates);
 view.addEventListener('click',e=>{
  if(e.target===view||e.target.closest('.sheet-close')){view.close();clearUpdates();return}
  const go=e.target.closest('[data-board]');
  if(!go)return;
  view.close();
  const {board}=go.dataset;
  if(board)selectMode(board);
  syncView('ranking');
  const target=$('ranking');
  const title=target.querySelector('h2,h1')||target;
  title.setAttribute('tabindex','-1');
  title.focus({preventScroll:true});
  title.addEventListener('blur',()=>title.removeAttribute('tabindex'),{once:true});
  target.scrollIntoView({behavior:'instant',block:'start'});
 });
 if(showUpdates())display('updates');
 listen(window,'hashchange',()=>{
  if(showUpdates())display('updates');
  else if(view.open&&view.querySelector('.journal'))view.close();
 });
})();
