// Both entries describe the published snapshot, independent of UI filters.
const journalEntries=['text','vision'].map(mode=>{
 const {meta,models}=DATA[mode];
 return {date:meta.date,mode,count:models.length,questions:meta.totalQuestions};
});
function journalDate(iso,short=false){
 return new Intl.DateTimeFormat(t('zh-CN','en-US'),{month:short?'short':'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(iso+'T00:00:00Z'));
}
function boardRelease(meta){
 const stamp='<time datetime="'+meta.date+'">'+t('更新于 ','Updated on ')+journalDate(meta.date,true)+'</time>';
 const link='<button type="button" class="historyLink heroLog" data-journal="updates" aria-haspopup="dialog">'+
   t('更新记录','Changelog')+ico('ArrowRight')+'</button>';
 return '<div class="release-line"><div id="edition">'+esc(edition)+'</div>'+stamp+link+'</div>';
}
