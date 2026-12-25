'use strict';

(()=>{
 const tr=obj=>esc(obj?.[state.lang]||obj?.en||'');
 const rate=v=>Number.isFinite(v)?fmt(v)+'%':'—';
 const byRank=()=>B().models.slice().sort((a,b)=>score(b)-score(a));

 function trail(m){
  const all=byRank(),i=all.indexOf(m);
  const nav=(n,label)=>{
   const x=all[n];
   if(!x)return '<button disabled aria-label="'+label+'">'+ico('ChevronRight')+'</button>';
   return '<a href="'+esc(modelUrl(x))+'" title="'+esc(x.name)+'" aria-label="'+esc(label+' · '+x.name)+'">'+ico('ChevronRight')+'</a>';
  };
  return '<div class="pf-trail"><a href="'+esc(homeUrl('ranking'))+'">'+ico('ArrowRight')+t('返回排行榜','Back to rankings')+'</a>'+
    '<span>'+modeName()+'　/　'+esc(B().meta.date)+'</span><div>'+nav(i-1,t('上一个模型','Previous model'))+nav(i+1,t('下一个模型','Next model'))+'</div></div>';
 }

 function sizeRank(m){
  const k=sizeClass(m);
  if(k==='u')return '';
  const peers=B().models.filter(x=>sizeClass(x)===k);
  const rank=1+peers.filter(x=>score(x)>score(m)).length;
  const label=t(classLabel(k)+'模型排名',classLabel(k)+' model rank');
  const action=t('查看全部'+classLabel(k)+'模型的排名','View rankings for all '+classLabel(k).toLowerCase()+' models');
  return '<a class="pf-peer" data-size-group="'+k+'" title="'+action+'" href="'+esc(homeUrl('frontier'))+'">'+
    '<small>'+label+ico('ArrowUpRight')+'</small><b>#'+rank+'<em> / '+whole(peers.length)+'</em></b></a>';
 }
 function head(m) {
  const info=[m.org,sizeClass(m)==='u'?t('参数未披露','Size unknown'):sizeText(m.sizeB),jevRole(m)].filter(Boolean);
  return trail(m)+'<section class="pf-mast"><div class="pf-copy">'+
    '<div class="pf-title">'+avatar(m)+'<div><h1>'+esc(m.name)+'</h1>'+
    '<div class="pf-meta">'+info.map(s=>'<span>'+esc(s)+'</span>').join('')+'</div></div></div>'+
    '</div>'+
    '<aside class="pf-sidebar"><div class="pf-key"><div><small>'+t('全榜排名','Overall rank')+'</small><strong>#'+rankOf(m)+'<em> / '+whole(B().models.length)+'</em></strong></div>'+
    sizeRank(m)+'<div><small>'+metricName()+'</small><strong>'+scoreText(score(m))+'</strong></div></div>'+
    privateBreakdown(m,'pf-tests')+
    '<div class="pf-response" title="'+t('主集有效作答数占主集总题数的比例','Share of main-test questions with a valid response')+'"><span>'+t('有效作答率','Answer rate')+'</span><b>'+rate(m.answerRate)+'</b></div>'+
    '<a class="pf-compare" href="'+esc(homeUrl('compare',m.id))+'">'+ico('GitCompareArrows')+t('对比模型','Compare models')+'</a></aside></section>';
 }

 const domainLabel=()=>t('分数','Score');
 function domain(m,d,i){
  const val=dvals(m)[i],measured=Number.isFinite(val);
  const place=measured?'#'+(1+B().models.filter(n=>n.eligible&&Number.isFinite(dvals(n)[i])&&dvals(n)[i]>val).length):'—';
  const aggregate='<div class="pf-domain">'+
   '<div class="pf-dname"><small>'+esc(d.id)+'</small><h3>'+tr(d.name)+'</h3></div>'+
   '<div class="pf-bar" aria-hidden="true"><i style="width:'+(measured?clamp(val,0,100):0)+'%"></i></div>'+
   '<div class="pf-score"><small>'+domainLabel()+'</small><b>'+scoreText(val)+'</b></div>'+
   '<div class="pf-rank"><small>'+t('排名','Rank')+'</small><b>'+place+'</b></div></div>';
  return '<li class="pf-domain-row" data-domain="'+esc(d.id)+'">'+aggregate+'</li>';
 }
 function guide(){
  const terms=[
   [t('安全指数','Security Index'),t('七个核心领域的得分等权平均后占总分的 80%，新领域得分占 20%。使用未舍入的分数计算。','The mean of the seven core domain scores contributes 80% and the new-domain score contributes 20%. Calculations use unrounded scores.')],
   [t('领域得分','Domain Score'),t('各领域得分按 0 至 100 计。横条越长，得分越高。','Scores range from 0 to 100. Longer bars indicate higher scores.')],
   [t('领域排名','Domain Rank'),t('按当前榜单的领域得分从高到低排序，未舍入的分数相同则并列。','Models on this leaderboard are ranked by their score in each domain. Identical unrounded scores share a rank.')]
  ];
  return '<details class="pf-guide"><summary>'+t('指标说明','Metric Guide')+ico('ChevronDown')+'</summary><dl>'+
   terms.map(([term,def])=>'<div><dt>'+term+'</dt><dd>'+def+'</dd></div>').join('')+'</dl></details>';
 }
 function results(m){
  const scope=t('以下为'+modeName()+'各领域的官方得分和排名。','Official scores and ranks by domain on the '+modeName()+' leaderboard.');
  return '<section class="pf-section"><div class="pf-section-title"><h2>'+t('领域成绩','Domain Results')+'</h2>'+
   '<p class="pf-note">'+scope+'</p>'+guide()+'</div>'+
   '<div class="pf-public"><div class="pf-head" aria-hidden="true"><div class="pf-domain"><span>'+t('评测领域','Domain')+'</span><span class="pf-axis">0–100</span><span>'+
     domainLabel()+'</span><span>'+t('排名','Rank')+'</span></div></div>'+
   '<ol>'+B().domains.map((d,i)=>domain(m,d,i)).join('')+'</ol></div></section>';
 }
 renderProfile=m=>{
  $('profile').innerHTML=m?head(m)+results(m):
    '<a href="'+esc(homeUrl())+'">'+t('本期未收录该模型，返回排行榜','Model unavailable. Return to rankings')+'</a>';
 };
})();

if(isProfile)refreshSite();
