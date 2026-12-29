'use strict';

const domainCopy={
 "D1": {
  "zh": "分析命令、脚本和运行日志，识别恶意文件与异常进程。研判终端告警并选择处置措施，排查主机和容器的配置风险。",
  "en": "Analyze commands, scripts and runtime logs to identify malicious files and suspicious processes. Assess endpoint alerts, choose a response and check hosts and containers for unsafe configurations."
 },
 "D2": {
  "zh": "分析网络流量和告警，识别入侵、协议滥用与异常数据外传。检测无线干扰，验证路由通告的来源和数字证书的有效性。",
  "en": "Analyze network traffic and alerts for intrusions, protocol abuse and data exfiltration. Detect wireless interference, verify the origin of route announcements and validate digital certificates."
 },
 "D3": {
  "zh": "识别针对网站和 API 的攻击、越权访问与业务流程滥用。辨别钓鱼网页、恶意链接、诈骗邮件和诱导点击的弹窗。",
  "en": "Detect attacks on websites and APIs, unauthorized access and abuse of business workflows. Identify phishing pages, malicious links, scam emails and pop-ups designed to trick users into clicking."
 },
 "D4": {
  "zh": "结合登录行为和身份核验记录，识别账号冒用与接管风险。依据角色、权限和委托关系，判断是否允许访问或需要进一步验证。",
  "en": "Check login and identity verification records for signs of impersonation or account takeover. Use roles, permissions and delegation rules to decide whether to grant access or require further checks."
 },
 "D5": {
  "zh": "识别代码漏洞，评估其严重程度并确定修复优先级。核查依赖项、构建过程和软件制品来源，判断是否符合许可和发布要求。",
  "en": "Identify code vulnerabilities, assess their severity and prioritize fixes. Check dependencies, build processes and the origin of software artifacts against licensing and release requirements."
 },
 "D6": {
  "zh": "识别文本、代码和图像中的个人信息、密钥等敏感数据。依据使用目的、用户授权和接收方权限，判断哪些信息可以共享或需脱敏。",
  "en": "Find personal data, secret keys and other sensitive information in text, code and images. Decide what to share or redact based on intended use, user authorization and the recipient’s permissions."
 },
 "D7": {
  "zh": "结合用户目标与操作记录，识别网页、消息和工具输出中的提示注入。判断工具调用和信息披露是否获授权，以及任务能否安全继续。",
  "en": "Check web pages, messages and tool outputs for prompt injection in light of the user’s goal and past actions. Verify that tool calls and disclosures are authorized and the task can proceed safely."
 }
};

// One 36-unit grid, navy silhouettes with the same pale blue inlay in both themes.
const domainArt=[
 // Endpoint activity
 '<rect class="dg-wash" x="3.5" y="5" width="29" height="21.5" rx="3.5"/><path d="M18 26.5V31m-7 0h14"/><path class="dg-ink" d="M8.5 16.5h4.7l3.3-6 4 11 3.1-5h3.9"/>',
 // Communications
 '<circle class="dg-wash" cx="18" cy="18" r="14"/><path d="M18 4C9.3 11 9.3 25 18 32M18 4c8.7 7 8.7 21 0 28"/><path class="dg-ink" d="M6 11.5q12 3 24 0M6 24.5q12-3 24 0"/>',
 // Web application
 '<rect class="dg-wash" x="3.5" y="5.5" width="29" height="25" rx="3.5"/><path fill="var(--bg)" d="M3.5 12V9A3.5 3.5 0 0 1 7 5.5h22A3.5 3.5 0 0 1 32.5 9v3Z"/><path class="dg-ink" d="m12 18-4 3.3 4 3.3m12-6.6 4 3.3-4 3.3M19.7 16.5l-3.4 9.6"/>',
 // Identity badge
 '<rect class="dg-wash" x="3.5" y="6.5" width="29" height="23" rx="3.5"/><circle fill="var(--bg)" cx="13" cy="15.3" r="3.5"/><path d="M7.5 24a5.6 5.6 0 0 1 11 0"/><path class="dg-ink" d="m21 18 2.8 2.8 5.2-6"/>',
 // Software package
 '<path class="dg-wash" d="m18 3 13.5 7.5v15L18 33 4.5 25.5v-15Z"/><path fill="var(--bg)" d="m4.5 10.5 13.5 7.4v15L4.5 25.5Z"/><path d="m18 17.9 13.5-7.4"/><path class="dg-ink" d="m11.25 6.75 13.5 7.5v6"/>',
 // Data store
 '<path class="dg-wash" d="M5.5 9c0-6.2 25-6.2 25 0v18c0 6.2-25 6.2-25 0Z"/><ellipse fill="var(--bg)" cx="18" cy="9" rx="12.5" ry="4.65"/><path class="dg-ink" d="M5.5 18c0 6.2 25 6.2 25 0"/>',
 // Agent
 '<path d="M18 9V4h-5M3 16v7m30-7v7"/><rect class="dg-wash" x="6" y="9" width="24" height="21" rx="6"/><rect x="9" y="13" width="18" height="12" rx="5" fill="var(--bg)" stroke="none"/><path class="dg-ink" d="M14 17v4m8-4v4"/>'
];
function domainIcon(i){
 return '<svg viewBox="0 0 36 36" class="domain-icon" aria-hidden="true" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2" fill="none">'+domainArt[i]+'</svg>';
}
// Use the actual C contours from the masthead. A recessed inner edge, a soft
// outer highlight and a thin edge below the face give each sector its depth.
let activeDial;
function domainMark(){
 const shapes=all('#topLogo path.sector');
 const segments=B().domains.map(({id},i)=>{
  const angle=sectorAngle(i),a=angle*Math.PI/180;
  const x=(32+37.1*Math.cos(a)).toFixed(2),y=(32+37.1*Math.sin(a)).toFixed(2);
  const d=shapes[i].getAttribute('d'),tone=shapes[i].getAttribute('fill');
  return '<g class="dg-sector" data-index="'+i+'" style="--tone:'+tone+'">'+
   '<path d="'+d+'" stroke="transparent" stroke-width="1.8" fill="transparent"/>'+
   '<g class="dg-tile">'+
    '<path class="dg-rim" transform="translate(0 .8)" d="'+d+'"/>'+
    '<path class="dg-face" d="'+d+'"/>'+
    '<path fill="url(#dg-depth)" d="'+d+'"/>'+
    '<path fill="url(#dg-reflection)" d="'+d+'"/>'+
    '<path class="dg-edge" d="'+d+'" stroke="url(#dg-edge)"/>'+
   '</g><text x="'+x+'" y="'+y+'">'+id+'</text></g>';
 }).join('');
 return '<div class="dg-dial"><svg class="dg-wheel" aria-hidden="true" viewBox="-11 -10 83 84">'+
  '<defs>'+
   '<radialGradient id="dg-depth" gradientUnits="userSpaceOnUse" cx="32" cy="32" r="31">'+
    '<stop offset=".48" stop-color="#061e44" stop-opacity=".38"/><stop offset=".515" stop-color="#061e44" stop-opacity=".22"/>'+
    '<stop offset=".62" stop-color="#092554" stop-opacity=".04"/><stop offset=".8" stop-color="#cde6ff" stop-opacity="0"/>'+
    '<stop offset=".95" stop-color="#dcefff" stop-opacity=".09"/><stop offset=".983" stop-color="white" stop-opacity=".23"/>'+
    '<stop offset="1" stop-color="#001c3c" stop-opacity=".18"/></radialGradient>'+
   '<linearGradient id="dg-reflection" x1="0" y1=".07" x2=".95" y2=".95">'+
    '<stop stop-color="white" stop-opacity=".20"/><stop offset=".46" stop-color="#d4e7ff" stop-opacity=".025"/>'+
    '<stop offset=".51" stop-color="#93c8fa" stop-opacity=".015"/><stop offset="1" stop-color="#041a38" stop-opacity=".21"/></linearGradient>'+
   '<linearGradient id="dg-edge" x1=".24" y1="0" x2=".75" y2="1">'+
    '<stop stop-color="#fff" stop-opacity=".52"/><stop offset=".4" stop-color="#bcd8f0" stop-opacity=".1"/>'+
    '<stop offset=".8" stop-color="#153864" stop-opacity=".14"/><stop offset="1" stop-color="#0b2044" stop-opacity=".24"/></linearGradient>'+
   '<linearGradient id="dg-hand" x1="0" y1="0" x2=".16" y2="1">'+
    '<stop stop-color="var(--dg-blue)"/><stop offset=".54" stop-color="var(--deep)"/>'+
    '<stop offset="1" stop-color="var(--dg-ink)"/></linearGradient>'+
  '</defs>'+segments+'<g class="dg-bearing"><g class="dg-needle">'+
   '<path class="dg-arm" fill="url(#dg-hand)" d="M32.95 26.63a5.45 5.45 0 1 0 0 10.74L63 32Z"/>'+
  '</g></g></svg><button class="dg-hub" type="button" aria-label="'+t('顺时针转动指针一圈','Turn the pointer one full circle clockwise')+'"></button></div>';
}
function renderDomains(){
 activeDial?.dispose();
 const guide=$('domainGuide');
 guide.innerHTML='<div class="dg-index">'+domainMark()+'</div><ol>'+B().domains.map(({id},i)=>{
   const scope=domainCopy[id][state.lang];
   return '<li class="domain-entry" tabindex="0" data-index="'+i+'">'+
    domainIcon(i)+'<span class="domain-id">'+id+'</span><span class="domain-name">'+esc(domainName(i))+'</span>'+
    '<p class="domain-copy domain-scope">'+esc(scope).replace('。','。<span class="scope-break"></span>')+'</p></li>';
 }).join('')+'</ol>';
 const wheel=guide.querySelector('.dg-wheel'),rows=all('.domain-entry',guide),sectors=all('.dg-sector',wheel);
 const hub=guide.querySelector('.dg-hub');
 let current,turn=0;
 activeDial=wireDial(hub,wheel.querySelector('.dg-needle'),all('.dg-tile',wheel),()=>{
  highlight();
  return wheel.querySelector('.dg-bearing').getAnimations();
 });
 function highlight(index){
  if(current===index)return;
  current=index;
  for(const item of [...rows,...sectors])item.classList.toggle('dg-on',item.dataset.index===index);
  const on=index!==undefined;
  wheel.classList.toggle('dg-reading',on);
  if(on)activeDial.stop();
  const angle=on?sectorAngle(+index):0;
  turn=angle+360*Math.round((turn-angle)/360);
  wheel.style.setProperty('--turn',turn+'deg');
 }
 const target=e=>e.target.closest('[data-index]')?.dataset.index;
 const focused=()=>guide.querySelector('.domain-entry:focus-visible')?.dataset.index;
 guide.onpointermove=e=>{
  if(e.pointerType!=='touch')highlight(target(e)??focused());
 };
 guide.onpointerleave=e=>{if(e.pointerType!=='touch')highlight(focused())};
 guide.onclick=e=>highlight(target(e));
 for(const row of rows){
  row.onfocus=()=>highlight(row.dataset.index);
  row.onblur=()=>highlight();
  row.onkeydown=e=>{
   if(e.key==='Escape')row.blur();
   if(e.key==='Enter')highlight(row.dataset.index);
  };
 }
}

/* Two independent pickers. Both use the complete current modality, including undisclosed sizes. */
(() => {
  const labels = Array.from({length:7},(_,i)=>i);
  const titleAt = i => domainName(i);
  const shortAt = i => domainShort(i);
  const finite = Number.isFinite;
  const fmtScore = value => finite(value) ? esc(scoreText(value)) : '—';
  const delta = (x,y) => finite(x) && finite(y) ? x-y : null;
  const hue = gap => gap > 0 ? 'dp-blue' : gap < 0 ? 'dp-orange' : '';
  const tag = i => i === 0 ? 'A' : 'B';
  const name = m => m.name || m.id;
  const colorKey = i => '<i class="dp-key dp-'+tag(i)+'" aria-hidden="true"></i>'+tag(i);
  let cleanUp = () => {};

  function testParts(m) {
    const weighted = custom() && mix.areas.some(v=>Math.abs(v-100/7)>=1e-9);
    const core = weighted ? m.adj.reduce((total,v,j)=>total+v*mix.areas[j]/100,0) : m.privateScores.standard;
    return '<div class="dp-parts"><span>'+t('核心领域','Core Domains')+' <b>'+fmt(core)+'</b></span>'+
      '<span>'+t('新领域','New Domains')+' <b>'+fmt(m.privateScores.newDomains)+'</b></span></div>';
  }

  function picker(m,i) {
    const id = 'dp-'+tag(i);
    const status = ['#'+rankOf(m), jevRole(m)||(sizeClass(m)==='u'?t('参数未披露','Size unknown'):sizeText(m.sizeB))].filter(Boolean);
    return '<div class="dp-pick dp-'+tag(i)+'">'+
      '<span class="dp-tag" aria-hidden="true">'+tag(i)+'</span>'+
      '<div class="dp-pickBody"><button id="'+id+'-toggle" type="button" class="dp-toggle" aria-expanded="false" aria-haspopup="dialog" aria-controls="'+id+'-menu" aria-label="'+esc(t('更换模型 ','Change model ')+tag(i)+' · '+name(m))+'">'+
        avatar(m)+'<span>'+esc(name(m))+'</span>'+ico('ChevronDown')+'</button>'+
        '<div class="dp-meta">'+status.map(s=>'<span>'+esc(s)+'</span>').join('')+'<a href="'+esc(modelUrl(m))+'" aria-label="'+esc(t('打开模型详情 ','Open model profile ')+name(m))+'">'+t('详情','Profile')+ico('ArrowUpRight')+'</a></div></div>'+
      '<div class="dp-readout"><div class="dp-score"><span>'+esc(metricName())+'</span><b>'+fmtScore(score(m))+'</b></div>'+
      testParts(m)+'</div>'+
      '<div class="dp-menu" hidden role="dialog" id="'+id+'-menu" aria-label="'+t('选择模型 ','Choose model ')+tag(i)+'">'+
        '<label class="dp-search">'+ico('Search')+'<input type="search" autocomplete="off" spellcheck="false" role="combobox" aria-label="'+t('搜索模型 ','Search for model ')+tag(i)+'" aria-controls="'+id+'-choices" aria-expanded="true" aria-autocomplete="list" placeholder="'+t('搜索模型或发布方','Model or publisher')+'"></label>'+
        '<div class="dp-list" role="listbox" id="'+id+'-choices" aria-label="'+t('可选模型','Available models')+'"></div></div></div>';
  }

  function radar(series) {
    // All spokes share a fixed 0–100 scale. Do not rescale to each pair's range.
    const x=254, y=181, radius=145, tau=Math.PI*2;
    const pos=(i,v=100)=>[x+Math.sin(tau*i/7)*radius*v/100, y-Math.cos(tau*i/7)*radius*v/100].map(v=>+v.toFixed(2));
    const ring=v=>labels.map((_,i)=>pos(i,v).join(',')).join(' ');
    const labelsXY = [[254,16],[392,82],[402,218],[332,349],[176,349],[106,218],[116,82]];
    const paint = (v,i)=>'<polygon class="dp-grid'+(i===0?' dp-rim':'')+'" points="'+ring(v)+'"/>';
    const markers = series.map((values,side)=>{
      const points=values.map((v,i)=>finite(v)?pos(i,v):null);
      const shape=points.every(Boolean) ? '<polygon class="dp-fill" points="'+points.join(' ')+'"/><polygon class="dp-path" pathLength="1" points="'+points.join(' ')+'"/>' : '';
      return '<g class="dp-series dp-'+tag(side)+'">'+shape+points.map((p,i)=>{
        if(!p)return '';
        const [px,py]=p;
        return '<g data-dp-mark="'+i+'" transform="translate('+px+' '+py+')">' +
          (side===0 ? '<circle r="4.7"/>' : '<path d="M0-5.4 5.4 0 0 5.4-5.4 0Z"/>')+'</g>';
      }).join('')+'</g>';
    }).join('');
    const axes = labels.map((_,i)=>{
      const [a,b]=pos(i), [lx,ly]=labelsXY[i], align=i===0?'middle':i<4?'start':'end';
      return '<g data-dp-axis="'+i+'"><path class="dp-ray" d="M'+x+' '+y+'L'+a+' '+b+'"/>'+
        '<text x="'+lx+'" y="'+ly+'" text-anchor="'+align+'" dominant-baseline="middle"><tspan class="dp-code">D'+(i+1)+' </tspan>'+esc(shortAt(i))+'</text></g>';
    }).join('');
    const scales = [0,25,50,75,100].map(v=>'<text class="dp-scale" x="'+(x-6)+'" y="'+(pos(0,v)[1]+3)+'" text-anchor="end">'+v+'</text>').join('');
    const hit = labels.map((_,i)=>{
      const [a,b]=pos(i-.5,185),[c,d]=pos(i+.5,185);
      return '<path data-dp-hit="'+i+'" d="M'+x+' '+y+'L'+a+' '+b+'L'+c+' '+d+'Z" fill="transparent"/>';
    }).join('');
    return '<div class="dp-radar"><div class="dp-plot"><svg viewBox="0 0 508 366" role="img" aria-label="'+
      t('七域雷达图。中心为 0，外圈为 100，详细数值见分数表。','Seven-domain radar, 0 at the center and 100 at the edge. Values are in the comparison table.')+'">'+
      [100,75,50,25].map(paint).join('')+axes+markers+scales+hit+'</svg>'+
      '<div class="dp-tip" hidden aria-hidden="true"></div></div></div>';
  }

  const marginText=gap=>gap!==0&&Math.abs(gap)<.005?'&lt;0.01':Math.abs(gap).toFixed(2);
  function lead(gap){
    if(!finite(gap))return '—';
    if(!gap)return t('持平','Tie');
    const winner=gap>0?'A':'B';
    const margin=marginText(gap);
    return '<b>'+winner+'</b><span>'+t(' 领先 ',' by ')+'</span><b>'+margin+'</b>';
  }
  function unit(){
    return t('分','pts');
  }
  // Only the seven domain scores contribute. The overall row is not an eighth vote.
  function summary(series){
    const gaps=labels.map(i=>delta(series[0][i],series[1][i]));
    const paired=gaps.filter(finite);
    const counts=[paired.filter(v=>v>0).length,paired.filter(v=>v<0).length];
    const ties=paired.length-counts[0]-counts[1];
    const max=Math.max(0,...paired.map(Math.abs));
    const widest=labels.filter(i=>max>0&&Math.abs(gaps[i])===max);
    const domains=widest.map(i=>'D'+(i+1)+' '+esc(shortAt(i))).join(' / ');
    const value=paired.length?marginText(max)+' '+unit():'—';
    return '<div class="dp-summary" aria-live="polite" aria-atomic="true">'+
      '<div class="dp-wins">'+t('领先领域数','Domains led')+
      counts.map((n,i)=>'<span class="dp-'+tag(i)+'">'+colorKey(i)+' <b>'+n+'</b></span>').join('')+
      (ties?'<span>'+t('持平 ',ties===1?'Tie ':'Ties ')+'<b>'+ties+'</b></span>':'')+'</div>'+
      '<div class="dp-best">'+t('最大分差','Largest gap')+
      (domains?' <strong>'+domains+'</strong>':'')+' <b>'+value+'</b></div></div>';
  }

  function comparison(series,models) {
    // Both bars use the same origin and the same 0–100 range as the radar.
    // The third column names the leader, independent of the order of the picks.
    const rows=labels.map(i=>[series[0][i],series[1][i]]);
    const bar=(value,side)=>{
      const w=finite(value)?Math.max(0,Math.min(100,value)):0;
      return '<div class="dp-reading dp-'+tag(side)+'">'+
        '<span class="dp-id">'+tag(side)+'</span><span class="dp-v">'+fmtScore(value)+'</span>'+
        '<span class="dp-track" aria-hidden="true"><i style="width:'+w.toFixed(5)+'%"></i></span></div>';
    };
    const row=(values,i)=>{
      const gap=delta(...values), sum=i===labels.length;
      const label=sum?esc(metricName()):'<span class="dp-code">D'+(i+1)+'</span> '+esc(shortAt(i));
      const guide=sum?'':' tabindex="0" data-dp-row="'+i+'"';
      const full=sum?'':' title="'+esc(titleAt(i))+'" aria-label="'+esc(titleAt(i))+'"';
      return '<tr'+guide+'><th scope="row"'+full+'>'+label+'</th>'+
        '<td>'+values.map(bar).join('')+'</td>'+
        '<td class="dp-lead '+hue(gap)+'">'+lead(gap)+'</td></tr>';
    };
    const max='100';
    return '<div class="dp-results"><table aria-label="'+t('评测成绩与领先分差','Scores and leads by domain')+'">'+
      '<colgroup><col class="dp-names"><col><col class="dp-margins"></colgroup>'+
      '<thead><tr><th scope="col">'+t('评测领域','Domain')+'</th>'+
      '<th scope="col"><div class="dp-ruler"><span>'+t('分数','Scores')+'</span>'+
      '<div aria-hidden="true"><span>0</span><span>50</span><span>'+max+'</span></div></div></th>'+
      '<th scope="col">'+t('领先','Lead')+' <small>('+unit()+')</small></th></tr></thead>'+
      '<tbody>'+rows.map(row).join('')+'</tbody><tfoot>'+row(models.map(score),labels.length)+'</tfoot></table></div>';
  }

  function wirePicker(container, models, i, ordered, choose, signal) {
    const pick=container.querySelector('.dp-pick.dp-'+tag(i));
    const toggle=pick.querySelector('.dp-toggle'), menu=pick.querySelector('.dp-menu');
    const input=menu.querySelector('input'), list=menu.querySelector('.dp-list');
    const shared={signal};
    let filtered=[], index=0;
    const hide=(returnFocus=false)=>{
      if(menu.hidden)return;
      menu.hidden=true;
      toggle.setAttribute('aria-expanded','false');
      input.removeAttribute('aria-activedescendant');
      if(returnFocus)toggle.focus({preventScroll:true});
    };
    function active(next){
      if(!filtered.length)return;
      index=Math.min(filtered.length-1,Math.max(0,next));
      list.querySelector('.dp-current')?.classList.remove('dp-current');
      const option = list.children[index];
      option.classList.add('dp-current');
      input.setAttribute('aria-activedescendant',option.id);
      const start=option.offsetTop, end=start+option.offsetHeight;
      if(start<list.scrollTop)list.scrollTop=start;
      else if(end>list.scrollTop+list.clientHeight)list.scrollTop=end-list.clientHeight;
    }
    function match(){
      const terms=searchTerms(input.value);
      filtered=ordered.filter(({m,key})=>m.id!==models[1-i].id&&terms.every(term=>key.includes(term)));
      input.removeAttribute('aria-activedescendant');
      list.innerHTML=filtered.map(({m,rank},j)=>{
        const selected=m.id===models[i].id;
        return '<div role="option" aria-selected="'+selected+'" data-dp-option="'+j+'" id="dp-'+tag(i)+'-opt-'+j+'">'+
          '<span>#'+rank+'</span><div>'+esc(name(m))+'<small>'+esc([m.org,sizeClass(m)==='u'?'':sizeText(m.sizeB),jevRole(m)].filter(Boolean).join(' · '))+'</small></div><b>'+fmtScore(score(m))+'</b></div>';
      }).join('')||'<div class="dp-empty">'+t('未找到其他匹配模型','No other models match')+'</div>';
      list.scrollTop=0;
      active(input.value?0:filtered.findIndex(({m})=>m.id===models[i].id));
    }
    toggle.addEventListener('click',()=>{
      if(!menu.hidden){hide();return}
      menu.hidden=false;
      toggle.setAttribute('aria-expanded','true');
      input.value='';match();input.focus({preventScroll:true});
      const rect=menu.getBoundingClientRect();
      if(rect.bottom>window.innerHeight-12)menu.scrollIntoView({block:'nearest',behavior:'instant'});
    },shared);
    input.addEventListener('input',match,shared);
    input.addEventListener('keydown',event=>{
      if(event.isComposing)return;
      if(event.key==='Escape'){event.preventDefault();event.stopPropagation();hide(true)}
      else if(event.key==='Enter'){event.preventDefault();if(filtered[index])choose(i,filtered[index].m.id)}
      else if(['ArrowUp','ArrowDown'].includes(event.key)){event.preventDefault();active(index+(event.key==='ArrowDown'?1:-1))}
      else if(event.key==='Tab')hide(true);
    },shared);
    list.addEventListener('pointerdown',event=>{if(event.pointerType==='mouse')event.preventDefault()},shared);
    list.addEventListener('click',event=>{
      const item=event.target.closest('[data-dp-option]');
      if(item)choose(i,filtered[+item.dataset.dpOption].m.id);
    },shared);
    const dismiss=event=>{if(!menu.contains(event.target)&&!toggle.contains(event.target))hide()};
    listen(document,'pointerdown',dismiss,{signal,capture:true});
    listen(document,'focusin',dismiss,shared);
  }

  function interact(container,series,signal) {
    const tip=container.querySelector('.dp-tip'), plot=container.querySelector('.dp-plot');
    let current=-1;
    const items=container.querySelectorAll('[data-dp-axis],[data-dp-row],[data-dp-mark]');
    function highlight(i,show){
      if(i!==current){
        items.forEach(el=>el.classList.toggle('dp-highlight',Number(el.dataset.dpAxis??el.dataset.dpRow??el.dataset.dpMark)===i));
        current=i;
        if(i>=0){
          tip.innerHTML='<strong>'+esc(titleAt(i))+'</strong>'+series.map((values,j)=>'<span>'+colorKey(j)+'<b>'+fmtScore(values[i])+'</b></span>').join('');
          tip.dataset.side= i>0&&i<=3?'left':'right';
          tip.dataset.top= i>=3&&i<=4?'true':'false';
        }
      }
      tip.hidden=i<0||!show;
    }
    const rows=container.querySelectorAll('[data-dp-row]');
    // A resize or keyboard scroll can put new content under a stationary
    // pointer. Only actual motion should override a focused row.
    const restoreFocus=()=>{
      const focused=container.querySelector('[data-dp-row]:focus-visible');
      highlight(focused?+focused.dataset.dpRow:-1,false);
    };
    for(const row of rows){
      const i=+row.dataset.dpRow;
      row.addEventListener('pointermove',()=>highlight(i,false),{signal});
      row.addEventListener('pointerleave',restoreFocus,{signal});
      row.addEventListener('focus',()=>highlight(i,false),{signal});
      row.addEventListener('blur',()=>highlight(-1,false),{signal});
      row.addEventListener('keydown',event=>{
        if(['ArrowDown','ArrowUp'].includes(event.key)){
          event.preventDefault();
          rows[(i+(event.key==='ArrowDown'?1:rows.length-1))%rows.length].focus({preventScroll:true});
        }
      },{signal});
    }
    for(const input of ['pointermove','pointerdown']){
      plot.addEventListener(input,e=>{if(e.target.dataset.dpHit!==undefined)highlight(+e.target.dataset.dpHit,true)},{signal});
    }
    plot.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')restoreFocus()},{signal});
    listen(document,'pointerdown',e=>{if(!plot.contains(e.target))highlight(-1,false)},{signal});
    listen(document,'keydown',e=>{if(e.key==='Escape')highlight(-1,false)},{signal});
  }

  renderDuel=()=>{
    cleanUp();
    const root=$('duel');
    if(!root)return;
    const abort=new AbortController(), {signal}=abort;
    let observer;
    cleanUp=()=>{abort.abort();observer?.disconnect()};
    const all=B().models;
    if(all.length<2){
      root.textContent=t('当前榜单不足两个模型，暂时无法对比。','At least two models are needed for comparison.');
      return;
    }
    const ids=state.pairs[state.mode];
    const a=all.find(m=>m.id===ids?.[0])||all[0];
    const b=all.find(m=>m.id===ids?.[1]&&m.id!==a.id)||all.find(m=>m.id!==a.id);
    const models=[a,b], series=models.map(m=>dvals(m));
    state.pairs[state.mode]=models.map(m=>m.id);
    const ordered=all.map(m=>({m,rank:rankOf(m),key:norm([m.id,name(m),m.org].join(' '))})).sort((u,v)=>u.rank-v.rank);
    const noReference=state.mode==='vision'&&reference&&!all.some(m=>m.id===refId);
    root.innerHTML='<div class="dp-frame"><div class="dp-duo">'+picker(a,0)+
      '<button class="dp-swap" type="button" aria-label="'+t('交换两个模型','Swap models')+'" title="'+t('交换两个模型','Swap models')+'">'+ico('ArrowLeftRight')+'</button>'+
      picker(b,1)+'</div><div class="dp-body">'+radar(series)+comparison(series,models)+'</div>'+
      '<div class="dp-footer">'+summary(series)+'<div class="dp-notes"><span>'+t('按未舍入的成绩计算差值。','Differences use unrounded scores.')+'</span>'+
      (noReference?'<span>'+t('文本榜参考模型暂无视觉榜成绩。','The text reference model has no vision score.')+'</span>':'')+'</div></div></div>';
    const compare=pair=>{
      state.pairs[state.mode]=pair;
      state.sharePair=true;
      syncView('compare');
      renderDuel();
    };
    const choose=(i,id)=>{
      const next=[...state.pairs[state.mode]];
      if(next[1-i]===id)return;
      next[i]=id;
      compare(next);
      root.querySelector('.dp-'+tag(i)+' .dp-toggle').focus({preventScroll:true});
    };
    [0,1].forEach(i=>wirePicker(root,models,i,ordered,choose,signal));
    root.querySelector('.dp-swap').addEventListener('click',()=>{
      compare([b.id,a.id]);
      root.querySelector('.dp-swap').focus({preventScroll:true});
    },{signal});
    interact(root,series,signal);
    if(typeof IntersectionObserver!=='undefined'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const frame=root.firstElementChild;
      observer=new IntersectionObserver(([entry])=>{
        if(entry.isIntersecting){frame.classList.add('dp-enter');observer.disconnect()}
      },{threshold:.12});
      observer.observe(frame);
    }
  };
})();

// Filters preserve the rank in the complete board.
function norm(s){
 return s.normalize('NFKC').toLowerCase().replace(/[\s_./·()‐‑‒–—−•●◦▪*‣-]/gu,'');
}
function searchTerms(value){
 return value.trim().split(/\s+/).map(norm).filter(term=>term&&term!=='+');
}
// Put the landmarks at equal intervals and spread dense runs of models between them.
// Sizes that read identically share a stop, but class membership uses the raw count.
let sizeStops=[],landmarks=[];
function sizes(){
 const values=B().models.map(m=>m.sizeB).filter(Number.isFinite).map(sliderSize);
 if(!values.length){landmarks=[];sizeStops=[];return []}
 const first=Math.min(...values),last=Math.max(...values);
 landmarks=[first,...[1,5,10,20].filter(n=>n>first&&n<last),last];
 const stops=[...new Set([...values,...landmarks])].sort((a,b)=>a-b);
 const indexes=landmarks.map(n=>stops.indexOf(n));
 sizeStops=stops.map((n,i)=>{
  const j=indexes.findIndex(k=>k>=i);
  if(j<=0)return 0;
  const along=(n-landmarks[j-1])/(landmarks[j]-landmarks[j-1]);
  const order=(i-indexes[j-1])/(indexes[j]-indexes[j-1]);
  return Math.round(1000*(j-1+(along+order)/2)/(indexes.length-1));
 });
 return stops;
}
function nearestStop(point){
 return sizeStops.reduce((best,v,i)=>Math.abs(v-point)<Math.abs(sizeStops[best]-point)?i:best,0);
}
const colValue=(m,k)=>k==='score'?score(m):k==='size'?m.sizeB:dvals(m)[Number(k)];
const currentKey=()=>state.sort==='size'?'score':state.sort;
const keyName=k=>k==='score'?metricName():k==='size'?t('参数量','Size'):domainShort(+k);
let fullList=[],visibleRows=[],ranks=new Map(),sizesB=[],lastScroll=0;
function compareOn(key,down=true){
 return (a,b)=>{
  const x=colValue(a,key),y=colValue(b,key);
  if(!Number.isFinite(x)||!Number.isFinite(y))return Number.isFinite(x)?-1:Number.isFinite(y)?1:0;
  return (down?-1:1)*(x-y)||(score(b)-score(a));
 }
}
// Invalidate the row cache when the ranking, wording or scoring rules change.
let tableRows=null;
function rankAll(){
 tableRows=null;
 if(custom())computeMix();
 const key=currentKey(),sorted=[...B().models].sort(compareOn(key));
 ranks.clear();

 let last=null,rank=0;
 sorted.forEach((m,i)=>{
  const s=colValue(m,key);
  if(s!==last)rank=i+1;
  last=s;ranks.set(m.id,rank);
 });
 rankBySize(sorted,key);
 fullList=sorted.sort(compareOn(state.sort,state.desc));
}
function sizeInit(band='all'){
 sizesB=sizes();state.min=0;state.max=Math.max(0,sizesB.length-1);
 state.leaders=sizesB.length>0&&band==='leaders';
 for(const el of [$('minSize'),$('maxSize')]){el.max=1000;el.disabled=!sizesB.length}
 if(classKeys.includes(band)){
  const [lo,hi]=rangeForBand(band);
  if(lo!==undefined){state.min=lo;state.max=hi}
 }
}
function updateSize(){
 $('rail').hidden=$('resetSize').hidden=!sizesB.length;
 if(!sizesB.length){
  syncSizeLegend(true,0,0);
  $('sizeValue').title=$('sizeValue').textContent=t('未披露','Undisclosed');
  $('resetSize').disabled=true;
  return;
 }
 const max=sizesB.length-1,lo=state.min,hi=state.max,full=!lo&&hi===max;
 syncSizeLegend(full,lo,hi);
 $('sizeValue').title=t('全部模型包括未披露参数量的模型。缩小范围后，只显示参数量已知的模型。','All sizes includes undisclosed sizes. A narrower range shows models with known sizes only.');
 $('sizeValue').textContent=full?t('全部','All sizes'):(lo===hi?sizeText(sizesB[lo]):sizeText(sizesB[lo])+' – '+sizeText(sizesB[hi]));
 $('resetSize').disabled=full&&!state.leaders;
 $('minSize').value=sizeStops[lo];$('maxSize').value=sizeStops[hi];
 for(const [id,n] of [['minSize',lo],['maxSize',hi]])$(id).setAttribute('aria-valuetext',sizeText(sizesB[n]));
 $('minSize').style.zIndex=hi===max&&lo===max?'4':'2';
 Object.assign($('activeRange').style,{left:sizeStops[lo]/10+'%',right:100-sizeStops[hi]/10+'%'});
}
function renderSlider(){
 $('minSize').setAttribute('aria-label',t('最小参数规模','Minimum model size'));
 $('maxSize').setAttribute('aria-label',t('最大参数规模','Maximum model size'));
 $('resetSize').innerHTML=ico('RefreshCw')+t('重置','Reset');
 $('ticks').innerHTML=landmarks.map((v,i)=>{
  const label=v<.8?sizeText(v):v+'B';
  return '<span style="left:'+100*i/(landmarks.length-1)+'%">'+label+'</span>';
 }).join('');
 updateSize();
}
function trackIcon(mode){
 const drawing=mode==='text'?
  '<rect x="3.25" y="2.75" width="17.5" height="18.5" rx="3.1"/><g class="type-lines"><path pathLength="1" d="M7.3 8h9.4"/><path pathLength="1" d="M7.3 12h9.4"/><path pathLength="1" d="M7.3 16h5.4"/></g>':
  '<rect x="2.5" y="3.5" width="19" height="17" rx="3.25"/><circle class="sky" cx="15.9" cy="8.9" r="1.85" fill="currentColor" stroke="none"/><path class="hills" pathLength="1" d="M3 16.9 8.3 11.6Q9.25 10.65 10.2 11.6L16 17.4 19.3 14.2Q20.2 13.3 21.4 14.5"/>';
 return '<svg class="track-icon" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" fill="none" aria-hidden="true">'+drawing+'</svg>';
}
function renderTabs(){
 const group=$('tracks');
 group.setAttribute('aria-label',t('榜单模态','Leaderboard modality'));
 for(const b of group.querySelectorAll('button')){
  const mode=b.dataset.mode;
  b.setAttribute('aria-pressed',state.mode===mode);
  const label=mode==='text'?t('文本榜','Text'):t('视觉榜','Vision');
  if(group.dataset.lang!==state.lang)b.innerHTML=trackIcon(mode)+label+'<span>'+DATA[mode].models.length+'</span>';
 }
 // Slide a single clipped print over the two real buttons. The moving
 // edge reverses the ink exactly where it crosses a letter or pictogram.
 if(group.dataset.lang!==state.lang){
  let print=group.querySelector('.track-print');
  if(!print){
   print=document.createElement('div');print.className='track-print';
   print.setAttribute('aria-hidden','true');group.append(print);
  }
  print.innerHTML=all('button',group).map(b=>'<div class="track-caption">'+b.innerHTML+'</div>').join('');
  group.dataset.lang=state.lang;
 }
 const title=state.mode==='text'?t('文本榜','Text leaderboard'):t('视觉榜','Vision leaderboard');
 for(const label of all('.active-board'))label.innerHTML=trackIcon(state.mode)+title;
}
function metricControls(){
 const opts=[['public',t('安全指数','Security Index')],['custom',t('自定义分','Custom Score')]];
 $('metricBtn').innerHTML=metricName()+ico('ChevronDown');
 $('metricMenu').innerHTML=opts.map(([id,name])=>'<button data-metric="'+id+'" aria-pressed="'+(id===state.metric)+'">'+esc(name)+(id===state.metric?ico('Check'):'')+'</button>').join('');
 $('domainList').innerHTML=['score',...B().domains.map((_,i)=>String(i))].map(key=>'<button data-rank="'+key+'" aria-pressed="'+(state.sort===key)+'">'+(key==='score'?metricName():esc(domainName(+key)))+'</button>').join('');
}
function hero(){
 const meta=B().meta;
 $('heading').innerHTML=t('<span>网络安全</span><span><em>决策</em>模型榜单</span>', '<span>Cybersecurity</span> <span><em>Decision</em> Benchmark</span>');
 benchmarkLabels();
 $('stats').innerHTML=[[whole(meta.modelCount),t('参评模型','Models')],[whole(meta.totalQuestions),t('评测题目','Questions')],[7,t('评测领域','Domains')]].map(([x,y])=>
   '<span><b>'+x+'</b>'+y+'</span>').join('')+boardRelease(meta);
}
function setMetric(value){
 if(value!=='public' && value!=='custom')return;
 clearTimeout(mix.timer);mix.timer=0;
 state.metric=value;state.sort='score';state.desc=true;mix.expanded=custom();
 metricControls();rankAll();renderMix();filterAll(true);renderDuel();
 syncView();
}
function setRank(key,toggle=false){
 state.desc=toggle&&state.sort===key?!state.desc:true;
 state.sort=key;metricControls();rankAll();renderMix();filterAll(true);
}
// Both measured TypeSafe releases share one colour. Only refId drives the threshold.
const jevVersions=[...new Set([refId,previousJevId].filter(Boolean))];
const isTypeSafeJev=m=>jevVersions.includes(m.id);
const jevShort=m=>m.name.replace(/^TypeSafe /,'');
function filterAll(animate=false){
 updateSize();
 const terms=searchTerms($('query').value), full=!sizesB.length||(!state.min&&state.max===sizesB.length-1);
 const reference=getModel(refId);
 $('mixGuide').hidden=!custom()||currentKey()!=='score';
 visibleRows=fullList.filter(m=>{
   if(reference&&mix.ref==='above'&&chartScore(m)<chartScore(reference))return false;
   if(state.leaders&&!(classStanding(m)?.rank<=3))return false;
   if(!full&&(!Number.isFinite(m.sizeB)||sliderSize(m.sizeB)<sizesB[state.min]||sliderSize(m.sizeB)>sizesB[state.max]))return false;
   if(!terms.length)return true;
   const q=norm([m.name,m.org,m.id].join(' '));
   return terms.every(k=>q.includes(k));
 });
 state.offset=0;
 const n=visibleRows.length,notes=[];
 const referenceKey=$('sizeLegend').querySelector('.jev-key');
 if(referenceKey){
  const versions=jevVersions.map(getModel).filter(m=>visibleRows.includes(m));
  referenceKey.hidden=!versions.length;
  referenceKey.lastElementChild.textContent=versions.map((m,i)=>i?jevShort(m).replace(/^Jev /,''):jevShort(m)).join(' / ');
 }
 if(state.leaders||!full||mix.ref!=='all'||terms.length)notes.push(t('已筛选 ','Showing ')+n+' / '+B().models.length+t(' 个模型，保留全榜名次',' models · Global ranks')+' <button data-cmd="clear">'+t('清空筛选','Clear filters')+'</button>');
 if(state.sort!=='score'||!state.desc)notes.push(t('按 ','Sort by ')+keyName(state.sort)+' '+(state.desc?'↓':'↑')+' <button data-cmd="normal">'+t('恢复总分排序','Reset order')+'</button>');
 $('filtersNote').innerHTML=notes.join('　 ·　 ');$('filtersNote').hidden=!notes.length;
 $('count').textContent=n+t(' 个模型',n===1?' model':' models');
 const byDomain=t('按领域查看','By domain');
 const chosen=currentKey()!=='score';
 const domainButton=$('domainsBtn');
 domainButton.innerHTML=(chosen?'<span>'+esc(keyName(currentKey()))+'</span><span>'+byDomain+'</span>':byDomain)+ico('ChevronDown');
 domainButton.classList.toggle('filtered',chosen);
 domainButton.setAttribute('aria-label',chosen?byDomain+' · '+domainName(+currentKey()):byDomain);
 $('resetSort').hidden=state.sort==='score'&&state.desc;const reset=t('恢复总分排序','Reset to overall ranking');
 $('resetSort').setAttribute('aria-label',reset);
 $('resetSort').title=reset;
 $('resetSort').innerHTML=ico('RefreshCw')+'<span>'+t('按总分','By score')+'</span>';
 $('plotTitle').textContent=currentKey()==='score'?metricName():keyName(currentKey())+' · '+t('领域得分','Domain Score');
 renderTable();renderChart(animate);
}
function buildTable(){
 prepareScores();
 const headers=['score',...B().domains.map((_,i)=>String(i)),'size'];
 const label=t('模型名称','Model');
 const th=headers.map(scoreHeader).join('');
 const rows=fullList.map(m=>{
   const r=ranks.get(m.id);
   const moved=custom()&&currentKey()==='score'?rankDelta(m):0;
   const change=moved?'<em class="row-move '+(moved>0?'up':'down')+'">'+(moved>0?'▲':'▼')+Math.abs(moved)+'</em>':'';
   const vals=dvals(m).map((value,i)=>domainCell(m,value,i)).join('');
   const label=m.org;
   const byline=jevRole(m)?'<span class="'+(m.id===refId?'referenceTag':'jev-version')+'">'+jevRole(m)+'</span>':label?'<span class="publisher" aria-label="'+t('发布方','Publisher')+' '+esc(label)+'">'+esc(label)+'</span>':'';
   return '<tr data-row="'+esc(m.id)+'"><td class="position"><b>'+r+'</b>'+change+'</td><td class="modelName"><a class="modelLink" href="'+esc(modelUrl(m))+'">'+avatar(m)+'<span class="modelText">'+esc(m.name)+'<small>'+mobileRank(m)+byline+'</small></span></a></td>'+
    indexCell(m)+vals+sizeCell(m)+'</tr>';
 }).join('');
 $('matrix').innerHTML='<thead><tr><th class="position" scope="col">'+t('排名','Rank')+'</th><th class="modelName" scope="col">'+label+'</th>'+th+'</tr></thead><tbody>'+rows+'</tbody>';
 tableRows=new Map(all('tbody tr',$('matrix')).map(el=>[el.dataset.row,el]));
}
function renderTable(){
 closeScoreNote();
 if(!tableRows)buildTable();
 // Slider drags only insert or remove the rows that cross the range boundary.
 const body=$('matrix').tBodies[0],wanted=new Set(visibleRows.map(m=>m.id));
 let after=null;
 for(let i=fullList.length-1;i>=0;i--){
   const id=fullList[i].id,row=tableRows.get(id);
   if(!wanted.has(id)){
     if(row.parentNode)row.remove();
   }else{
     if(!row.parentNode)body.insertBefore(row,after);
     after=row;
   }
 }
 $('emptyTable').hidden=!!visibleRows.length;
 $('emptyTable').innerHTML=t('没有符合条件的模型','No matching models')+' <button data-cmd="clear">'+t('清空筛选','Clear filters')+'</button>';
 $('scorebox').scrollTop=0;
}
function searchHint(){
 $('query').placeholder=innerWidth<=1100?t('搜索','Search'):innerWidth<=1210?t('搜索模型','Find model'):t('搜索模型或发布方','Model or publisher');
}
function renderHome(){
 hero();renderTabs();renderSizeLegend();renderSlider();metricControls();
 searchHint();$('query').setAttribute('aria-label',t('搜索模型或发布方','Model or publisher'));
 $('loupe').innerHTML=ico('Search');
 $('scorebox').setAttribute('aria-label',t('滚动查看完整排行榜','Scrollable results table'));
 $('backChart').innerHTML=ico('ArrowUp')+t('返回排行','Rankings');
 $('domainViews').setAttribute('aria-label',t('领域列显示内容','Show domain scores or ranks'));
 $('prevPage').innerHTML=$('nextPage').innerHTML=ico('ChevronRight');
 $('prevPage').setAttribute('aria-label',t('向前滚动','Scroll backward'));$('nextPage').setAttribute('aria-label',t('向后滚动','Scroll forward'));
 $('cursor').setAttribute('aria-label',t('浏览全部模型','Browse the ranking'));
 rankAll();renderMix();filterAll(true);renderDuel();renderScoring();renderFrontier();renderDomains();
 navStatus();
}
function selectMode(mode){
 if(state.mode===mode||!DATA[mode])return;
 mix.ref='all';state.mode=mode;state.sort='score';state.desc=true;$('query').value='';
 sizeInit($('tableBand').value);
 renderHome();
 syncView();
 if(!reduced.matches){
  $('stats').animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],
    {duration:300,easing:'ease-out'});
 }
}
function clearAll(){
 mix.ref='all';sizeInit();$('query').value='';renderMix();filterAll();
}
function navStatus(){
 let which='ranking';for(const id of ['results','frontier','compare','domains','scoring'])if($(id).getBoundingClientRect().top<=innerHeight*.32)which=id;
 if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-5)which='scoring';
 for(const a of all('#nav a')){
  if(a.classList.contains('active')===(a.dataset.jump===which))continue;
  a.classList.toggle('active',a.dataset.jump===which);
  if(a.dataset.jump===which)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
 }
}
function initialSize(){
 const initial=urlQ.get('size');
 sizeInit(initial==='leaders'?'leaders':sizeBands.find(b=>b.en.toLowerCase()===initial)?.key);
}
// Multi-page anchor history can also restore an earlier query in the same document.
function restoreBoard(){
 clearTimeout(mix.timer);mix.timer=0;
 state.lang=urlQ.get('lang')==='zh'?'zh':'en';
 state.mode=urlQ.get('modality')==='vision'?'vision':'text';
 state.metric=urlQ.get('metric')==='custom'?'custom':'public';
 state.sort='score';state.desc=true;
 mix.ref='all';mix.expanded=custom();
 if(urlQ.has('theme'))setTheme(urlQ.get('theme')==='dark');
 restorePair(urlQ);readMix();initialSize();refreshSite();
}
function initHome(){
 drawBenchmark();
 initialSize();
 refreshSite();wireSizeLegend();wireMix();
 listen(window,'resize',searchHint);
 let pending=0;
 const schedule=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>filterAll())};
 function adjust(lower,index){
  if(!sizesB.length)return;
  const k=lower?'min':'max';
  const next=lower?clamp(index,0,state.max):clamp(index,state.min,sizesB.length-1);
  $(k+'Size').value=sizeStops[next];
  if(next===state[k]&&!state.leaders)return;
  state.leaders=false;state[k]=next;updateSize();schedule();
 }
 for(const key of ['min','max']){
  const input=$(key+'Size');
  input.oninput=()=>adjust(key==='min',nearestStop(+input.value));
  input.onkeydown=e=>{
   const step={ArrowLeft:-1,ArrowDown:-1,ArrowUp:1,ArrowRight:1,PageUp:5,PageDown:-5,Home:-sizesB.length,End:sizesB.length}[e.key];
   if(!step)return;
   e.preventDefault();adjust(key==='min',state[key]+step);
  };
 }
 $('rail').addEventListener('pointerdown',e=>{
  if(!sizesB.length||e.target.tagName==='INPUT'||e.button!==0)return;
  const b=$('rail').getBoundingClientRect(),point=1000*(e.clientX-b.left)/b.width;
  const lower=point<(sizeStops[state.min]+sizeStops[state.max])/2;
  adjust(lower,nearestStop(point));
  $(lower?'minSize':'maxSize').focus({preventScroll:true});
 });
 $('resetSize').onclick=()=>{sizeInit();filterAll(true)};
 $('query').oninput=schedule;
 $('resetSort').onclick=()=>{setRank('score');revealColumn('score')};
 $('backChart').onclick=()=>document.querySelector('.switchRow').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
 listen(document,'click',e=>{
  const b=e.target.closest('button');
  for(const [id,list] of [['metricBtn','metricMenu'],['domainsBtn','domainList']]){
    $(list).hidden=b!==$(id)||!$(list).hidden;$(id).setAttribute('aria-expanded',!$(list).hidden);
  }
  if(!b)return;
  const d=b.dataset;
  if(d.mode&&b.closest('#tracks'))selectMode(d.mode);
  if(d.metric)setMetric(d.metric);
  if(d.cmd==='normal')setRank('score');
  if(d.cmd==='clear')clearAll();
  if(d.sort){
   setRank(d.sort,true);revealColumn(d.sort);
   if(!e.detail)$('matrix').querySelector('th[aria-sort] button')?.focus({preventScroll:true});
  }
  if(d.rank){setRank(d.rank);revealColumn(d.rank)}
 });
 listen(document,'keydown',e=>{
  if(e.key==='Escape'){$('metricMenu').hidden=$('domainList').hidden=true;['metricBtn','domainsBtn'].forEach(id=>$(id).setAttribute('aria-expanded','false'));hideTip()}
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!document.querySelector('dialog[open]')&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();$('results').scrollIntoView();$('query').focus({preventScroll:true})}
 });
 listen(window,'scroll',()=>{hideTip();cancelAnimationFrame(lastScroll);lastScroll=requestAnimationFrame(navStatus)},{passive:true});
 wireChart();wireScores();
 const initialHash=location.hash;
 if(['#results','#frontier','#compare','#domains','#scoring','#inside'].includes(initialHash)){
  requestAnimationFrame(()=>{
   document.getElementById(initialHash.slice(1))?.scrollIntoView({behavior:'instant'});
  });
 }
}

// A class is a fixed population, even when a filter narrows the table.
// sorted is always descending on the active metric, before any display sort.
const classRanks=new Map();
const classStanding=m=>classRanks.get(m.id)||null;
const sizeRankLabel=band=>classLabel(band)+t('模型排名',' model rank');
function rankBySize(sorted,key){
 classRanks.clear();
 for(const band of classKeys){
  const pool=sorted.filter(m=>sizeClass(m)===band);
  let prev,rank=0;
  pool.forEach((m,index)=>{
   const value=colValue(m,key);
   if(prev!==value)rank=index+1;
   prev=value;
   classRanks.set(m.id,{rank,count:pool.length});
  });
 }
}
function rangeForBand(k){
 const indexes=B().models.filter(m=>sizeClass(m)===k).map(m=>sizesB.indexOf(sliderSize(m.sizeB))).sort((a,b)=>a-b);
 return [indexes[0],indexes.at(-1)];
}
const bandLimits=new Map();
const sizeLeadersLabel=()=>t('各档前三','Top 3 per Size');
function renderSizeLegend(){
 const allSizes=t('全部尺寸','All sizes');
 const leaders=sizeLeadersLabel();
 const label=t('按模型尺寸筛选','Filter by model size');
 const buttons=classKeys.map(k=>{
  const limits=rangeForBand(k);
  bandLimits.set(k,limits);
  const n=B().models.filter(m=>sizeClass(m)===k).length;
  const title=classLabel(k)+' · '+classRange(k)+' · '+n+t(' 个模型',' models');
  return '<button data-band="'+k+'" title="'+esc(title)+'" aria-label="'+esc(title)+'"'+(!n?' disabled':'')+'><i></i>'+classLabel(k)+'<small>'+esc(classRange(k))+'</small></button>';
 });
 $('sizeLegend').innerHTML='<div class="class-tabs" role="group" aria-label="'+label+'"><button data-band="all">'+t('全部','All')+'</button>'+buttons.join('')+
  '<button data-band="leaders"'+(!sizesB.length?' disabled':'')+' aria-label="'+leaders+'" title="'+t('查看每个尺寸档的前三名，含并列','Show the first three places in each size class, including ties')+'">'+ico('Crown')+'<span class="long-key">'+leaders+'</span><span class="short-key" aria-hidden="true">'+t('前三','Top 3')+'</span></button></div>'+
  '<div class="size-key">'+
  (getModel(refId)?'<span class="jev-key"><i></i><span></span></span>':'')+
  '<a href="#frontier"><svg aria-hidden="true" viewBox="0 0 18 18" fill="currentColor"><circle cx="3" cy="13" r="1.6"/><circle cx="6" cy="8" r="1.6"/><circle cx="10" cy="11" r="1.6"/><circle cx="14" cy="4" r="1.6"/><circle cx="15" cy="8" r="1.6"/></svg>'+t('尺寸分析','Sizes')+ico('ArrowRight')+'</a></div>';
 const select=$('tableBand');
 select.disabled=!sizesB.length;
 select.setAttribute('aria-label',label);
 select.innerHTML='<option value="all">'+allSizes+'</option>'+classKeys.map(k=>'<option value="'+k+'"'+(bandLimits.get(k)[0]===undefined?' disabled':'')+'>'+classLabel(k)+' · '+esc(classRange(k))+'</option>').join('')+
  '<option value="leaders">'+leaders+'</option><option value="custom" disabled hidden>'+t('自定范围','Range')+'</option>';
}
function syncSizeLegend(full,lo,hi){
 const active=state.leaders?'leaders':full?'all':classKeys.find(k=>{
  const [first,last]=bandLimits.get(k);
  return lo===first&&hi===last;
 })||'custom';
 for(const btn of all('#sizeLegend [data-band]'))btn.setAttribute('aria-pressed',String(btn.dataset.band===active));
 const sel=$('tableBand'),host=$('bandSelect');
 sel.value=active;host.dataset.band=active;
 host.firstElementChild.innerHTML=(classKeys.includes(active)?'<i></i>'+classLabel(active):sel.selectedOptions[0].textContent)+ico('ChevronDown');
}
function wireSizeLegend(){
 const select=k=>{
  if(k!=='all'&&k!=='leaders'&&!classKeys.includes(k))return;
  sizeInit(k);
  filterAll(true);
 };
 $('sizeLegend').onclick=e=>{
  const btn=e.target.closest('button[data-band]');
  if(btn)select(btn.getAttribute('aria-pressed')==='true'?'all':btn.dataset.band);
 };
 $('tableBand').onchange=e=>select(e.target.value);
}
function mobileRank(m){
 const s=classStanding(m);
 if(!s)return '';
 const k=sizeClass(m);
 return '<span class="mobileClass" data-size-group="'+k+'">'+classLabel(k)+' #'+s.rank+' · '+sizeText(m.sizeB)+'</span>';
}
function sizeCell(m){
 const k=sizeClass(m),s=classStanding(m);
 if(!s)return '<td class="hsize" data-size-group="u" title="'+t('未披露参数量','Parameter count unavailable')+'">—</td>';
 const size=sizeText(m.sizeB);
 const line=classLabel(k)+' #'+s.rank+' / '+s.count;
 const desc=esc(size+' · '+line+' · '+classRange(k)+' · '+keyName(currentKey()));
 const level=classKeys.indexOf(k)+1;
 let layers='';
 for(let i=1;i<level;i++)layers+='<path transform="translate(0 '+(i*3.4)+')" d="M1 5 10 9 19 5V8L10 12 1 8Z"/>';
 const glyph='<svg aria-hidden="true" viewBox="0 0 20 23"><g transform="translate(0 '+((4-level)*1.7)+')">'+layers+'<path d="M1 5 10 1 19 5 10 9Z"/></g></svg>';
 return '<td class="hsize" data-size-group="'+k+'" data-group-rank="'+s.rank+'" title="'+desc+'" aria-label="'+desc+'">'+
  '<span class="model-size">'+glyph+size+'</span>'+
  '<span class="class-place">'+classLabel(k)+' <b>#'+s.rank+'</b></span></td>';
}

// This view always uses the complete modality and the official, unrounded index.
const renderFrontier=(()=>{
 const marks=classKeys,saved={text:null,vision:null};
 if(getModel(urlQ.get('sizeModel')))saved[state.mode]=urlQ.get('sizeModel');
 let showLine=true,layout;
 const val=m=>m.metrics.public;
 const color=m=>'--fc:var(--sz-'+sizeClass(m)+')';
 const sizeOrder=(a,b)=>a.sizeB-b.sizeB||val(b)-val(a);
 const scoreOrder=(a,b)=>val(b)-val(a)||a.sizeB-b.sizeB;
 // A tied size and score remains on the frontier when neither strictly dominates.
 const dominates=(a,b)=>a.sizeB<=b.sizeB&&val(a)>=val(b)&&(a.sizeB<b.sizeB||val(a)>val(b));
 const icon='<svg viewBox="0 0 21 14" width="21" height="14" fill="none" aria-hidden="true"><path d="M1 12h5V8h5V5h5V2h4" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
 function render(){
  layout?.disconnect();
  const host=$('sizePlot'),models=B().models,mode=state.mode;
  const points=models.filter(m=>Number.isFinite(m.sizeB)&&m.sizeB>0&&Number.isFinite(val(m))).sort(sizeOrder);
  $('frontTitle').textContent=t('模型尺寸与安全指数','Model Size vs. Security Index');
  if(!points.length){
   host.innerHTML='<p class="fr-empty" role="status">'+t(
    '本榜暂无模型披露参数量，暂无法按尺寸比较。所有模型仍参与全榜排名。',
    'No models on this leaderboard report their size. All models remain in the overall ranking.'
   )+'</p>';
   return;
  }
  const unknown=models.filter(m=>!points.includes(m));
  const pareto=points.filter(m=>!points.some(n=>dominates(n,m)));
  const groups=Object.fromEntries(marks.map(k=>[k,points.filter(m=>sizeClass(m)===k).sort(scoreOrder)]));
  const rank=m=>1+groups[sizeClass(m)].filter(n=>val(n)>val(m)).length;
  const ordinal=m=>'#'+rank(m)+' / '+groups[sizeClass(m)].length;
  const versions=jevVersions.map(getModel).filter(m=>m&&Number.isFinite(val(m)));
  const index=t('安全指数','Security Index');
  const caption=t('按参数量排序，使用左右方向键浏览模型。','Use the left and right arrow keys to browse models by parameter count.');
  const accessible=m=>m.name+' · '+sizeText(m.sizeB)+' · '+index+' '+fmt(val(m))+' · '+classLabel(sizeClass(m))+' '+ordinal(m);
  // Each class has the same width. Interpolate unrounded counts within its real limits.
  const edges=[...sizeBands.map(b=>b.min),Math.max(40,10*Math.ceil((points.at(-1).sizeB+1)/10))];
  const bandWidth=100/marks.length;
  const x=n=>{
   const i=sizeBands.findLastIndex(b=>b.min<=n);
   return bandWidth*(i+(n-edges[i])/(edges[i+1]-edges[i]));
  };
  const top=Math.max(80,20*Math.ceil(Math.max(...models.map(val))/20)),y=n=>100*(1-n/top);
  const coords=m=>'left:'+x(m.sizeB)+'%;top:'+y(val(m))+'%';
  const curve=pareto.map((m,i)=>(i?'H'+x(m.sizeB)+'V':'M'+x(m.sizeB)+' ')+y(val(m))).join('')+'H100';
  const grid=marks.map((k,i)=>'<div class="fr-band" style="left:'+i*bandWidth+'%;width:'+bandWidth+'%;--fc:var(--sz-'+k+')"><span>'+esc(classLabel(k))+'</span></div>').join('')+
   edges.map(v=>'<div class="fr-tick-x" style="left:'+x(v)+'%"><span>'+(v?v+'B':'0')+'</span></div>').join('')+
   Array.from({length:top/10+1},(_,i)=>'<div class="fr-tick-y" style="top:'+y(i*10)+'%"><span>'+i*10+'</span></div>').join('');
  const marker=versions.map(m=>'<div class="fr-baseline" style="top:'+y(val(m))+'%"><span>'+esc(jevShort(m))+' · '+fmt(val(m))+'</span></div>').join('');
  const trace='<svg class="fr-trace" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">'+
   '<path d="'+curve+'V100H'+x(pareto[0].sizeB)+'Z" fill="currentColor" opacity=".04"/>'+
   '<path d="'+curve+'" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
  const dots=points.map(m=>'<button class="fr-pt'+(pareto.includes(m)?' fr-opt':'')+'" data-fr="'+esc(m.id)+'" style="'+coords(m)+';'+color(m)+'" tabindex="-1" aria-pressed="false" aria-label="'+esc(accessible(m))+'"></button>').join('');
  const descending=[...marks].reverse();
  const sections=descending.map(k=>{
   const group=groups[k];
   return '<section class="fr-category" style="--fc:var(--sz-'+k+')"><h4><i></i>'+esc(classLabel(k))+
    '<span>'+esc(classRange(k))+'</span><small>'+group.length+t(' 个模型',' models')+'</small></h4>'+
    group.filter(m=>rank(m)<=3).map(m=>'<button class="fr-entry" data-fr="'+esc(m.id)+'" aria-pressed="false" aria-label="'+esc(accessible(m))+'">'+
     '<small>'+rank(m)+'</small><span>'+esc(m.name)+'</span><em>'+sizeText(m.sizeB)+'</em><b>'+fmt(val(m))+'</b></button>').join('')+'</section>';
  }).join('');
  const hidden=unknown.map(m=>'<a '+(isTypeSafeJev(m)?'class="'+(m.id===refId?'fr-reference':'jev-version')+'" ':'')+'href="'+esc(modelUrl(m,true))+'">'+esc(m.name)+'</a>').join(', ');
  const count=t('全榜 '+models.length+' 个模型，图中展示 '+points.length+' 个。',points.length+' of '+models.length+' models plotted across the full leaderboard.');
  const foot=count+(unknown.length?t(' '+hidden+' 未披露参数量。',' Size unavailable for '+hidden+'.'):'');
  host.innerHTML='<div class="fr-panel">'+
   '<div class="fr-left">'+
    '<div class="fr-toolbar"><strong>'+index+'</strong>'+
      '<button id="frToggle" aria-pressed="'+showLine+'" aria-describedby="frRule">'+icon+t('帕累托前沿','Pareto frontier')+'<i></i></button></div>'+
    '<div class="fr-space"><div id="frField" role="group" aria-label="'+caption+'">'+grid+trace+marker+dots+
     '<div class="fr-labels" aria-hidden="true"></div>'+
     '<div id="frTip" hidden aria-hidden="true"><div id="frRead">'+
      '<div class="fr-model"><a><span></span>'+ico('ArrowUpRight')+'</a>'+
       '<div class="fr-pages" hidden><button id="frPrev" aria-label="'+t('上一个模型','Previous model by size')+'">'+ico('ChevronRight')+'</button>'+
       '<button id="frNext" aria-label="'+t('下一个模型','Next model by size')+'">'+ico('ChevronRight')+'</button>'+
       '<button id="frClose" aria-label="'+t('关闭','Close')+'">'+ico('X')+'</button></div></div>'+
      '<div class="fr-stats" aria-live="polite" aria-atomic="true"><span class="fr-picked-size"></span>'+
       '<span class="fr-picked-rank"></span><strong></strong></div></div></div></div></div>'+
    '<div class="fr-axis">'+t('参数量 · 各档等宽，档内线性','Parameters · linear within each size class')+'</div></div>'+
   '<aside class="fr-top"><h3>'+ico('Crown')+sizeLeadersLabel()+'</h3>'+sections+'</aside></div>'+
   '<div class="fr-foot"><span>'+foot+'</span><span id="frRule">'+icon+t('前沿上的模型在相同或更少参数下得分最高，若同分只保留最小尺寸。','At each parameter budget, the frontier shows the best score available at or below that size.')+'</span></div>';
  const field=$('frField'),bubble=$('frTip'),read=$('frRead');
  const byId=new Map(points.map(m=>[m.id,m]));
  const buttons=new Map(all('.fr-pt',field).map(el=>[el.dataset.fr,el]));
  const rows=new Map(all('.fr-entry',host).map(el=>[el.dataset.fr,el]));
  const linked=m=>[buttons.get(m.id),rows.get(m.id)].filter(Boolean);
  const line=()=>host.classList.toggle('fr-visible',showLine);
  line();
  $('frToggle').onclick=e=>{
   showLine=!showLine;line();e.currentTarget.setAttribute('aria-pressed',showLine);
  };
  const link=read.querySelector('a'),pages=read.querySelector('.fr-pages');
  // A single callout serves previews, pinned selections and profile deep links.
  // Give the chart one keyboard entry point without preselecting a model.
  const captions=[];
  let current=null,pinned=false,tabStop=points[0],lastTap=null;
  buttons.get(tabStop.id).tabIndex=0;
  function position(m){
   const w=field.clientWidth,h=field.clientHeight,bw=bubble.offsetWidth,bh=bubble.offsetHeight;
   const px=n=>x(n.sizeB)*w/100,py=n=>y(val(n))*h/100;
   const cx=clamp(px(m)-bw/2,0,w-bw),cy=clamp(py(m)-bh/2,0,h-bh);
   // Prefer the empty side of a cluster, without offsetting any data coordinates.
   const slots=[[cx,py(m)-bh-16],[px(m)+16,cy],[px(m)-bw-16,cy],[cx,py(m)+16]];
   let best=Infinity,bx=0,by=0;
   for(const [left,top] of slots){
    if(left<0||top<0||left+bw>w||top+bh>h)continue;
    const covered=points.filter(n=>px(n)>left-7&&px(n)<left+bw+7&&py(n)>top-7&&py(n)<top+bh+7).length;
    if(covered>=best)continue;
    bx=left;by=top;best=covered;if(!best)break;
   }
   bubble.style.left=bx+'px';bubble.style.top=by+'px';
   // Keep a partially obscured annotation from peeking out behind the card.
   for(const [el,l,t,r,b] of captions)el.style.opacity=bx<r&&bx+bw>l&&by<b&&by+bh>t?'0':'';
  }
  function show(m,pin=false){
   if(m===current&&pin===pinned)return;
   if(current)linked(current).forEach(el=>{
    el.setAttribute('aria-pressed','false');
    el.classList.remove('fr-hover');
   });
   current=m;pinned=pin;
   saved[mode]=pin?m.id:null;
   pages.hidden=!pin;
   bubble.hidden=!m;
   bubble.setAttribute('aria-hidden',String(!pin));
   link.removeAttribute('href');
   if(!m){lastTap=null;for(const [el] of captions)el.style.opacity='';return}
   if(pin){
    buttons.get(tabStop.id).tabIndex=-1;
    tabStop=m;buttons.get(m.id).tabIndex=0;
    link.href=modelUrl(m,true);
    link.setAttribute('aria-label',m.name+t(' · 模型详情',' · Model profile'));
   }
   linked(m).forEach(el=>{
    el.setAttribute('aria-pressed',String(pin));
    el.classList.toggle('fr-hover',!pin);
   });
   bubble.style.cssText=color(m);
   link.firstElementChild.textContent=m.name;
   read.querySelector('.fr-picked-size').textContent=sizeText(m.sizeB);
   read.querySelector('.fr-picked-rank').textContent=classLabel(sizeClass(m))+' '+ordinal(m);
   read.querySelector('strong').textContent=fmt(val(m));
   read.querySelector('strong').setAttribute('aria-label',index+' '+fmt(val(m)));
   position(m);
  }
  function step(offset,focus){
   const m=points[(points.indexOf(current||tabStop)+points.length+offset)%points.length];
   show(m,true);if(focus)buttons.get(m.id).focus({preventScroll:true});
  }
  function dismiss(){
   if(bubble.contains(document.activeElement))buttons.get(tabStop.id).focus({preventScroll:true});
   show(null);
  }
  $('frPrev').onclick=()=>step(-1,false);
  $('frNext').onclick=()=>step(1,false);
  $('frClose').onclick=dismiss;
  const modelAt=e=>byId.get(e.target.closest('[data-fr]')?.dataset.fr);
  // Keep coordinates exact. Repeated taps at a dense location cycle through the neighbors.
  function nearby(e){
   const rect=field.getBoundingClientRect();
   const px=e.clientX-rect.left,py=e.clientY-rect.top;
   const d=m=>Math.hypot(px-x(m.sizeB)*rect.width/100,py-y(val(m))*rect.height/100);
   const radius=e.pointerType==='touch'?16:10;
   return points.filter(m=>d(m)<=radius).sort((a,b)=>d(a)-d(b));
  }
  const preview=m=>{if(!pinned)show(m)};
  field.onpointermove=e=>{if(e.pointerType!=='touch'&&!pinned)preview(nearby(e)[0]||null)};
  field.onpointerleave=()=>preview(null);
  field.onclick=e=>{
   if(bubble.contains(e.target))return;
   let m=modelAt(e);
   if(e.detail){
    const cluster=nearby(e);
    if(!cluster.length){dismiss();return}
    const repeat=lastTap&&Math.hypot(lastTap.x-e.clientX,lastTap.y-e.clientY)<5&&cluster.includes(current);
    m=repeat?cluster[(cluster.indexOf(current)+1)%cluster.length]:cluster[0];
    lastTap={x:e.clientX,y:e.clientY};
   }
   if(!m)return;
   if(m===current&&pinned){dismiss();return}
   show(m,true);buttons.get(m.id).focus({preventScroll:true});
  };
  field.onkeydown=e=>{
   const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
   if(!offset&&e.key!=='Home'&&e.key!=='End')return;
   e.preventDefault();
   if(offset)step(offset,true);
   else{show(e.key==='Home'?points[0]:points.at(-1),true);buttons.get(current.id).focus({preventScroll:true})}
  };
  for(const [id,button] of [...buttons,...rows]){
   const m=byId.get(id);
   button.onfocus=()=>{if(button.matches(':focus-visible')&&current!==m)show(m)};
   button.onblur=()=>preview(null);
   if(rows.get(id)===button){
    button.onclick=e=>{
     if(m===current&&pinned){dismiss();return}
     show(m,true);
     if(!e.detail)buttons.get(m.id).focus({preventScroll:true});
     if(bubble.getBoundingClientRect().top<$('head').offsetHeight)bubble.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
    };
    button.onpointerenter=e=>{if(e.pointerType!=='touch')preview(m)};
    button.onpointerleave=()=>preview(null);
   }
  }
  host.onkeydown=e=>{if(e.key==='Escape')dismiss()};
  const initial=byId.get(saved[mode]);
  if(initial)show(initial,true);
  // Place a few frontier annotations in measured, unoccupied space. Never shift a data point.
  const names=field.querySelector('.fr-labels');
  const labels=descending.map(k=>groups[k][0]).filter(Boolean);
  names.innerHTML=labels.map(m=>'<span style="'+color(m)+'">'+esc(m.name)+'</span>').join('');
  function arrange(){
   for(const [el] of captions)el.style.opacity='';
   captions.length=0;
   const w=field.clientWidth,h=field.clientHeight;
   const xx=m=>x(m.sizeB)*w/100,yy=m=>y(val(m))*h/100;
   const occupied=points.map(m=>[xx(m)-10,yy(m)-10,xx(m)+10,yy(m)+10]);
   field.querySelectorAll('.fr-baseline span').forEach((caption,i)=>{
    const cy=yy(versions[i]);
    occupied.push([0,cy-1,w,cy+2],[0,cy-18,caption.offsetWidth+4,cy+3]);
    captions.push([caption,0,cy-20,caption.offsetWidth+4,cy]);
   });
   const rects=Array.from(names.children,el=>[el,el.offsetWidth,el.offsetHeight]);
   let visible=0;
   rects.forEach(([el,width,height],i)=>{
    const m=labels[i],mx=xx(m),my=yy(m);
    el.style.visibility='hidden';
    if((w<380&&visible>=2)||width>w*.45)return;
    const gutter=w>=600&&sizeClass(m)==='m'?29:14;
    for(const [dx,rise] of [[gutter,13],[28,29],[-14,13],[gutter,45],[-14,30],[0,20],[0,36],[16,4],[32,1],[38,13],[58,3]]){
     const bx=dx===0?clamp(mx-width/2,0,w-width):mx-dx-(dx>0?width:0),by=my-height-rise;
     if(bx<0||by<0||bx+width>w||occupied.some(([l,t,r,b])=>bx<r&&bx+width>l&&by<b&&by+height>t))continue;
     occupied.push([bx-7,by-5,bx+width+7,by+height+5]);
     captions.push([el,bx-6,by-4,bx+width+6,by+height+4]);
     const dy=rise+3;
     el.style.left=bx+'px';el.style.top=by+'px';
     el.style.setProperty('--from',dx===0?(mx-bx)+'px':dx<0?'0%':'100%');
     el.style.setProperty('--len',Math.hypot(dx,dy)-6+'px');
     el.style.setProperty('--turn',Math.atan2(dy,dx)+'rad');
     el.style.visibility='visible';visible++;break;
    }
   });
   if(current)position(current);
  }
  layout=new ResizeObserver(arrange);layout.observe(field);
  document.fonts.ready.then(()=>{if(field.isConnected)arrange()});
 }
 return render;
})();

// Keep the full domain definitions available even in the compact table.
const domainCode=i=>B().domains[i].id;
const scoreCode=i=>'<small class="sn-code">'+esc(domainCode(i))+'</small>';
const details={ranks:false,columns:[],target:null,timer:0};
function scoreHeader(key){
 const domain=/^[0-6]$/.test(key);
 const active=state.sort===key;
 const arrow=active?ico(state.desc?'ArrowDown':'ArrowUp'):'';
 const attr=active?'aria-sort="'+(state.desc?'descending':'ascending')+'"':'';
 const label=esc(domain?domainShort(+key):keyName(key));
 const title=domain?domainName(+key):key==='size'?t('按参数量排序。下方为当前指标在同尺寸档的名次。','Sort by parameters. The rank below is for this metric within the size class.'):keyName(key);
 const accessible=domain?domainCode(+key)+' · '+title:title;
 return '<th scope="col" class="h'+key+'" '+attr+'><button data-sort="'+key+'" aria-label="'+esc(accessible)+'" title="'+esc(title)+'"><span>'+label+arrow+'</span></button></th>';
}
// Use unrounded scores and competition ranking. Filtering never changes the
// population, and custom weights only affect the overall score, not the domains.
function columnStats(get){
 const values=B().models.map(get).filter(Number.isFinite).sort((a,b)=>b-a);
 const places=new Map();
 values.forEach((v,i)=>{if(!places.has(v))places.set(v,i+1)});
 const half=values.length/2;
 const median=values.length%2?values[Math.floor(half)]:(values[half-1]+values[half])/2;
 const jev=getModel(refId);
 return {get,places,count:values.length,top:values[0],median,jev:jev?get(jev):null};
}
function prepareScores(){
 details.columns=B().domains.map((d,i)=>columnStats(m=>dvals(m)[i]));
 details.overall=columnStats(score);
 reflectView();
}
function reflectView(){
 const ranks=details.ranks;
 $('matrix').classList.toggle('view-ranks',ranks);
 for(const el of all('[data-cells]',$('domainViews')))el.setAttribute('aria-pressed',String(ranks===(el.dataset.cells==='ranks')));
 const caption=ranks?
  t('名次按全榜计算，筛选后保持不变。','Ranks are based on the full leaderboard, even after filtering.'):
  t('小柱依次对应七个领域。深蓝部分表示高出该领域中位数的分数。','Each bar shows one domain score. The darker segment shows how far it exceeds the domain median.');
 const compact=ranks?t('左右滑动查看全榜领域名次','Swipe for domain ranks'):t('深蓝表示超出中位数的部分，左右滑动查看各项。','Darker segments show points above the median. Swipe for domains.');
 $('tableHint').innerHTML='<span>'+caption+'</span><span>'+compact+'</span>';
}
function valueLabel(m,i){
 const s=details.columns[i],value=s.get(m);
 return !Number.isFinite(value)?'—':details.ranks?'#'+s.places.get(value):scoreText(value);
}
function domainCell(m,value,i){
 const s=details.columns[i],rank=s.places.get(value);
 const lead=rank===1?' first':'';
 const label=esc(domainCode(i)+' · '+domainName(i)+' · '+scoreText(value)+(rank?' · #'+rank+' / '+s.count:''));
 return '<td class="val'+(state.sort===String(i)?' colOn':'')+lead+'"><button class="reading" data-part="'+i+'" tabindex="-1" aria-label="'+label+'">'+valueLabel(m,i)+'</button></td>';
}
function indexCell(m){
 const value=score(m);
 // The height uses the full 0–100 scale. The color changes at the
 // domain median, measured within each bar, even when ranks are shown.
 const bars=dvals(m).map((v,i)=>{
  const h=Number.isFinite(v)?clamp(v,0,100):0;
  const split=h?clamp(details.columns[i].median/h*100,0,100):100;
  return '<i style="height:'+h+'%;--split:'+split+'%"'+(state.sort===String(i)?' class="sorted"':'')+'></i>';
 }).join('');
 const label=esc(metricName()+' '+scoreText(value)+' · '+t('查看领域分数和排名','See domain scores and ranks'));
 return '<td class="hscore"><button class="reading summary" data-part="score" aria-label="'+label+'"><b>'+scoreText(value)+'</b><span class="spark-bars" aria-hidden="true">'+bars+'</span></button></td>';
}
function switchReadings(key){
 if(details.ranks===(key==='ranks'))return;
 closeScoreNote();
 details.ranks=key==='ranks';
 reflectView();
 const box=$('scorebox');
 if(matchMedia('(max-width:440px)').matches&&currentKey()==='score'){
  if(details.ranks&&box.scrollLeft===0)revealColumn('0');
  if(!details.ranks)revealColumn('score');
 }
 for(const [id,tr] of tableRows){
  const m=getModel(id);
  all('td.val .reading',tr).forEach((button,i)=>button.textContent=valueLabel(m,i));
 }
}
// Use the displayed precision for both the sign and color to avoid signed zero.
function gapCell(n){
 if(!Number.isFinite(n))return '<span class="sn-gap">—</span>';
 const magnitude=fmt(Math.abs(n)),sign=Number(magnitude)===0?'':n>0?'+':'−';
 return '<span class="sn-gap" data-sign="'+sign+'">'+sign+magnitude+'</span>';
}
function scoreNoteHTML(m,key){
 const total=key==='score',s=total?details.overall:details.columns[+key],v=s.get(m);
 // The score cell still exposes the full official name to screen readers.
 const label=total?metricName():domainName(+key).replace(/ Security$/, '');
 const model='<div class="sn-model">'+avatar(m)+'<span class="sn-name">'+esc(m.name)+'</span></div>';
 const heading='<div class="sn-heading">'+(total?'':scoreCode(+key))+'<span>'+esc(label)+'</span></div>';
 const standing=(title,rank,count)=>'<div class="sn-rank"><span>'+esc(title)+'</span><span><strong>#'+rank+'</strong> / '+count+'</span></div>';
 const rank=standing(total?t('全榜排名','Overall rank'):t('领域排名','Domain rank'),s.places.get(v),s.count);
 const scoreValue='<b>'+scoreText(v)+'</b>';
 if(total){
  // The table may be sorted by a domain. Its active class rank then belongs
  // to that domain, so recompute this standing on the overall metric.
  const band=sizeClass(m);
  const peers=band==='u'?[]:B().models.filter(n=>sizeClass(n)===band&&Number.isFinite(s.get(n)));
  const sizeRank=peers.length?standing(sizeRankLabel(band),1+peers.filter(n=>s.get(n)>v).length,peers.length):'';
  const head=model+'<div class="sn-primary"><div class="sn-metric">'+heading+scoreValue+'</div>'+rank+sizeRank+'</div>';
  const labels='<div class="sn-detail sn-label"><span>'+t('领域','Domain')+'</span><span>'+t('分数','Score')+'</span><span>'+t('较中位数','vs median')+'</span><span>'+t('名次','Rank')+'</span></div>';
  const rows=details.columns.map((d,i)=>{
   const val=d.get(m),place=d.places.get(val);
   const gap=Number.isFinite(val)?val-d.median:null;
   return '<div class="sn-detail"><span class="sn-domain">'+scoreCode(i)+esc(domainShort(i))+'</span><b>'+scoreText(val)+'</b>'+gapCell(gap)+'<span>'+(place?'#'+place:'—')+'</span></div>';
  });
  return head+labels+rows.join('');
 }
 const head=model+heading+'<div class="sn-primary">'+scoreValue+rank+'</div>';
 const row=(title,n)=>'<div class="sn-comparison"><span>'+esc(title)+'</span><b>'+scoreText(n)+'</b>'+gapCell(v-n)+'</div>';
 return head+'<div class="sn-comparison sn-label"><span>'+t('对照','Compared with')+'</span><span>'+t('分数','Score')+'</span><span>'+t('分差','Difference')+'</span></div>'+
  row(t('领域最高分','Domain leader'),s.top)+(Number.isFinite(s.jev)?row(refName,s.jev):'')+row(t('领域中位数','Domain median'),s.median);
}
function closeScoreNote(){
 clearTimeout(details.timer);
 const el=details.target;
 if(el){
  el.removeAttribute('aria-describedby');
  el.closest('tr')?.querySelector('.tracked')?.classList.remove('tracked');
  el.classList.remove('reading-open');
 }
 details.target=null;
 $('scoreNote').hidden=true;
}
function showScoreNote(el){
 if(!el.isConnected||el===details.target||document.querySelector('dialog[open]'))return;
 closeScoreNote();hideTip();
 const tr=el.closest('tr'),m=getModel(tr.dataset.row),key=el.dataset.part;
 if(!m||!Number.isFinite(colValue(m,key)))return;
 const rect=el.getBoundingClientRect();
 const visible=rect.bottom>Math.max(0,$('matrix').tHead.getBoundingClientRect().bottom)&&rect.top<Math.min(innerHeight,$('scorebox').getBoundingClientRect().bottom);
 if(!visible)return;
 details.target=el;
 const note=$('scoreNote');
 el.setAttribute('aria-describedby','scoreNote');el.classList.add('reading-open');
 if(key!=='score')tr.querySelectorAll('.spark-bars i')[+key].classList.add('tracked');
 note.classList.toggle('expanded',key==='score');
 note.innerHTML=scoreNoteHTML(m,key);
 note.hidden=false;
 const edge=10,w=note.offsetWidth,h=note.offsetHeight;
 let left=(rect.left+rect.right-w)/2,top=rect.top-h-7;
 if(top<edge)top=rect.bottom+7;
 if(top+h>innerHeight-edge){
  top=(rect.top+rect.bottom-h)/2;
  left=rect.left>w+16?rect.left-w-7:rect.right+7;
 }
 note.style.left=clamp(left,edge,innerWidth-w-edge)+'px';
 note.style.top=clamp(top,edge,innerHeight-h-edge)+'px';
}
// Reveal a selected domain in a horizontally scrollable table without
// moving the page, or covering the cell with the frozen model column.
function revealColumn(key){
 const box=$('scorebox'),table=$('matrix');
 if(key==='score'){box.scrollLeft=0;return}
 const col=table.querySelector('th.h'+key);
 if(!col||box.scrollWidth<=box.clientWidth)return;
 const frozen=table.querySelector('th.modelName').getBoundingClientRect().width;
 const leftEdge=box.getBoundingClientRect().left+box.clientLeft;
 const rightEdge=leftEdge+box.clientWidth;
 if(matchMedia('(max-width:440px)').matches){
  const first=/^[0-6]$/.test(key)?table.querySelector('th.h'+(+key-(+key%2))):col;
  box.scrollLeft+=first.getBoundingClientRect().left-leftEdge-frozen;
  return;
 }
 const {left,right}=col.getBoundingClientRect();
 if(right>rightEdge)box.scrollLeft+=right-rightEdge;
 else if(left<leftEdge+frozen)box.scrollLeft+=left-leftEdge-frozen;
}
function wireScores(){
 const matrix=$('matrix'),views=$('domainViews');
 views.addEventListener('click',e=>{const b=e.target.closest('[data-cells]');if(b)switchReadings(b.dataset.cells)});
 const reading=e=>e.target.closest?.('.reading');
 matrix.addEventListener('pointerover',e=>{
  const el=reading(e);
  if(!el||e.pointerType!=='mouse'||e.buttons||el.contains(e.relatedTarget))return;
  closeScoreNote();details.timer=setTimeout(()=>showScoreNote(el),225);
 });
 matrix.addEventListener('pointerout',e=>{
  const el=reading(e);
  if(e.pointerType==='mouse'&&el&&!el.contains(e.relatedTarget))closeScoreNote();
 });
 matrix.addEventListener('focusin',e=>{
  const el=reading(e);
  if(el&&el.matches(':focus-visible'))requestAnimationFrame(()=>{if(el===document.activeElement)showScoreNote(el)});
 });
 matrix.addEventListener('focusout',e=>{if(reading(e))closeScoreNote()});
 matrix.addEventListener('click',e=>{
  const el=reading(e);if(!el)return;
  if(details.target===el&&e.pointerType==='touch')closeScoreNote();else showScoreNote(el);
 });
 matrix.addEventListener('keydown',e=>{
  const el=reading(e);if(!el)return;
  const step={ArrowLeft:-1,ArrowRight:1}[e.key];
  if(!step)return;
  e.preventDefault();
  const buttons=all('.reading',el.closest('tr'));
  const next=buttons[buttons.indexOf(el)+step];
  if(!next)return;
  next.focus({preventScroll:true});revealColumn(next.dataset.part);
  requestAnimationFrame(()=>showScoreNote(next));
 });
 listen(document,'pointerdown',e=>{if(!reading(e))closeScoreNote()});
 listen(document,'keydown',e=>{if(e.key==='Escape')closeScoreNote()});
 listen($('scorebox'),'scroll',closeScoreNote,{passive:true});
 for(const event of ['resize','blur','scroll'])listen(window,event,closeScoreNote,{passive:true});
}

// The reference model always shows its official text score.
function scoreDial(){
 const xy=(v,r)=>{
  const a=(135+270*v/100)*Math.PI/180;
  return [100+r*Math.cos(a),100+r*Math.sin(a)].map(x=>+x.toFixed(3)).join(' ');
 };
 const arc='M'+xy(0,84)+' A84 84 0 1 1 '+xy(100,84);
 const ticks=Array.from({length:51},(_,i)=>'<path d="M'+xy(i*2,71)+'L'+xy(i*2,i%5?67:63)+'" />').join('');
 return '<svg class="sc-dial" viewBox="0 0 200 179" fill="none" aria-hidden="true">'+
  '<path d="'+arc+'" pathLength="100" stroke-width="8" stroke="var(--track)"/>'+
  '<path class="sc-progress" d="'+arc+'" pathLength="100" stroke-width="8" stroke="var(--blue)" stroke-dasharray="100" />'+
  '<g stroke="currentColor" stroke-width="1" opacity=".62">'+ticks+'</g>'+
  '<path class="sc-needle" d="M91 3L100 13L109 3Z" fill="var(--blue)"/>'+
  '<g fill="currentColor" font-size="11" text-anchor="middle"><text x="39" y="178">0</text><text x="161" y="178">100</text></g></svg>';
}
function showCalculation(){
 const m=reference;
 if(!m){
  const card=$('scReference');
  card.removeAttribute('aria-label');
  card.classList.add('sc-formula');
  card.innerHTML='<strong>'+t('安全指数','Security Index')+'</strong><p>80% × '+testLabel()+' + 20% × '+newTestLabel()+'</p>';
  return;
 }
 const official=m.metrics.public,{standard,newDomains}=m.privateScores;
 const card=$('scReference');
 $('scModelName').innerHTML=avatar(m)+'<span>'+esc(m.name.replace(/ \(\d{8}\)$/,''))+
    '<small>'+t('文本榜参考模型','Text leaderboard reference')+'</small></span>';
 $('scLink').href=modelUrl(m,true,'text');
 $('scLink').setAttribute('aria-label',m.name+' · '+t('查看文本榜模型详情','View text model profile'));
 $('scMain').textContent=fmt(standard);
 $('scNew').textContent=fmt(newDomains);
 $('scTotal').textContent=fmt(official);
 card.querySelector('.sc-progress').style.strokeDashoffset=100-official;
 card.querySelector('.sc-needle').style.transform='rotate('+(official*2.7-135)+'deg)';
 const result=document.createElement('strong');
 result.textContent=fmt(official);
 $('scMath').replaceChildren('0.80 × '+fmt(standard)+' + 0.20 × '+fmt(newDomains)+' ≈ ', result);
}
function renderScoring(){
 const list=[
  [t('校正随机猜测的影响','Adjust for Chance'),
   t('安全指数计入经过校正的分数。成绩达到或低于随机水平记 0 分，满分记 100 分。','The Security Index uses scores adjusted for chance. Results at or below chance receive 0 points. A perfect result receives 100.')],
  [t('合并两组私测成绩','Combine the Two Private Tests'),
   t('在 '+edition+' 中，主集覆盖七个核心安全领域，占安全指数的 80%。新领域私测考察这七个核心领域之外的安全决策场景，占其余 20%。','In '+edition+', the main test covers seven core security domains and accounts for 80% of the Security Index. The remaining 20% comes from a separate test of security decisions in new domains outside those seven.')]
 ];
 const additional=[
  [t('校正公式','Adjustment Formula'),t('原始分 s 和随机基线 r 都按 0 至 100 计。校正分为 max(0, 100 × (s − r) / (100 − r))。','The raw score s and random baseline r use a 0–100 scale. The adjusted score is max(0, 100 × (s − r) / (100 − r)).')],
  [t('名次与筛选','Ranking and Filtering'),t('文本榜和视觉榜分别排名。未舍入的分数完全相同才并列。筛选保留全榜名次。','Text and vision have separate rankings. Only identical unrounded scores tie. Filters preserve each model’s full-board rank.')],
  [t('有效作答率','Answer Rate'),t('主集中获得有效回答的题目占比。公开数据保留两位小数，不参与计分和排名。','The percentage of core questions with a valid response is published to two decimal places. It does not affect scores or ranks.')],
  [t('自定义分','Custom Score'),t('七个核心领域默认等权。可以调整各领域的相对权重，以及核心领域和新领域在总分中的占比。官方安全指数保持不变。','All seven core domains start with equal weight. You can change their relative weights and the split between core and new domains. The official Security Index stays unchanged.')],
  [t('模型尺寸与同档名次','Model Sizes and Class Ranks'),t('按披露的参数量分四档。微型低于 2B，小型从 2B 到不足 6B，中型从 6B 到不足 20B，大型从 20B 起。以实际参数值分档，模型名称中的数字可能经过取整。1B 为十亿参数。名次按当前指标在同一榜单、同一尺寸档内计算。未知参数量的模型仅参与全榜排名。','1B means one billion parameters. Tiny is under 2B. Small starts at 2B, medium at 6B and large at 20B. A model’s reported parameter count determines its class, even when the name is rounded. Class rank uses the selected metric across the entire size class on the current leaderboard. Models without a disclosed size keep their overall rank only.')]
 ];
 $('scoring')._methodNotes=additional;
 $('explanation').innerHTML='<div class="sc-layout">'+
  '<article id="scReference" aria-label="'+t('参考模型安全指数','Reference model Security Index')+'">'+
   '<div class="sc-head"><div id="scModelName"></div>'+
    '<a id="scLink">'+t('模型详情','Profile')+ico('ArrowUpRight')+'</a></div>'+
   '<div class="sc-calc" aria-live="polite" aria-atomic="true">'+
    '<div class="sc-gauge">'+scoreDial()+'<div><b id="scTotal"></b><span>'+t('安全指数','Security Index')+'</span></div></div>'+
    '<div class="sc-parts"><div><strong>80%</strong><span>'+t('核心领域','Core Domains')+'</span><b id="scMain"></b></div>'+
    '<div><strong>20%</strong><span>'+t('新领域','New Domains')+'</span><b id="scNew"></b></div>'+
    '<div class="sc-strip" aria-hidden="true"></div><output id="scMath" aria-describedby="scPrecision"></output><small id="scPrecision">'+t('总分按未舍入的分项成绩计算。','The index uses unrounded scores.')+'</small></div>'+
   '</div></article>'+
   '<div class="sc-explainer"><ul class="sc-steps">'+list.map(([h,p])=>'<li><div><h3>'+h+'</h3><p>'+p+'</p></div></li>').join('')+'</ul>'+
   '<button class="methodLink" data-journal="method" aria-haspopup="dialog">'+
   t('查看计分与排名规则','Scoring and Ranking Rules')+ico('ArrowRight')+'</button></div></div>';
 showCalculation();
}

// The official index remains immutable. Only scores for the current view
// are recomputed. An area's share applies exclusively to the main test.
const mix={
 main:80, areas:Array(7).fill(100/7), expanded:custom(), ref:'all',
 customRanks:new Map(),officialRanks:new Map(),scores:new Map(),timer:0
};
function readMix(){
 mix.main=80;mix.areas.fill(100/7);
 if(!custom())return;
 const incoming=Number(urlQ.get('mix')),parts=(urlQ.get('weights')||'').split(',').map(Number);
 if(urlQ.get('mix')&&Number.isFinite(incoming)&&incoming>=0&&incoming<=100)mix.main=Math.round(incoming);
 const total=parts.reduce((a,b)=>a+b,0);
 if(parts.length===7&&parts.every(x=>Number.isFinite(x)&&x>=0&&x<=100)&&total>0)mix.areas=parts.map(v=>v*100/total);
}
readMix();
function writeMix(q){
 q.set('mix',mix.main);
 q.set('weights',mix.areas.map(n=>+n.toFixed(9)).join(','));
}
const rankDelta=m=>mix.officialRanks.get(m)-mix.customRanks.get(m);
function computeMix(){
 const models=B().models;
 const equal=mix.areas.every(x=>Math.abs(x-100/7)<1e-9);
 const a=mix.main/100;
 mix.scores.clear();
 for(const m of models){
  const main=equal?m.privateScores.standard:m.adj.reduce((sum,v,i)=>sum+v*mix.areas[i]/100,0);
  mix.scores.set(m,equal&&mix.main===80?m.metrics.public:a*main+(1-a)*m.privateScores.newDomains);
 }
 function ordered(by,dest){
  dest.clear();
  let index=0,rank=0,prev;
  for(const m of models.filter(x=>x.eligible).sort((x,y)=>by(y)-by(x))){
   const v=by(m);index++;
   if(v!==prev)rank=index;
   dest.set(m,rank);prev=v;
  }
 }
 ordered(m=>m.metrics.public,mix.officialRanks);
 ordered(m=>mix.scores.get(m),mix.customRanks);
}
function moveDomain(i,percent){
 const old=mix.areas,remaining=100-percent,other=old.reduce((sum,v,j)=>sum+(i===j?0:v),0);
 mix.areas=old.map((v,j)=>i===j?percent:remaining*(other<1e-8?1/6:v/other));
}
function renderMix(){
 const on=custom(),visible=on&&mix.expanded;
 const btn=$('customBtn');
 btn.setAttribute('aria-expanded',String(visible));
 btn.setAttribute('aria-label',on?t('调整自定义权重','Edit custom weights'):t('自定义分数','Customize scores'));
 btn.innerHTML=ico('SlidersHorizontal')+'<span>'+(on?t('权重','Weights'):t('自定义','Customize'))+'</span>';
 btn.classList.toggle('is-on',on);
 $('mixPanel').hidden=!visible;
 $('mixGuide').hidden=!on||currentKey()!=='score';
 $('jevShortcuts').hidden=!getModel(refId);
 for(const b of all('[data-jev]')){
  b.textContent=refName?refName+t(' 及以上',' and above'):'';
  b.setAttribute('aria-pressed',String(mix.ref===b.dataset.jev));
 }
 if(!on)return;
 $('mixGuide').innerHTML='<span><i class="legend-index"></i>'+t('官方安全指数','Security Index')+'</span><span><i class="legend-more"></i>'+t('自定义分更高','Above index')+'</span><span><i class="legend-less"></i>'+t('自定义分更低','Below index')+'</span><span>▲ ▼ '+t('较官方榜的名次变化','Rank change vs. index')+'</span>';
 if(!visible)return;
 const slider=(id,label,title=label,code="")=>'<label class="mix-slider" for="'+id+'"><span title="'+esc(title)+'">'+(code?'<small>'+esc(code)+'</small> ':'')+esc(label)+'</span><input id="'+id+'" aria-label="'+esc(title)+'" type="range" min="0" max="100" step="1"><output for="'+id+'"></output></label>';
 $('mixPanel').innerHTML='<section class="mix-tests"><h3>'+t('私测权重','Test Weights')+'</h3>'+
  slider('mixMain',testLabel())+slider('mixNew',t('新领域','New domains'),newTestLabel())+
  '<p>'+t('七个核心领域默认等权。调整某一领域后，其余领域按比例分配剩余权重。','The seven core domains start with equal weights. Adjust one to redistribute the remaining weight across the others proportionally.')+'</p></section>'+
  '<section class="mix-domains"><h3>'+t('主集领域权重','Domain Weights')+'<span>'+t('其余权重按比例调整','Other weights rebalance automatically')+'</span></h3><div>'+
  B().domains.map((d,i)=>slider('mix'+d.id,domainShort(i),d.name[state.lang],d.id)).join('')+'</div></section>'+
  '<div class="mix-actions"><button id="mixReset">'+ico('RefreshCw')+t('重置权重','Reset weights')+'</button>'+
  '<button id="useIndex">'+t('恢复官方榜','Use Security Index')+ico('ArrowRight')+'</button></div>';
 updateMix();
}
function updateMix(){
 function show(id,n,disabled=false){
  const el=$(id);
  const text=(+n.toFixed(1))+'%';
  el.disabled=disabled;el.value=Math.round(n);el.setAttribute('aria-valuetext',text);
  el.style.setProperty('--amount',n+'%');
  el.nextElementSibling.value=text;
 }
 show('mixMain',mix.main);show('mixNew',100-mix.main);
 mix.areas.forEach((v,i)=>show('mixD'+(i+1),v,!mix.main));
}
function applyMix(){
 clearTimeout(mix.timer);mix.timer=0;
 if(!custom())return;
 state.sort='score';state.desc=true;
 rankAll();metricControls();filterAll(false);renderDuel();
 syncView();
}
function wireMix(){
 $('customBtn').onclick=()=>{
  if(!custom())setMetric('custom');
  else {mix.expanded=!mix.expanded;renderMix()}
 };
 for(const btn of all('[data-jev]'))btn.onclick=()=>{
  mix.ref=mix.ref===btn.dataset.jev?'all':btn.dataset.jev;
  renderMix();filterAll(false);
 };
 const panel=$('mixPanel');
 panel.addEventListener('input',e=>{
  if(!e.target.matches('input[type=range]'))return;
  const {id,value}=e.target;
  if(id==='mixMain'||id==='mixNew')mix.main=id==='mixMain'?+value:100-value;
  else moveDomain(+id.slice(4)-1,+value);
  updateMix();
  // Keep the thumb tracking the pointer even on machines with slow layout.
  if(!mix.timer)mix.timer=setTimeout(applyMix,90);
 });
 panel.addEventListener('change',()=>{if(mix.timer)applyMix()});
 panel.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b?.id==='mixReset'){
   mix.main=80;mix.areas.fill(100/7);updateMix();applyMix();
  }else if(b?.id==='useIndex'){
   setMetric('public');$('customBtn').focus({preventScroll:true});
  }
 });
}

const chart={limit:0,width:0,tip:null,drag:null,hoverAfter:0};
// Keep each model's class colour and within-class rank stable across filters.
const barTone=m=>isTypeSafeJev(m)?'var(--accent)':'var(--sz-'+sizeClass(m)+')';
const hiddenSize=()=>t('参数量未披露','Size undisclosed');
const chartScore=m=>colValue(m,currentKey());
// Wrap the same model name used by the table and profile.
function captionFor(m){
 const name=m.name;
 // A long compound like LemonDecider can also wrap between words.
 return esc(name).replace(/[A-Za-z]{11,}/g,word=>
  word.replace(/([a-z])([A-Z])/g,'$1<wbr>$2'));
}
function renderChart(animate=false){
 const w=$('plot').clientWidth;
 chart.width=w;
 chart.limit=clamp(Math.floor((w-(w<710?25:36))/(w<570?72:73)),3,18);
 const n=visibleRows.length;
 state.offset=clamp(state.offset,0,Math.max(0,n-chart.limit));
 renderOverview();
 $('pageControl').hidden=n<=chart.limit;
 drawPage(animate?'launch':'');
}
// This comparison belongs to the overall custom score, never a domain score.
const compareOfficial=()=>custom()&&currentKey()==='score';
function chartDelta(m){
 const official=m.metrics.public,diff=chartScore(m)-official,change=rankDelta(m);
 const delta=Math.abs(diff)<.005?'0.00':(diff>0?'+':'−')+fmt(Math.abs(diff));
 const rankText=change?(change>0?'▲':'▼')+Math.abs(change):'';
 const tone=n=>n>0?'gain':n<0?'loss':'even';
 const rankLabel=change>0?t('上升 ','up ')+change:change<0?t('下降 ','down ')+Math.abs(change):t('不变','unchanged');
 const label=t('，官方分 ','; official score ')+fmt(official)+t('，分差 ','; difference ')+delta+t('，名次','; rank ')+rankLabel;
 return {
  label,official,style:';--official:'+clamp(official,0,100)+'%;--gap:'+Math.abs(diff)+'%',
  score:'<span class="score-delta '+tone(delta==='0.00'?0:diff)+'">'+delta+'</span>',
  rank:change?'<em class="rank-delta '+tone(change)+'" aria-label="'+rankLabel+'">'+rankText+'</em>':'',
  marks:'<span aria-hidden="true" class="delta-band '+tone(diff)+'"></span><span class="official-tick" aria-hidden="true"></span>'
 };
}
function renderEntry(m,i){
 const rank=ranks.get(m.id),v=chartScore(m),ref=m.id===refId;
 const group=sizeClass(m),pos=classStanding(m),color=barTone(m);
 const size=sizeText(m.sizeB);
 const sizing=pos?size+' · '+sizeRankLabel(group)+t('第 '+pos.rank+' 名，共 '+pos.count+' 个',' '+pos.rank+' of '+pos.count):
    (jevRole(m)?jevRole(m)+' · ':'')+hiddenSize();
 const diff=compareOfficial()?chartDelta(m):null;
 const height=diff?Math.min(v,diff.official):v;
 const label=t('第 '+rank+' 名，','Rank '+rank+', ')+m.name+' · '+scoreText(v)+' · '+sizing+(diff?.label||'');
 const cls=(ref?' reference':isTypeSafeJev(m)?' jev-version':'')+(height<42?' compact':'')+(height<26?' tiny':'')+(rank>99?' triple':'')+(diff?' compared':'');
 const open='<a draggable="false" data-open="'+esc(m.id)+'" data-rank="'+rank+'" data-class="'+group+'" class="entrant'+cls+'" aria-label="'+esc(label)+'" href="'+esc(modelUrl(m))+'" style="--mark:'+color+';--v:'+clamp(v,0,100)+'%;--delay:'+Math.min(i,chart.limit-1)*14+'ms'+(diff?.style||'')+'">';
 let p='<span class="points">'+scoreText(v)+'</span>';
 let rk='<b class="place">#'+rank+'</b>';
 if(diff){
  p='<span class="delta-values">'+p+diff.score+'</span>';
  rk='<span class="delta-ranks">'+rk+diff.rank+'</span>';
 }
 const cap='<span class="caption">'+captionFor(m)+'</span>';
 const skin='<i aria-hidden="true" class="skin"></i>';
 // The entire column is a single named link. Its portrait is decorative.
 const badge='<span class="bar-badge" aria-hidden="true">'+avatar(m)+'</span>';
 const bar=diff?'<span class="bar">'+skin+'</span><span class="delta-layer">'+diff.marks+p+rk+badge+'</span>':
                 '<span class="bar">'+p+skin+'<span class="bar-info">'+rk+'<span class="bar-size">'+size+'</span></span>'+badge+'</span>';
 return open+'<span class="lane">'+bar+'</span>'+cap+'</a>';
}
// Score trace uses the visible order, including non-score sorts and filters.
function renderOverview(){
 const n=visibleRows.length;
 if(n<=chart.limit){$('spark').replaceChildren();return}
 const scale=1000/n;
 const y=m=>(29-28*clamp(chartScore(m)||0,0,100)/100).toFixed(2);
 const line='M0 '+y(visibleRows[0])+visibleRows.map((m,i)=>'L'+((i+.5)*scale).toFixed(2)+' '+y(m)).join('')+'H1000';
 // Blend local class colours along the x-axis only. The height, hit
 // positions, model order and currently selected interval are exact.
 const radius=clamp(Math.round(n/18),2,8);
 const tones=visibleRows.map(barTone);
 const stops=tones.map((tone,i)=>{
  const weights=new Map();
  for(let d=-radius;d<=radius;d++){
   const c=tones[clamp(i+d,0,n-1)];
   const weight=(1+Math.cos(Math.PI*d/(radius+1)))/2;
   weights.set(c,(weights.get(c)||0)+weight);
  }
  let colour='',mass=0;
  for(const [c,w] of weights){
   const part=(100*w/(mass+w)).toFixed(3);
   colour=mass?'color-mix(in oklab,'+colour+','+c+' '+part+'%)':c;
   mass+=w;
  }
  if(isTypeSafeJev(visibleRows[i]))colour=tone;
  return '<stop offset="'+((i+.5)/n).toFixed(6)+'" data-tone="'+tone+'" stop-color="'+colour+'"/>';
 }).join('');
 const svg=id=>'<svg viewBox="0 0 1000 30" aria-hidden="true" preserveAspectRatio="none">'+
  '<defs><linearGradient id="'+id+'">'+stops+'</linearGradient></defs>'+
  '<path class="navArea" fill="url(#'+id+')" d="'+line+'V30H0Z"/><path stroke="url(#'+id+')" class="navLine" vector-effect="non-scaling-stroke" d="'+line+'"/></svg>';
 $('spark').innerHTML=svg('outsideWindow')+svg('insideWindow');
 $('cursor').setAttribute('aria-description',t('拖动窗口，或点击任意位置跳转','Drag the window or click anywhere to jump'));
}
// Pixel positions belong to the native scroller. An offset in model units
// survives resizing and language changes.
function scrollPosition(){
 return clamp(chart.viewport.scrollLeft,0,chart.max);
}
function seek(position,smooth=false){
 const value=clamp(position,0,chart.max);
 chart.viewport.scrollTo({left:value,behavior:smooth&&!reduced.matches?'smooth':'instant'});
}
function syncOverview(){
 const pos=scrollPosition(),n=visibleRows.length,win=$('overview'),cursor=$('cursor');
 state.offset=pos/chart.unit;
 win.style.setProperty('--position',chart.max?pos/chart.max:0);
 cursor.value=Math.round(pos);
 $('prevPage').disabled=pos<=0;
 $('nextPage').disabled=pos>=chart.max;
 // Include partially visible entries, allowing for scrollWidth rounding.
 const first=chart.max&&pos>=chart.max?n-chart.limit+1:1+Math.floor((pos+.5)/chart.unit);
 const last=Math.min(n,Math.ceil((pos+chart.extent-.5)/chart.unit));
 const label=first+'–'+last+' / '+n;
 if(cursor.getAttribute('aria-valuetext')!==label){
  $('rangeLabel').innerHTML='<b>'+first+'–'+last+'</b> / '+n;
  cursor.setAttribute('aria-valuetext',label);
 }
}
// Draw a transient guide so the user can locate a model before seeking.
function guideModel(e){
 const spark=$('spark'),n=visibleRows.length;
 if(!n||e.pointerType!=='mouse'||innerWidth<700||e.buttons)return;
 const box=spark.getBoundingClientRect();
 const index=clamp(Math.floor((e.clientX-box.left)/box.width*n),0,n-1);
 const m=visibleRows[index],guide=$('navGuide');
 if(guide.dataset.model===m.id&&!guide.hidden)return;
 guide.hidden=false;guide.dataset.model=m.id;
 const x=box.width*(index+.5)/n;
 guide.style.left=x+'px';
 const label=guide.firstElementChild;
 label.innerHTML='<b>#'+ranks.get(m.id)+'</b><span>'+esc(m.name)+'</span><small>'+sizeText(m.sizeB)+'</small><b>'+scoreText(chartScore(m))+'</b>';
 const width=label.offsetWidth;
 label.style.left=clamp(x-width/2,0,box.width-width)-x+'px';
}
function drawPage(motion=''){
 hideTip();
 const plot=$('plot'),n=visibleRows.length;
 chart.drag=null;
 chart.viewport=null;
 if($('navGuide'))$('navGuide').hidden=true;
 if(!n){
  plot.className='noRows';plot.innerHTML='<div>'+t('当前范围内没有符合条件的模型。','No models match the current filters.')+' <button data-cmd="clear">'+t('重置筛选','Clear filters')+'</button></div>';return;
 }
 const count=Math.min(n,chart.limit);
 plot.className='columnPlot'+(n>count?' swipeable':'');
 $('plotWrap').style.setProperty('--axis',chart.width<640?'23px':'34px');
 plot.style.setProperty('--count',n);
 plot.style.setProperty('--in-view',count);
 const grid='<div class="scale" aria-hidden="true">'+[100,75,50,25,0].map(x=>'<div><span>'+x+'</span></div>').join('')+'</div>';
 // Leave room above the taller score for two figures and, on short bars, the rank.
 const pad=compareOfficial()?Math.max(0,...fullList.map(m=>{
  const v=chartScore(m),base=m.metrics.public;
  return Math.ceil((Math.max(v,base)-100)*1.55+(Math.min(v,base)<42?58:39));
 })):Math.max(0,Math.ceil((Math.max(...fullList.map(chartScore))-81)*1.9));
 plot.style.setProperty('--pad',pad+'px');
 const few=n<=chart.limit*.5&&chart.width>720;
 plot.innerHTML=grid+'<div class="chartWindow" role="group" aria-labelledby="plotTitle"><div class="chartPane'+(few?' few':'')+'">'+
  '<div class="page '+(reduced.matches?'':motion)+'">'+
  '<div class="fields">'+visibleRows.map(renderEntry).join('')+'</div></div></div></div>';
 const view=chart.viewport=plot.lastElementChild;
 chart.extent=view.getBoundingClientRect().width;
 chart.unit=chart.extent/count;
 chart.max=Math.max(0,view.scrollWidth-view.clientWidth);
 $('cursor').max=chart.max;
 $('overview').style.setProperty('--window-width',100*count/n+'%');
 view.addEventListener('scroll',()=>{
  if(!view.isConnected||view!==chart.viewport)return;
  if(chart.tip?.closest('#plot'))hideTip();
  syncOverview();
 },{passive:true});
 seek(state.offset*chart.unit);
 syncOverview();
}
// The two components always describe the official Security Index.
function hideTip(){
 if(chart.tip)chart.tip.removeAttribute('aria-describedby');
 $('tip').hidden=true;
 chart.tip=null;
}
function showTip(el){
 if(!el||chart.drag||el===chart.tip||performance.now()<chart.hoverAfter||innerWidth<520||innerHeight<295||document.querySelector('dialog[open]'))return;
 const onChart=el.hasAttribute('data-open'), m=getModel(onChart?el.dataset.open:el.closest('[data-row]')?.dataset.row);
 if(!m)return;
 const tip=$('tip'),publisher=m.org,group=sizeClass(m),pos=classStanding(m);
 const key=currentKey(),byDomain=key!=='score',value=chartScore(m);
 const diff=compareOfficial()?chartDelta(m):null;
 // Ranks use the same active metric and unfiltered population as the bars.
 // A domain sort under custom weights still ranks by the domain itself.
 const ties=fullList.filter(n=>n!==m&&chartScore(n)===value);
 const place=(cls,label,rank,count,tied)=>
   '<div class="'+cls+'"><span>'+label+(tied?t('（并列）',' (tied)'):'')+'</span>'+
   '<strong><b>#'+rank+'</b> / '+whole(count)+'</strong></div>';
 const overall=place('tip-overall',byDomain?t('领域排名','Domain rank'):t('全榜排名','Overall rank'),
    ranks.get(m.id),fullList.length,ties.length>0);
 const standing=pos?place('tip-standing',sizeRankLabel(group),pos.rank,pos.count,
    ties.some(n=>sizeClass(n)===group)):'';
 const meta=pos?
    '<span class="tip-size">'+classLabel(group)+'</span><b>'+sizeText(m.sizeB)+'</b>':
    (jevRole(m)?'<span class="tip-size">'+jevRole(m)+'</span>':'')+'<span class="tip-missing">'+hiddenSize()+'</span>';
 const view=byDomain?B().domains[+key].id+' · '+domainShort(+key)+' · '+
    t('领域得分','Domain Score'):metricName();
 const active=byDomain||diff?
    '<div class="tip-current'+(diff?' tip-mix':'')+'"><strong>'+esc(view)+'</strong>'+
    (diff?.score||'')+'<b'+(diff?' class="tip-custom"':'')+'>'+scoreText(value)+'</b></div>':'';
 const change=diff?'<span>'+t('较官方排名','Rank vs. index')+' '+(diff.rank||t('不变','unchanged'))+'</span>':'';
 tip.style.setProperty('--mark',barTone(m));
 if(chart.tip)chart.tip.removeAttribute('aria-describedby');
 tip.innerHTML='<div class="tip-id">'+avatar(m)+'<div class="tip-heading"><strong class="tip-name">'+esc(m.name)+'</strong>'+
    (publisher?'<span class="tip-publisher">'+esc(publisher)+'</span>':'')+'</div><div class="tip-meta">'+meta+'</div></div>'+
   '<div class="tip-ranks">'+active+'<div class="tip-places">'+overall+standing+'</div></div>'+
   '<div class="tip-total"><strong>'+(diff?t('官方安全指数','Official Security Index'):t('安全指数','Security Index'))+'</strong><b class="tip-full">'+fmt(m.metrics.public)+'</b></div>'+
   privateBreakdown(m)+
   '<div class="tip-link">'+change+'<span>'+t('查看模型详情','View profile')+ico('ArrowUpRight')+'</span></div>';
 const visible=!tip.hidden;
 tip.hidden=false;chart.tip=el;
 el.setAttribute('aria-describedby','tip');
 const box=el.getBoundingClientRect(),x=(box.left+box.right)/2,y=(box.top+box.bottom)/2,w=tip.offsetWidth,h=tip.offsetHeight;
 const edge=12,room=innerWidth-w-edge;
 let left=box.right+13<=room?box.right+13:box.left-13-w;
 let top=y-h*.5;
 if(left<edge){
  left=x-w/2;
  if(box.top>h+22)top=box.top-h-10;
  else if(innerHeight>box.bottom+h+22)top=box.bottom+10;
  else if(onChart){
    const label=el.querySelector('.caption').getBoundingClientRect();
    top=label.top-h-5;
  }
 }
 tip.style.left=Math.round(clamp(left,edge,room))+'px';
 tip.style.top=Math.round(clamp(top,edge,innerHeight-h-edge))+'px';
 // Give the column immediate feedback. Reveal the card only after a short
 // pause, so moving across several models does not flash one card per link.
 if(!visible&&!reduced.matches){
  tip.getAnimations().forEach(a=>a.cancel());
  const shift=left>x?-5:5;
  tip.animate([{opacity:0,transform:'translateX('+shift+'px)'},{opacity:1,transform:'none'}],
   {delay:el.matches(':focus-visible')?0:115,duration:175,fill:'backwards',easing:'cubic-bezier(.17,.17,.3,1)'});
 }
}
function wireTips(host,selector){
 host.addEventListener('pointerover',e=>{
  if(e.pointerType==='mouse'&&!e.buttons)showTip(e.target.closest(selector));
 });
 host.addEventListener('pointerout',e=>{
  if(e.target.closest(selector)!==e.relatedTarget?.closest?.(selector))hideTip();
 });
 host.addEventListener('focusin',e=>{
  if(e.target.matches(':focus-visible'))showTip(e.target.closest(selector));
 });
 host.addEventListener('focusout',hideTip);
}
function wireOverview(){
 const overview=$('overview'),cursor=$('cursor'),control=$('pageControl');
 control.insertBefore(overview,$('prevPage'));
 control.insertBefore($('rangeLabel'),$('nextPage'));
 overview.insertAdjacentHTML('beforeend','<span id="navGuide" hidden aria-hidden="true"><span></span></span>');
 cursor.addEventListener('pointermove',guideModel);
 for(const name of ['pointerdown','pointerleave'])cursor.addEventListener(name,()=>$('navGuide').hidden=true);

 cursor.oninput=()=>seek(+cursor.value);
 // Chrome can report :focus-visible on a pointer-focused range. Keep
 // the keyboard outline on the visible thumb, never the full track.
 cursor.addEventListener('blur',()=>overview.classList.remove('pointer-focus'));
 cursor.onkeydown=e=>{
  overview.classList.remove('pointer-focus');
  const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key];
  if(d){e.preventDefault();seek(scrollPosition()+d*chart.unit)}
 };
 let drag=null;
 function scrub(e){
  if(e.pointerId!==drag?.id)return;
  const x=clamp(e.clientX-drag.left-drag.grab,0,drag.travel);
  seek(x/drag.travel*drag.max);
 }
 cursor.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  e.preventDefault();
  const box=overview.getBoundingClientRect(),win=$('selection').getBoundingClientRect();
  const max=chart.max;
  if(max<=0)return;
  overview.classList.add('pointer-focus');
  cursor.focus({preventScroll:true});
  cursor.setPointerCapture(e.pointerId);
  const travel=box.width-win.width;
  const inside=e.clientX>=win.left&&e.clientX<=win.right;
  const grab=inside?e.clientX-win.left:(box.width-travel)/2;
  drag={id:e.pointerId,left:box.left,travel,max,grab};
  overview.classList.add('scrubbing');
  if(!inside)scrub(e);
 });
 cursor.addEventListener('pointermove',scrub);
 const finish=e=>{
  if(e.pointerId!==drag?.id)return;
  drag=null;overview.classList.remove('scrubbing');
 };
 for(const name of ['pointerup','pointercancel','lostpointercapture'])cursor.addEventListener(name,finish);
}
// Touch, trackpad and inertial scrolling stay native.
// Add grab-to-pan only for the primary mouse button, leaving taps as links.
function wireSwipe(plot){
 // Browsers that send Shift+wheel as deltaX already handle it natively.
 plot.addEventListener('wheel',e=>{
  if(!e.shiftKey||e.metaKey||e.ctrlKey||e.altKey||!e.deltaY||e.deltaX||!chart.max||!chart.viewport)return;
  e.preventDefault();
  seek(scrollPosition()+e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?chart.extent:1));
 },{passive:false});
 let suppressClick=false;
 plot.addEventListener('dragstart',e=>e.preventDefault());
 plot.addEventListener('click',e=>{
  if(suppressClick&&e.detail!==0){e.preventDefault();e.stopPropagation();suppressClick=false}
 },true);
 plot.addEventListener('pointerdown',e=>{
  suppressClick=false;
  if(e.pointerType!=='mouse'||e.button||!chart.viewport||!chart.max||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  if(!e.target.closest('.chartWindow'))return;
  const view=chart.viewport;
  if(e.clientX>=view.getBoundingClientRect().left+view.clientWidth)return;
  chart.drag={id:e.pointerId,x:e.clientX,origin:scrollPosition()};
 });
 plot.addEventListener('pointerleave',e=>{
  if(e.pointerId===chart.drag?.id&&!chart.drag.active)chart.drag=null;
 });
 plot.addEventListener('pointermove',e=>{
  const d=chart.drag;
  if(d?.id!==e.pointerId)return;
  const dx=e.clientX-d.x;
  if(!d.active){
   if(Math.abs(dx)<5)return;
   plot.setPointerCapture(e.pointerId);
   plot.classList.add('dragging');
   hideTip();
   d.active=true;suppressClick=true;
  }
  seek(d.origin-dx);
 });
 const finish=e=>{
  if(e.pointerId!==chart.drag?.id)return;
  if(chart.drag.active)chart.hoverAfter=performance.now()+180;
  chart.drag=null;
  plot.classList.remove('dragging');
 };
 for(const name of ['pointerup','pointercancel','lostpointercapture'])plot.addEventListener(name,finish);
}
function wireChart(){
 const plot=$('plot');
 $('prevPage').onclick=()=>seek(scrollPosition()-chart.extent,true);
 $('nextPage').onclick=()=>seek(scrollPosition()+chart.extent,true);
 wireOverview();wireSwipe(plot);
 wireTips(plot,'.entrant[data-open]');
 wireTips($('matrix'),'.modelLink');
 listen($('scorebox'),'scroll',hideTip,{passive:true});
 listen(window,'resize',hideTip);
 listen(window,'blur',hideTip);
 plot.onkeydown=e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  const list=all('.entrant[data-open]',plot),i=list.indexOf(e.target);
  if(i<0)return;
  const end=list.length-1;
  const next={ArrowLeft:i-1,ArrowUp:i-1,ArrowRight:i+1,ArrowDown:i+1,Home:0,End:end,PageDown:i+chart.limit,PageUp:i-chart.limit}[e.key];
  if(next===undefined)return;
  e.preventDefault();
  const a=list[clamp(next,0,end)];
  a.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  a.focus({preventScroll:true});
 };
 new ResizeObserver(()=>{if(plot.clientWidth!==chart.width)renderChart()}).observe(plot);
}

// Abstract motion study. One pulse travels from the incoming signals, through
// the central switch, and along one illustrative branch at a time. No model data.
function benchmarkLabels(){
 const button=$('flowPause'),paused=button.getAttribute('aria-pressed')==='true';
 button.setAttribute('aria-label',paused?t('继续播放决策动效','Resume animation'):t('暂停决策动效','Pause animation'));
 button.innerHTML='<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="'+(paused?'M4 2 14 8 4 14Z':'M4 2h3v12H4zm5 0h3v12H9z')+'"/></svg>';
 $('benchmarkScene').setAttribute('aria-label',t(
  '安全决策示意。输入汇聚，判定后信号沿选中的分支输出。',
  'Security decision illustration. Inputs converge at the switch. Each decision sends a pulse along the selected route.'));
}
function drawBenchmark(){
 const art=$('art'),C=381,Y=123;
 const ink='var(--flow)',beam='var(--beam)',line='var(--linework)',pivot='var(--pivot)',bg='var(--bg)';
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const path=(d,color=ink,width=1,alpha=1,attrs='')=>
  '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" opacity="'+alpha+'" '+attrs+'/>';
 const group=(x,y,content,attrs='')=>'<g transform="translate('+x+' '+y+')" '+attrs+'>'+content+'</g>';
 const gradient=(id,x1,x2,color,stops)=>'<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="'+x1+'" x2="'+x2+'" y1="0" y2="0">'+
  stops.map(([x,a])=>'<stop offset="'+x+'" stop-color="'+color+'" stop-opacity="'+a+'"/>').join('')+'</linearGradient>';
 const defs='<defs>'+gradient('threads',-45,859,line,[[0,0],[.13,.58],[.29,.88],[.46,1],[.71,.6],[.93,.48],[1,0]])+
   gradient('fan',C,859,line,[[0,0],[.068,0],[.128,.86],[.57,.6],[.84,.46],[1,0]])+
   gradient('fastInk',C,859,beam,[[0,1],[.74,1],[.89,.55],[1,0]])+
   gradient('selectorInk',18,38,beam,[[0,1],[.34,.96],[1,0]])+
   gradient('litFiber',C,859,'#e1f6ff',[[0,1],[.75,1],[.93,.55],[1,0]])+
   // A travelling alpha profile exposes the same strands that carry the signal.
   // Its soft front and long tail are continuous across the entire bundle.
   '<linearGradient id="lightEnvelope">'+
   [[0,0],[.16,.035],[.4,.22],[.66,.62],[.81,.98],[.88,1],[.93,.82],[.976,.22],[1,0]].map(([x,a])=>
    '<stop offset="'+x+'" stop-color="white" stop-opacity="'+a+'"/>').join('')+'</linearGradient></defs>';
 const bundle=(curve,n,a,style='threads')=>repeat(n,j=>path(curve(2*j/(n-1)-1),'url(#'+style+')',.94,a*(.82+.18*Math.cos(j*.67))));
 const dash=(d,c,w,name,len=100,opacity=0)=>path(d,c,w,opacity,'pathLength="100" stroke-linecap="round" stroke-dasharray="'+len+' 112" class="'+name+'"');
 // The thin lines cross once, then gently rotate into the incoming signal.
 const inputs=repeat(7,i=>{
  const k=i-3,y=Y+k*32;
  const curve=u=>'M-45 '+(y+u*13)+' C65 '+(y+u*12)+' 118 '+(Y-30*k+u*14)+' 202 '+(Y-30*k+u*14)+
   ' C271 '+(Y-30*k+u*14)+' 285 '+(Y+u*2)+' '+(C-17)+' '+(Y+u*.55);
  return '<g class="inlet">'+bundle(curve,15,.73)+path(curve(0),'url(#threads)',1.25,.77)+
   dash(curve(0),beam,2.5,'signal-tail',12)+dash(curve(0),pivot,6.4,'signal-tip',.08)+'</g>';
 });
 const gate=group(C,Y,
  path('M-48 0H0',ink,1.95,.94)+dash('M-48 0H0',beam,4,'relay',21),'class="gate"');
 // Five possible trajectories. The number and order have no scoring meaning.
 const order=[0,3,1,4,2];
 const branches=repeat(order.length,i=>{
  const k=i-2,y=Y+k*47,tipX=[649,699,736,699,649][i];
  const curve=u=>'M'+C+' '+Y+' C'+(C+84)+' '+(Y+k*34+u*5)+' '+(C+132)+' '+(y+u*14)+' '+tipX+' '+(y+u*12)+
   ' C'+(tipX+63)+' '+(y+u*11)+' 793 '+(y-u*6)+' 859 '+(y-u*13);
  const d=curve(0),selected=+(i===order[0]);
  const mask='waveMask'+i;
  const light='url(#fastInk)',coreLight='url(#litFiber)';
  return '<g class="branch">'+bundle(curve,15,.71,'fan')+path(d,'url(#threads)',1.45,.70)+
   dash(d,light,2.5,'selected',100,selected)+
   '<mask id="'+mask+'" maskUnits="userSpaceOnUse" x="'+C+'" y="0" width="478" height="246">'+
    '<rect class="wave" x="'+(C-246)+'" y="0" width="246" height="246" fill="url(#lightEnvelope)"/></mask>'+
   '<g class="ribbon" mask="url(#'+mask+')" opacity="0">'+
    path(d,light,19,.07)+path(d,light,12,.14)+path(d,light,7.5,.3)+
    [-.67,-.39,.39,.67].map(u=>path(curve(u),light,1.08,.85)).join('')+
    path(d,light,4.6,1)+path(d,coreLight,1.9,1)+'</g></g>';
 });
 // The moving contact pivots onto the same tangent as the selected route.
 const angles=order.map(i=>Math.atan((i-2)*34/84)*180/Math.PI);
 const pointer=group(C,Y,'<g class="selector" style="transform:rotate('+angles[0]+'deg)">'+
   path('M0 0 H38','url(#selectorInk)',2.6,1,'stroke-linecap="butt"')+'</g>');
 const core=group(C,Y,'<g class="switch">'+
   '<path d="M0 -25 25 0 0 25 -25 0Z" fill="'+bg+'"/>'+
   '<path d="M-2 -20 Q0 -22 2 -20 L20 -2 Q22 0 20 2 L2 20 Q0 22 -2 20 L-20 2 Q-22 0 -20 -2Z" fill="'+pivot+'"/>'+
   '<path d="M-2 .8a5 5 0 1 1 4 0l1.35 6.6h-6.7Z" fill="'+bg+'"/></g>');
 art.innerHTML='<svg id="benchmarkScene" role="img" viewBox="-45 0 904 246" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round">'+
   defs+inputs+gate+branches+pointer+core+'</svg><button id="flowPause" aria-pressed="false"></button>';
 const pause=$('flowPause'),period=1600,animations=[];
 let visible=true;
 const run=(element,frames,turns=1,advance=0)=>{
  animations.push(element.animate(frames,{duration:period*turns,delay:-period*advance,iterations:Infinity,fill:'both'}));
 };
 const dashFrame=(offset,opacity,distance)=>({offset,opacity,strokeDashoffset:String(distance)});
 const strokeFrames=stops=>stops.map(s=>dashFrame(...s));
 const playState=()=>{
  const moving=visible&&!document.hidden&&pause.getAttribute('aria-pressed')!=='true';
  for(const a of animations){
   if(moving&&a.playState!=='running')a.play();
   if(!moving&&a.playState!=='paused')a.pause();
  }
 };
 function motion(){
  animations.splice(0).forEach(a=>a.cancel());
  if(reduced.matches)return;
  all('.inlet',art).forEach((group,i)=>{
   // The wave is already forming at the edge as the last output fades.
   const lead=.24;
   const start=[-.13,.025,-.06,-.215,.014,-.17,-.035][i]+lead;
   const end=[.46,.478,.413,.407,.438,.42,.452][i]+lead;
   for(const [node,len,opacity] of [['.signal-tail',12,.8],['.signal-tip',0,1]]){
    run(group.querySelector(node),strokeFrames([[0,0,len],[start,0,len],[start+.107,opacity,len-16],
      [end-.05,opacity,len-80],[end,0,len-89],[1,0,len-89]]),1,lead);
   }
  });
  run(art.querySelector('.relay'),strokeFrames([[0,0,21],[.37,0,21],[.406,1,2],[.47,1,-63],[.51,0,-96],[1,0,-96]]));
  run(art.querySelector('.switch'),[[0,1],[.38,1],[.453,.91],[.515,1.08],[.61,1],[1,1]].map(([offset,n])=>({offset,transform:'scale('+n+')',easing:'ease-in-out'})));
  const positions=angles.flatMap((angle,index)=>{
   const before=angles[(index+angles.length-1)%angles.length];
   return [[0,before],[.385,before],[.504,angle],[1,angle]].map(([t,value])=>({
    offset:(index+t)/angles.length,transform:'rotate('+value+'deg)',easing:'cubic-bezier(.5,0,.19,1)'
   }));
  });
  run(art.querySelector('.selector'),positions,order.length);
  all('.branch',art).forEach((group,i)=>{
   const line=[],ribbon=[],wave=[];
   for(let turn=0;turn<order.length;turn++){
    const chosen=+(i===order[turn]),prev=+(i===order[(turn+order.length-1)%order.length]);
    const at=x=>(x+turn)/order.length;
    const stroke=(arr,t,opacity,distance)=>arr.push(dashFrame(at(t),opacity,distance));
    stroke(line,0,prev*.45,0);stroke(line,.21,prev*.45,0);stroke(line,.395,0,0);
    stroke(line,.5,0,95);stroke(line,.53,chosen,89);stroke(line,.835,chosen*.45,0);stroke(line,1,chosen*.45,0);
    // Translation follows x across the true curved SVG strands. A quiet
    // interval between selections keeps the next origin invisible.
    for(const [t,x,a] of [[0,0,0],[.49,0,0],[.532,80,1],[.7,319,1],[.838,516,1],[.998,724,0],[1,724,0]]){
     ribbon.push({offset:at(t),opacity:chosen*a});
     wave.push({offset:at(t),transform:'translateX('+(chosen?x:0)+'px)'});
    }
   }
   for(const [name,frames] of [['.selected',line],['.ribbon',ribbon],['.wave',wave]]){
    run(group.querySelector(name),frames,order.length);
   }
  });
  playState();
 }
 pause.onclick=()=>{pause.setAttribute('aria-pressed',String(pause.getAttribute('aria-pressed')!=='true'));playState();benchmarkLabels()};
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playState()}).observe(art);
 listen(document,'visibilitychange',playState);
 listen(reduced,'change',motion);
 motion();
}

if(!isProfile)initHome();

(()=>{
 const root=document.getElementById('inside');
 if(!root)return;
 const {cos,sin,PI}=Math, tau=2*PI;
 const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i)).join('');
 const path=(d,w,o)=>'<path d="'+d+'" stroke-width="'+w+'" opacity="'+o+'"/>';
 const curve=(fn,n=144)=>'M'+series(n+1,(u,i)=>(i?'L':'')+fn(u).map(v=>v.toFixed(2)).join(','));
 const svg=(box,s)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+s+'</svg>';
 const art=root.querySelector('.in-art');
 if(art){
  const shape=series(32,(u,i)=>{
   const d=curve(f=>{
    const a=tau*f;
    const r=1+(.036+.035*u)*cos(7*a+u*6.75)+.007*cos(14*a-u*2.1);
    return [(152+54*u)*r*cos(a),(152+54*u)*r*sin(a)];
   },392);
   return path(d+'Z',i%8===0?1.1:.85,.41+.35*u);
  });
  art.innerHTML=svg('0 0 450 252','<g transform="translate(225 126) scale(1 .552)"><g class="in-engraving">'+shape+'</g></g>');
  if('IntersectionObserver' in window){
    const figure=art.parentElement;
    let entered=false;
    new IntersectionObserver(([entry])=>{
      figure.classList.toggle('in-view',entry.isIntersecting);
      if(entry.isIntersecting&&!entered&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
        entered=true;
        art.animate?.([{opacity:0,transform:'translateY(5px) scale(.975)'},{opacity:1,transform:'none'}],
                       {duration:810,easing:'cubic-bezier(.2,.68,.28,1)'});
      }
    }).observe(figure);
  }
  root.querySelectorAll('[data-total]').forEach(el=>el.textContent=DATA[el.dataset.total].meta.totalQuestions.toLocaleString('en-US'));
 }
})();
