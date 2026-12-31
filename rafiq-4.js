/* ================= live diary sync (Google Sheets connector) ================= */
const GS='Google Sheets';let MCP=null,DIARY={state:'off',sum:null,alerts:[],at:null,err:null,msg:''},diaryUnsub=[];
function sheetId(){const v=(S.diarySheet||'').trim();const m=/\/d\/([A-Za-z0-9_-]{20,})/.exec(v);return m?m[1]:(/^[A-Za-z0-9_-]{20,}$/.test(v)?v:'')}
function valuesOf(res){const p=res&&(res.payload!==undefined?res.payload:res);const q=p&&(p.values?p:(p.content&&p.content.values?p.content:null));return q?q.values:(p&&p.range!==undefined?[]:null)}
const DIARY_ERR={server_not_connected:'Google Sheets is not connected. Add it in claude.ai Settings → Connectors, then reload this page.',
  needs_reauth:'Google Sheets needs reconnecting. Reconnect it in claude.ai Settings → Connectors.',
  selection_required:'You have more than one Google Sheets connector. Choose one when claude.ai asks, then reload.',
  approval_required:'This page needs your permission to read the diary sheet.',not_in_manifest:'This page needs your permission to read the diary sheet.',
  blocked_by_policy:'Your organisation blocks Google Sheets access from pages. Use Data → Import diary summary instead.',
  server_unavailable:'Google Sheets did not answer. The page will try again shortly.',tool_error:'Google Sheets could not read the diary sheet. Check the sheet link in Settings and that your account can open it.'};
function diaryErr(e){const c=(e&&e.code)||'upstream_error';DIARY.err=c;DIARY.msg=DIARY_ERR[c]||('Diary sync failed ('+c+'). Use Data → Import diary summary instead.');
  if(['needs_reauth','server_not_connected','blocked_by_policy','approval_required','not_in_manifest'].includes(c)){DIARY.sum=null;DIARY.alerts=[]}
  DIARY.state='error';if(view==='overview')renderDetail()}
function onSummary(ev){if(ev.type==='error'){diaryErr(ev.error);return}const v=valuesOf(ev.result);const list=summaryRows(v||[]);
  if(!list){DIARY.state='error';DIARY.err='format';DIARY.msg='The Summary tab was not found in that sheet. Check the sheet link in Settings.';if(view==='overview')renderDetail();return}
  DIARY.sum=list;DIARY.at=(ev.result&&ev.result.cache&&ev.result.cache.storedAt)||Date.now();DIARY.state='ok';DIARY.err=null;
  if(S.autoDiary!==false&&Store.canWrite){const n=applyDiary(list,false);if(n){renderList();if(view==='rec')keep()}}
  if(view==='overview')renderDetail()}
function onEntries(ev){if(ev.type==='error')return;const v=valuesOf(ev.result);if(!v||!v.length)return;const h=v[0].map(x=>String(x).toLowerCase());
  const ix=k=>h.findIndex(x=>x.startsWith(k)),I={id:ix('study id'),date:ix('date'),lo:ix('lowest'),hi:ix('highest'),flag:ix('flag'),broke:ix('broke'),hosp:ix('hospital'),why:ix('reason')};
  const toISO=s=>{const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(s||''));return m?`${m[3]}-${pad(m[2])}-${pad(m[1])}`:''};
  const cut=addDays(today(),-7);
  DIARY.alerts=v.slice(1).filter(r=>r[I.flag]&&String(r[I.flag]).trim()).map(r=>({id:String(r[I.id]||'').toUpperCase(),date:toISO(r[I.date]),flag:String(r[I.flag]).trim(),lo:r[I.lo]||'',hi:r[I.hi]||'',broke:r[I.broke]||'',why:r[I.why]||'',hosp:r[I.hosp]||''}))
    .filter(a=>a.date&&a.date>=cut).sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
  if(view==='overview')renderDetail()}
function startDiarySync(){diaryUnsub.forEach(u=>{try{u()}catch(e){}});diaryUnsub=[];const id=sheetId();
  if(!MCP){DIARY.state='na';return}if(!id){DIARY.state='nosheet';return}DIARY.state='loading';
  try{diaryUnsub.push(MCP.watchTool(GS,'get_values',{spreadsheetId:id,range:'Summary!A1:L400'},onSummary,{refetchInterval:600000}));
    diaryUnsub.push(MCP.watchTool(GS,'get_values',{spreadsheetId:id,range:'Entries!A1:Q'},onEntries,{refetchInterval:600000}))}catch(e){diaryErr({code:'bad_request'})}}
async function syncDiaryNow(){if(!MCP){toast('Live sync needs this page open in Claude');return}const id=sheetId();if(!id){toast('Add the diary sheet link in Settings');return}
  DIARY.state='loading';renderDetail();
  try{const r=await MCP.callTool(GS,'get_values',{spreadsheetId:id,range:'Summary!A1:L400'},{cache:{refresh:true,staleTime:0,gcTime:600000}});onSummary({type:'data',result:r});
    const e=await MCP.callTool(GS,'get_values',{spreadsheetId:id,range:'Entries!A1:Q'},{cache:{refresh:true,staleTime:0,gcTime:600000}});onEntries({type:'data',result:e});startDiarySync();toast('Diary synced')}
  catch(err){diaryErr(err)}}
function diaryPanelHTML(){const all=[...RECS.values()],sum=DIARY.sum||[],byId=Object.fromEntries(sum.map(d=>[d.id,d]));
  const stat=arm=>{const ids=all.filter(r=>arm==='C'?isCtl(r):!isCtl(r)).map(r=>r.id),with_=ids.filter(i=>byId[i]),days=with_.map(i=>byId[i].days||0);return{n:ids.length,w:with_.length,mean:days.length?days.reduce((a,b)=>a+b,0)/days.length:null}};
  const I=stat('I'),C=stat('C'),unk=sum.filter(d=>!RECS.has(d.id));
  let status;
  if(DIARY.state==='na')status='<div class="callout info"><span>ⓘ</span><span>Live sync works when this page is open in Claude and you are signed in. Otherwise use Data → Import diary summary.</span></div>';
  else if(DIARY.state==='nosheet')status='<div class="callout info"><span>ⓘ</span><span>Add the diary Google Sheet link in Settings to sync automatically.</span></div>';
  else if(DIARY.state==='loading')status='<div class="hint">Reading the diary sheet…</div>';
  else if(DIARY.state==='error')status=`<div class="callout warn"><span>!</span><span style="flex:1">${esc(DIARY.msg)}</span>${['approval_required','not_in_manifest','server_unavailable','tool_error','upstream_error','format'].includes(DIARY.err)?'<button class="btn sm" data-act="diarysync">'+(['approval_required','not_in_manifest'].includes(DIARY.err)?'Allow and sync':'Try again')+'</button>':''}</div>`;
  else status=`<div class="hint">Updated ${new Date(DIARY.at).toLocaleString('en-GB',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})} · refreshes every 10 minutes while open${S.autoDiary!==false?' · outcomes filled automatically':''}</div>`;
  const al=DIARY.alerts||[];
  return `<section class="sec"><header><h2>Digital diary (live from Google Sheet)</h2><div class="r"><button class="btn sm" data-act="diarysync">Sync now</button></div></header><div class="pad">${status}
   ${DIARY.state==='ok'?`<div class="kv" style="margin:10px 0"><span>Intervention with diary entries</span><span class="mono">${I.w} / ${I.n}${I.mean!=null?` · mean ${fmtN(Math.round(I.mean*10)/10)} days`:''}</span><span>Control with diary entries</span><span class="mono">${C.w} / ${C.n}${C.mean!=null?` · mean ${fmtN(Math.round(C.mean*10)/10)} days`:''}</span>${unk.length?`<span>IDs in diary not enrolled</span><span class="mono" style="color:var(--warn)">${unk.slice(0,10).map(d=>esc(d.id)).join(', ')}${unk.length>10?'…':''}</span>`:''}</div>
   <div class="lbl" style="margin:12px 0 6px">Alerts, last 7 days (for check-in calls)</div>
   ${al.length?`<div class="tbl"><table class="t"><thead><tr><th>Study ID</th><th>Date</th><th>Flag</th><th>Lowest</th><th>Highest</th><th>Broke fast</th><th>Hospital</th></tr></thead><tbody>${al.slice(0,40).map(a=>`<tr><td class="mono">${RECS.has(a.id)?`<button class="inline-link" data-open="${esc(a.id)}">${esc(a.id)}</button>`:esc(a.id)}</td><td>${fmtD(a.date)}</td><td><span class="pill ${a.flag==='LOW'?'danger':a.flag==='HIGH'?'warn':'acc'}">${esc(a.flag)}</span></td><td class="mono">${esc(a.lo)}</td><td class="mono">${esc(a.hi)}</td><td>${esc(a.broke)}${a.why?' · '+esc(a.why):''}</td><td>${esc(a.hosp)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="hint">No LOW, HIGH or CHECK entries in the last 7 days.</div>'}`:''}
   </div></section>`}

/* ================= settings / data ================= */
function openSettings(){const s=modal(`<h2>Settings</h2><div class="grid" style="padding:0">
  <div class="fld w2"><label class="lbl" for="sClinic">Clinic name</label><input class="inp" id="sClinic" value="${esc(S.clinic)}"></div>
  <div class="fld"><label class="lbl" for="sPhone">Clinic phone (on card)</label><input class="inp" id="sPhone" value="${esc(S.phone)}"></div>
  <div class="fld"><label class="lbl" for="sStart">Ramadan start (expected)</label><input class="inp" type="date" id="sStart" value="${esc(S.ramadanStart)}"></div>
  <div class="fld"><label class="lbl" for="sEnd">Hari Raya (expected)</label><input class="inp" type="date" id="sEnd" value="${esc(S.ramadanEnd)}"></div>
  <div class="fld"><label class="lbl" for="sT">Target per arm</label><input class="inp mono" type="number" id="sT" value="${esc(S.target)}"></div>
  <div class="fld full"><label class="lbl" for="sDiary">Digital diary link (Apps Script web app URL, ends in /exec)</label><input class="inp" id="sDiary" value="${esc(S.diaryUrl||'')}" placeholder="https://script.google.com/macros/s/…/exec"><span class="hint">Each patient's card, QR code and WhatsApp message get this link with their study ID added. Leave blank to use the paper diary only.</span></div>
  <div class="fld full"><label class="lbl" for="sSheet">Diary Google Sheet link (for live sync)</label><input class="inp" id="sSheet" value="${esc(S.diarySheet||'')}" placeholder="https://docs.google.com/spreadsheets/d/…/edit"><label class="check" style="margin-top:6px"><input type="checkbox" id="sAuto" ${S.autoDiary!==false?'checked':''}> Fill Ramadan outcomes automatically from the diary Summary tab</label><span class="hint">Uses your Google Sheets connector. Diary-based fields (diary returned, hypoglycaemia, high readings, days fast broken, hospital/ED) are updated whenever the sheet changes; other outcome fields are left alone.</span></div></div>
  <div class="acts" style="margin-top:14px"><button class="btn pri" id="sSave">Save</button><button class="btn" data-close>Cancel</button></div>`);
  s.querySelector('#sSave').onclick=()=>{S={clinic:$('#sClinic').value.trim()||DEF_SETTINGS.clinic,phone:$('#sPhone').value.trim(),ramadanStart:$('#sStart').value||DEF_SETTINGS.ramadanStart,ramadanEnd:$('#sEnd').value||DEF_SETTINGS.ramadanEnd,target:num($('#sT').value)||100,diaryUrl:($('#sDiary').value||'').trim(),cardSize:S.cardSize||'A6',diarySheet:($('#sSheet').value||'').trim(),autoDiary:$('#sAuto').checked};
    startDiarySync();
    Store.saveSettings(S);applySettings();s.remove();renderList();renderDetail();toast('Settings saved')}}
function applySettings(){$('#clinicName').textContent=`${S.clinic} · Ramadan from ${fmtD(S.ramadanStart)}`}
function openData(){const s=modal(`<h2>Data</h2><p class="hint">${Store.mode==='db'?'Records are in this page’s study database, shared with collaborators who have Contributor access. Export a backup weekly anyway.':'Records are saved in this browser only. Download a backup regularly; clearing the browser deletes them.'}</p>
  <div class="acts"><button class="btn pri" data-act="csv">Export CSV (one row per patient)</button><button class="btn" data-act="backup">Download backup (JSON)</button><button class="btn" data-act="restore">Restore backup</button><button class="btn" data-act="merge">Merge from colleague (CSV or backup)</button><button class="btn" data-act="diaryimp">Import diary summary (CSV)</button><button class="btn" data-close>Close</button></div>
  <p class="hint" style="margin-top:12px">CSV columns: study ID, arm, baseline, each DAR item's points, total and category, regimens before (morning/lunch/evening/bedtime) and during Ramadan (sahur/iftar), education, weekly check-ins and post-Ramadan outcomes.</p>`)}
async function restore(file){try{const j=JSON.parse(await file.text());const arr=Array.isArray(j)?j:j.records;if(!Array.isArray(arr))throw 0;let n=0;
  for(const r of arr){if(!r||!r.id||!/^[IC]-\d+$/.test(r.id))continue;if(RECS.has(r.id)&&(RECS.get(r.id).updatedAt||'')>=(r.updatedAt||''))continue;RECS.set(r.id,r);Store.save(r);n++}
  renderList();toast(`Restored ${n} record${n===1?'':'s'}`)}catch(e){toast('Not a valid Ramadan module backup')}}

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
