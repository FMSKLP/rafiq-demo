/* ================= events ================= */
function openRec(id){flushSave();if(isQuick(cur))cur=null;cur=clone(RECS.get(id));curId=id;printName='';setView('rec');renderList();renderDetail();window.scrollTo({top:0})}
function newRec(arm){flushSave();const r=blank(arm);RECS.set(r.id,r);cur=clone(r);curId=r.id;step='enrol';printName='';Store.save(cur);setView('rec');renderList();renderDetail()}
function fieldKey(el){if(!el||!el.dataset)return null;for(const a of ['med','plan','k','ins','edu','tog'])if(el.dataset[a]!=null)return `[data-${a}="${CSS.escape(el.dataset[a])}"]`;return el.id&&el.closest('#detail')?'#'+CSS.escape(el.id):null}
function keep(){const y=window.scrollY,a=document.activeElement,key=fieldKey(a);let s0=null,s1=null;try{s0=a.selectionStart;s1=a.selectionEnd}catch(e){}
  renderDetail();window.scrollTo({top:y});
  if(key){const n=document.querySelector('#detail '+key);if(n){try{n.focus({preventScroll:true});if(s0!=null&&n.setSelectionRange)n.setSelectionRange(s0,s1)}catch(e){}window.scrollTo({top:y})}}}
document.addEventListener('click',async e=>{
  const t=e.target.closest('[data-act],[data-open],[data-filter],[data-step],[data-setk],[data-dar],[data-darm],[data-micro],[data-reset],[data-wk],[data-imp],[data-rq],[data-redit],[data-txnone],[data-micronone],[data-txp],[data-txreset],[data-csize]');if(!t)return;
  if(t.dataset.open){openRec(t.dataset.open);return}
  if(t.dataset.filter){filter=t.dataset.filter;renderList();return}
  if(t.dataset.step){flushSave();step=t.dataset.step;renderDetail();window.scrollTo({top:0});return}
  if(t.dataset.setk){const [k,v]=t.dataset.setk.split('|');
    if(k==='arm'){if(cur.arm===v)return;const old=cur.id,nid=blank(v).id;cur.arm=v;cur.id=nid;curId=nid;RECS.delete(old);Promise.resolve(Store.remove(old)).catch(()=>{});flushSave();step='enrol';renderDetail();toast(`Moved to ${v}: new study ID ${nid}`);return}
    setK(cur,k,getK(cur,k)===v&&k!=='goal'?'':v);markDirty();keep();return}
  if(t.dataset.dar){const [k,j]=t.dataset.dar.split('|');const it=DARK[k],adv=t.dataset.adv||t.dataset.cedit;
    if(it.auto){cur.dar.ovr=cur.dar.ovr||{};if(autoDar(cur,k).v===+j)delete cur.dar.ovr[k];else cur.dar.ovr[k]=+j}
    else cur.dar[k]=(!adv&&cur.dar[k]===+j)?null:+j;
    markDirty();if(t.dataset.cedit)riskEdit=null;
    if(t.dataset.adv){renderDetail();setTimeout(()=>rqGo('next'),140);return}keep();return}
  if(t.dataset.csize){S.cardSize=t.dataset.csize;Store.saveSettings(S);keep();return}
  if(t.dataset.rq){if(t.dataset.rq==='finish'){finishRisk();return}if(t.dataset.rq==='restart'){cur.dar.done=false;riskQ=0;riskEdit=null;markDirty();renderDetail();window.scrollTo({top:0});return}rqGo(t.dataset.rq);return}
  if(t.dataset.redit){riskEdit=riskEdit===t.dataset.redit?null:t.dataset.redit;keep();return}
  if(t.dataset.txp){const [f,v]=t.dataset.txp.split('|');setTxp(f,v);return}
  if(t.dataset.txreset){delete cur.dar.txp;if(cur.dar.ovr)delete cur.dar.ovr.tx;markDirty();keep();return}
  if(t.dataset.txnone){cur.dar.ovr=cur.dar.ovr||{};cur.dar.ovr.tx=[];markDirty();keep();return}
  if(t.dataset.micronone){cur.dar.micro=[];markDirty();if(t.dataset.cedit)riskEdit=null;if(t.dataset.adv){renderDetail();setTimeout(()=>rqGo('next'),140);return}keep();return}
  if(t.dataset.darm){const [k,j]=t.dataset.darm.split('|');cur.dar.ovr=cur.dar.ovr||{};const base=[...(darVal(cur,k)||[])];const i=base.indexOf(+j);i>=0?base.splice(i,1):base.push(+j);cur.dar.ovr[k]=base.sort((a,b)=>a-b);markDirty();keep();return}
  if(t.dataset.micro){const a=cur.dar.micro||(cur.dar.micro=[]);const i=a.indexOf(t.dataset.micro);i>=0?a.splice(i,1):a.push(t.dataset.micro);markDirty();keep();return}
  if(t.dataset.reset){delete cur.dar.ovr[t.dataset.reset];if(t.dataset.reset==='tx')delete cur.dar.txp;markDirty();keep();return}
  if(t.dataset.wk){const [i,q,v]=t.dataset.wk.split('|');const w=cur.out.wk[+i];w[q]=w[q]===v?'':v;markDirty();keep();return}
  if(t.dataset.imp){const [i,arm]=t.dataset.imp.split('|');const {r}=mapImport(importPool[+i]);const fresh=blank(arm);Object.assign(r,{id:fresh.id,arm});
    flushSave();RECS.set(r.id,r);cur=clone(r);curId=r.id;step='enrol';Store.save(cur);document.querySelector('.scrim')?.remove();setView('rec');renderList();renderDetail();toast(`Enrolled ${r.id} – check the imported data`);return}
  switch(t.dataset.act){
    case 'new':document.querySelector('.scrim')?.remove();newRec(t.dataset.arm||'Intervention');break;
    case 'home':cur=null;curId=null;setView('list');renderDetail();window.scrollTo({top:0});break;
    case 'demo':loadDemo(t.dataset.p);break;
    case 'back':flushSave();if(isQuick(cur)){cur=null;curId=null}setView('list');renderList();renderDetail();break;
    case 'quick':flushSave();riskFor=null;cur=blank('Quick');curId=null;step='enrol';printName='';setView('rec');renderList();renderDetail();window.scrollTo({top:0});break;
    case 'qclear':riskFor=null;cur=blank('Quick');step='enrol';printName='';renderDetail();window.scrollTo({top:0});toast('Cleared');break;
    case 'promote':{const arm=t.dataset.arm||'Intervention';const r=clone(cur);const f=blank(arm);Object.assign(r,{id:f.id,arm,enrol:today(),createdAt:f.createdAt,out:f.out});RECS.set(r.id,r);cur=clone(r);curId=r.id;step='enrol';Store.save(cur);renderList();renderDetail();toast(`Enrolled as ${r.id}`);break}
    case 'overview':flushSave();cur=null;curId=null;setView('overview');renderList();renderDetail();break;
    case 'import':openImport();break;
    case 'settings':openSettings();break;
    case 'data':openData();break;
    case 'csv':document.querySelector('.scrim')?.remove();saveFile(`ramadan1448_study_${today()}.csv`,csvRows(),'text/csv');break;
    case 'backup':document.querySelector('.scrim')?.remove();saveFile(`ramadan1448_backup_${today()}.json`,JSON.stringify({module:'FMS DM Clinic Ramadan 1448H',exported:new Date().toISOString(),settings:S,records:[...RECS.values()]},null,1),'application/json');break;
    case 'restore':$('#restoreIn').click();break;
    case 'diaryimp':$('#diaryIn').click();break;
    case 'merge':$('#mergeIn').click();break;
    case 'diarysync':syncDiaryNow();break;
    case 'copyt':copyTable(t.dataset.t);break;
    case 'pdfrep':exportReport();break;
    case 'copyabs':copy(abstractText(abstractData()),'Paragraph copied');break;
    case 'edittx':{step='risk';const items=darItems(cur);if(cur.dar.done)riskEdit='tx';else riskQ=items.findIndex(x=>x.k==='tx');renderDetail();window.scrollTo({top:0});break}
    case 'resetplan':cur.planEdit={};markDirty();keep();break;
    case 'emr':flushSave();copy(emrText(cur),'EMR note copied');break;
    case 'wa':copy(waText(cur),'WhatsApp message copied');break;
    case 'htmlcard':cardFallback();break;
    case 'viewcard':{const s=modal(`<div class="acts" style="justify-content:space-between;margin-bottom:8px"><h2 style="margin:0">Card preview</h2><button class="btn" data-close>Close</button></div><iframe title="Card preview" style="width:100%;height:70vh;border:1px solid var(--line);border-radius:8px;background:#fff" sandbox></iframe>`,true);s.querySelector('iframe').srcdoc=cardDoc(cur);break}
    case 'dlcard':{let bytes;try{bytes=(S.cardSize||'A6')==='A6'?cardPDF_A6(cur):cardPDF(cur)}catch(err){console.error(err);toast('Could not build the PDF');cardFallback();break}
      const fn=`Ramadan_plan_${(S.cardSize||'A6')}_${isQuick(cur)?'patient':cur.id}${printName.trim()?'_'+printName.trim().replace(/[^A-Za-z0-9]+/g,'-').slice(0,30):''}.pdf`;
      saveFile(fn,bytes,'application/pdf',()=>pdfFallback(bytes)).then(ok=>{if(ok)toast('PDF saved – print on A4 (2 pages)')});break}
    case 'delete':{const s=modal(`<h2>Delete ${esc(cur.id)}?</h2><p>This removes the record for everyone using the study database. This cannot be undone.</p><div class="acts"><button class="btn danger" id="yes">Delete</button><button class="btn" data-close>Cancel</button></div>`);
      s.querySelector('#yes').onclick=async()=>{const id=cur.id;RECS.delete(id);cur=null;curId=null;s.remove();try{await Store.remove(id)}catch(e){toast('Delete failed')}setView('list');renderList();renderDetail()};break}
  }
});
document.addEventListener('input',e=>{const t=e.target;
  if(t.id==='q'){query=t.value;const p=t.selectionStart;renderList();const n=$('#q');n.focus();n.setSelectionRange(p,p);return}
  if(t.id==='dgl'){const v=num(t.value),o=$('#dgr');if(v==null||v<1||v>35){o.className='hint';o.textContent='Enter a reading between 1 and 35.';return}
    const [c,m]=v<3.9?['danger','Low: break the fast now. The clinic team is alerted.']:v<=5?['warn','Recheck within 1 hour.']:v>16.6?['danger','High: break the fast. The clinic team is alerted.']:['ok','No alert. Continue the plan and check again as advised.'];
    o.className='callout '+c;o.textContent=m;return}
  if(t.id==='pname'){printName=t.value;return}
  if(!cur)return;
  if(t.dataset.k){setK(cur,t.dataset.k,t.value);markDirty();return}
  if(t.dataset.med){const [k,s]=t.dataset.med.split('|');cur.meds[k]=cur.meds[k]||{};cur.meds[k][s]=t.value;markDirty();return}
  if(t.dataset.plan){const [k,f]=t.dataset.plan.split('|');cur.planEdit[k]=cur.planEdit[k]||{};cur.planEdit[k][f]=t.value;markDirty();return}
});
document.addEventListener('change',async e=>{const t=e.target;
  if(t.id==='fileIn'&&t.files[0]){try{const j=JSON.parse(await t.files[0].text());const pts=findPatients(j);if(!pts||!pts.length)throw 0;importPool=pts;renderImport()}catch(err){toast('Could not read a DM Clinic backup from that file')}t.value='';return}
  if(t.id==='restoreIn'&&t.files[0]){restore(t.files[0]);t.value='';document.querySelector('.scrim')?.remove();return}
  if(t.id==='mergeIn'&&t.files[0]){const f=t.files[0];t.value='';document.querySelector('.scrim')?.remove();openMerge(f);return}
  if(t.id==='diaryIn'&&t.files[0]){const txt=await t.files[0].text();t.value='';document.querySelector('.scrim')?.remove();diaryImport(txt);return}
  if(!cur)return;
  if(t.dataset.edu){cur.edu[t.dataset.edu]=t.checked;if(t.dataset.edu==='card'&&t.checked&&!cur.tCard)cur.tCard=new Date().toISOString();markDirty();keep();return}
  if(t.dataset.tog){cur[t.dataset.tog]=t.checked;markDirty();keep();return}
  if(t.dataset.ins){setIns(t.dataset.ins,t.value);return}
  if(t.dataset.k||t.dataset.med||t.dataset.plan){flushSave();setTimeout(keep,0)}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelector('.scrim')?.remove();return}
  const w=$('#wiz');if(!w||document.querySelector('.scrim')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
  if(/^[1-9]$/.test(e.key)){const b=$$('.opt.big',w)[+e.key-1];if(b){e.preventDefault();b.click()}}
  else if(e.key==='Enter'){const n=$('[data-rq="next"]',w);if(n){e.preventDefault();n.click()}}
  else if(e.key==='Backspace'){const n=$('[data-rq="back"]',w);if(n){e.preventDefault();n.click()}}});

/* ================= boot ================= */
(async function(){
  (()=>{const top=document.querySelector('.top'),root=document.documentElement;const set=()=>root.style.setProperty('--toph',top.offsetHeight+'px');
    try{new ResizeObserver(set).observe(top)}catch(e){addEventListener('resize',set)}set();
    /* header is not pinned: no resizing on scroll */})();
  renderList();renderDetail();
  await Store.init();
  Store.subscribe(recs=>{RECS=new Map(recs.filter(r=>r&&r.id).map(r=>[r.id,r]));
      if(cur&&RECS.has(cur.id)&&!saveT){const fresh=RECS.get(cur.id);if((fresh.updatedAt||'')>(cur.updatedAt||'')){cur=clone(fresh);keep()}}
      renderList();if(!cur&&view!=='overview')renderDetail();if(view==='overview')renderDetail()},
    s=>{S=Object.assign(clone(DEF_SETTINGS),s);applySettings();renderList()});
  applySettings();
})();
