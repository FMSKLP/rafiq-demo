/* =====================================================================
   Sources
   - Afandi B et al. The 2026 Update of the IDF-DAR Risk Calculator (J Diabetes Endocr Pract, 2025): Fig 1 points, Fig 2 bands
   - IDF-DAR Diabetes and Ramadan Practical Guidelines 2021: ch 8 (nutrition), ch 10 Figs 2-5 (drug adjustment), break-fast rules
   - CPG Management of T2DM 6th ed (2020) s6.4, Table 6-5 (OGLD timing)
   Every suggestion is a prompt for the treating doctor, who decides.
   ===================================================================== */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const num=v=>{if(v===''||v==null)return null;const n=parseFloat(v);return isFinite(n)?n:null};
const pad=n=>String(n).padStart(2,'0');
const dstr=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>dstr(new Date());
const parseD=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
const fmtD=s=>{const d=parseD(s);return d?`${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()}`:''};
const addDays=(s,n)=>{const d=parseD(s);if(!d)return '';d.setDate(d.getDate()+n);return dstr(d)};
const fmtN=n=>n==null?'—':(Math.round(n*100)/100).toString();
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2400)}
function modal(html,wide){const s=document.createElement('div');s.className='scrim';s.innerHTML=`<div class="modal ${wide?'wide':''}" role="dialog" aria-modal="true">${html}</div>`;s.addEventListener('click',e=>{if(e.target===s||e.target.closest('[data-close]'))s.remove()});document.body.appendChild(s);return s}
function setSync(st,t){const s=$('#sync');s.className='sync '+st;s.querySelector('span').textContent=t}

/* ================= formulary ================= */
// slots: m = morning/pre-breakfast, l = lunch/afternoon, e = evening/pre-dinner, b = bedtime
const SLOTS=[['m','Morning'],['l','Lunch / afternoon'],['e','Evening / dinner'],['b','Bedtime']];
const DRUGS=[
  {k:'metIR',l:'Metformin',u:'mg',cls:'met',g:'OGLD',slots:'mle'},
  {k:'metXR',l:'Metformin XR',u:'mg',cls:'met',g:'OGLD',slots:'meb'},
  {k:'glic',l:'Gliclazide MR',u:'mg',cls:'su',g:'OGLD',slots:'me'},
  {k:'dapa',l:'Dapagliflozin',u:'mg',cls:'sglt2',g:'OGLD',slots:'me'},
  {k:'empa',l:'Empagliflozin',u:'mg',cls:'sglt2',g:'OGLD',slots:'me'},
  {k:'vilda',l:'Vildagliptin',u:'mg',cls:'dpp4',g:'OGLD',slots:'me'},
  {k:'insN',l:'Insugen N (NPH)',u:'u',cls:'basal',g:'Insulin',slots:'meb'},
  {k:'levemir',l:'Levemir (detemir)',u:'u',cls:'basal',g:'Insulin',slots:'meb'},
  {k:'lantus',l:'Lantus (glargine U100)',u:'u',cls:'basal',g:'Insulin',slots:'meb'},
  {k:'toujeo',l:'Toujeo (glargine U300)',u:'u',cls:'ultra',g:'Insulin',slots:'meb'},
  {k:'insR',l:'Insugen R (regular)',u:'u',cls:'short',g:'Insulin',slots:'mle'},
  {k:'novorapid',l:'NovoRapid (aspart)',u:'u',cls:'short',g:'Insulin',slots:'mle'},
  {k:'mixtard',l:'Mixtard 30',u:'u',cls:'premix',g:'Insulin',slots:'mle'},
  {k:'novomix',l:'NovoMix 30',u:'u',cls:'premix',g:'Insulin',slots:'mle'}];
const DRUG=Object.fromEntries(DRUGS.map(d=>[d.k,d]));

/* ================= DAR 2026 risk elements (Fig 1) ================= */
const DAR=[
  {k:'preg',l:'Pregnancy with any type of diabetes',o:[['No',0],['Yes',6.5]]},
  {k:'type',l:'Diabetes type',auto:true,o:[['Type 2 or other type',0],['Type 1 or LADA',1]]},
  {k:'dur',l:'Duration of diabetes',auto:true,o:[['Under 10 years',0],['10–20 years',0.5],['Over 20 years',1]]},
  {k:'tx',l:'Type of diabetes treatment',auto:true,multi:true,o:[['Multiple daily premixed insulin injections',2],['Once daily premixed insulin',1.5],['Open loop insulin pump',1.5],['Automated insulin delivery system',1],['Standard basal insulin (NPH, detemir, glargine 100)',1],['Ultra long-acting basal (glargine 300, degludec)',0.75],['Short-acting insulin',0.75],['Glibenclamide or glipizide',0.75],['Modern SU (gliclazide MR, glimepiride) or repaglinide',0.5],['≥2 glucose-lowering medicines excluding insulin or SU',0.25]],
    hint:''},
  {k:'hypo',l:'Hypoglycaemia',o:[['None in the last 4 weeks',0],['Less than once a week',0.5],['1–2 episodes a week',1],['3–5 episodes a week',2],['6–7 episodes a week',3],['More than once daily',4],['Severe hypoglycaemia in the last 4 weeks',5],['Impaired hypoglycaemia awareness',6.5]]},
  {k:'a1c',l:'HbA1c',auto:true,o:[['Below 7.5%',0],['7.5–9%',0.5],['Above 9%',1]]},
  {k:'smbg',l:'Glucose monitoring',o:[['Done as indicated',0],['Suboptimally done',1],['Not done',2],['Any type of CGM',-0.5]]},
  {k:'dka',l:'Hyperglycaemic emergencies (DKA / HHS)',o:[['None in the last 6 months',0],['4–6 months ago',1],['2–3 months ago',2],['In the last month',3.5]]},
  {k:'macro',l:'Macrovascular complications',o:[['None',0],['Stable macrovascular disease',2],['Unstable macrovascular disease',6.5]]},
  {k:'neph',l:'Nephropathy (eGFR, mL/min)',auto:true,o:[['Above 60',0],['45–60',2],['30–45',4],['Below 30',6.5]]},
  {k:'micro',l:'Neuropathy, foot complications or retinopathy',count:['Neuropathy','Foot complications','Diabetic retinopathy'],o:[['None',0],['1 complication',1],['2 complications',2],['3 complications',3]]},
  {k:'cog',l:'Cognitive function, frailty and age',o:[['Normal cognition, no frailty',0],['Age over 70 with no home support',1],['Mild to moderate frailty (CFS 5–6)',4],['Advanced frailty (CFS 7–9)',6.5],['Impaired cognitive function',6.5]],hint:'Choose the highest that applies. CFS = Clinical Frailty Scale (local definition).'},
  {k:'labour',l:'Physical labour',o:[['Low intensity',0],['Moderate intensity',2],['High intensity',4]],hint:'High: construction, all-day delivery rider, farm work. Moderate: standing or factory work, hawker, cleaner. Low: office, home.'},
  {k:'edu',l:'Fasting-focused education (before today)',o:[['Yes',0],['No',1]]},
  {k:'hours',l:'Fasting hours',o:[['Under 16 hours (Malaysia ≈ 13.5 h)',0],['16 hours or more',1]]}];
const DARK=Object.fromEntries(DAR.map(d=>[d.k,d]));
const CAT={low:{l:'Low risk',bm:'Risiko rendah',c:'ok',rec:'Fasting is generally safe with medical evaluation, medication adjustment and education.',recBm:'Berpuasa secara amnya selamat dengan penilaian doktor, pelarasan ubat dan pendidikan.'},
  mod:{l:'Moderate risk',bm:'Risiko sederhana',c:'warn',rec:'Safety of fasting is uncertain. Fast with caution, close glucose monitoring and a clear plan; break the fast if problems arise.',recBm:'Keselamatan berpuasa tidak pasti. Berpuasa dengan berhati-hati, kerap periksa gula dan ikut pelan; berbuka jika ada masalah.'},
  high:{l:'High risk',bm:'Risiko tinggi',c:'danger',rec:'Fasting is unsafe. Strongly advise not to fast. If the patient insists, give the full plan and very close monitoring.',recBm:'Berpuasa tidak selamat. Sangat dinasihatkan tidak berpuasa. Jika tetap mahu berpuasa, ikut pelan sepenuhnya dan pantau gula dengan sangat rapi.'}};
function catOf(s){return s<=3?'low':s<=6?'mod':'high'}

/* ================= state & store ================= */
const COL='ramadan1448';
const DEF_SETTINGS={clinic:'RAFIQ demo clinic',phone:'',ramadanStart:'2027-02-08',ramadanEnd:'2027-03-09',target:100,diaryUrl:'',cardSize:'A6',diarySheet:'',autoDiary:false};
let S=clone(DEF_SETTINGS), RECS=new Map(), cur=null, curId=null, step='enrol', view='welcome', filter='all', query='';
let printName='', importPool=null;
const LPFX='dmr.ram.';
const Store={mode:'local',db:null,user:null,canWrite:true,queue:new Map(),busy:new Set(),
  async init(){},
  lget(k){return null},
  lset(k,v){return true},
  ldel(k){},
  localAll(){return []},
  subscribe(onRecs,onSettings){
    if(this.mode!=='db'){onRecs(this.localAll());const s=this.lget('settings');if(s)try{onSettings(JSON.parse(s))}catch(e){}setSync('ok','Saved on this device only');return}
    setSync('busy','Connecting…');
    const timer=setTimeout(()=>setSync('err','Data store not reachable yet'),10000);
    this.db.collection(COL).onSnapshot(snap=>{if(!snap.metadata.fromCache){clearTimeout(timer);setSync('ok','Saved to study database')}onRecs(snap.docs.map(d=>({...d.data(),id:d.id})))},
      e=>{clearTimeout(timer);setSync('err','Data store error – export a backup');console.warn(e)});
    this.db.doc('settings/main').onSnapshot(s=>{if(s.exists)onSettings(s.data())},()=>{});
  },
  save(r){
    const body=clone(r);delete body._dirty;
    if(this.mode!=='db'){const ok=this.lset('r.'+r.id,JSON.stringify(body));setSync(ok?'ok':'err',ok?'Saved on this device only':'Not saved – storage blocked');return}
    this.queue.set(r.id,body);this.flush(r.id);
  },
  async flush(id){
    if(this.busy.has(id))return;const body=this.queue.get(id);if(!body)return;
    this.queue.delete(id);this.busy.add(id);setSync('busy','Saving…');
    try{await this.db.collection(COL).doc(id).set(body);setSync('ok','Saved to study database')}
    catch(e){if(e&&e.code==='invalid_argument'){this.canWrite=false;setSync('err','Read-only for you – ask the owner for Contributor access')}else if(e&&e.code==='quota_exceeded')setSync('err','Database full – export and tell the owner');else{setSync('err','Not saved – will retry');this.queue.set(id,this.queue.get(id)||body);setTimeout(()=>this.flush(id),3000+Math.random()*2000)}}
    finally{this.busy.delete(id);if(this.queue.has(id))this.flush(id)}
  },
  async remove(id){if(this.mode!=='db'){this.ldel('r.'+id);return}await this.db.collection(COL).doc(id).delete()},
  async saveSettings(s){if(this.mode!=='db'){this.lset('settings',JSON.stringify(s));return}try{await this.db.doc('settings/main').set(s)}catch(e){toast('Settings not saved')}}
};
let saveT=null;
function markDirty(){if(isQuick(cur))return;clearTimeout(saveT);setSync('busy','Editing…');saveT=setTimeout(flushSave,600)}
function flushSave(){clearTimeout(saveT);saveT=null;if(!cur||isQuick(cur))return;cur.updatedAt=new Date().toISOString();RECS.set(cur.id,clone(cur));Store.save(cur);renderList()}

/* ================= record helpers ================= */
function blank(arm){
  const pre=arm==='Control'?'C':'I';
  const used=[...RECS.keys()].filter(k=>k.startsWith(pre+'-')).map(k=>+k.slice(2)).filter(n=>!isNaN(n));
  const id=arm==='Quick'?'QUICK':`${pre}-${String((used.length?Math.max(...used):0)+1).padStart(3,'0')}`;
  return {id,arm,enrol:today(),initials:'',rn:'',age:'',sex:'',dmType:'Type 2',dxYear:'',a1c:'',a1cDate:'',egfr:'',wt:'',ht:'',
    intent:'',dar:{preg:0,hypo:null,smbg:null,dka:0,macro:null,micro:[],cog:null,labour:null,edu:null,hours:0,ovr:{}},
    meds:{},planEdit:{},decision:'',goal:'',edu:{},ctlPlan:'',by:'',notes:'',
    out:{wk:[{},{},{},{}]},createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
}
function isCtl(r){return r.arm==='Control'}
function isQuick(r){return !!r&&r.arm==='Quick'}
function durYears(r){const y=num(r.dxYear);if(!y)return null;const ref=parseD(S.ramadanStart)||new Date();return ref.getFullYear()-y}
function onDrug(r,k){const m=r.meds[k];return m&&SLOTS.some(([s])=>num(m[s])>0)}
function drugSlots(r,k){const m=r.meds[k]||{};return SLOTS.filter(([s])=>num(m[s])>0).map(([s])=>s)}
function drugTotal(r,k){const m=r.meds[k]||{};return SLOTS.reduce((a,[s])=>a+(num(m[s])||0),0)}
const onCls=(r,c)=>DRUGS.some(d=>d.cls===c&&onDrug(r,d.k));

/* auto values: returns option index (or array for tx) + reason */
function autoDar(r,k){
  if(k==='type')return{v:/Type 1|LADA/.test(r.dmType)?1:0,why:r.dmType||'type not entered'};
  if(k==='dur'){const y=durYears(r);if(y==null)return{v:null,why:'Enter year of diagnosis'};return{v:y>20?2:y>=10?1:0,why:`${y} years`}}
  if(k==='a1c'){const a=num(r.a1c);if(a==null)return{v:null,why:'Enter HbA1c'};return{v:a>9?2:a>=7.5?1:0,why:`HbA1c ${a}%`}}
  if(k==='neph'){const e=num(r.egfr);if(e==null)return{v:null,why:'Enter eGFR'};return{v:e<30?3:e<45?2:e<=60?1:0,why:`eGFR ${e}`}}
  if(k==='tx'){const sel=[];const premix=DRUGS.filter(d=>d.cls==='premix'&&onDrug(r,d.k));
    if(premix.some(d=>drugSlots(r,d.k).length>=2))sel.push(0);else if(premix.length)sel.push(1);
    if(onCls(r,'basal'))sel.push(4);if(onCls(r,'ultra'))sel.push(5);if(onCls(r,'short'))sel.push(6);if(onCls(r,'su'))sel.push(8);
    const nonIns=['met','sglt2','dpp4'].filter(c=>onCls(r,c)).length;if(nonIns>=2)sel.push(9);
    const any=DRUGS.some(d=>onDrug(r,d.k));
    return{v:sel,why:any?'from medicines entered':'Enter medicines on step 3 (or select here)'}}
  return{v:null,why:''};
}
function darVal(r,k){ // option index or array
  const it=DARK[k],d=r.dar;
  if(it.auto){if(d.ovr&&d.ovr[k]!==undefined&&d.ovr[k]!==null)return d.ovr[k];return autoDar(r,k).v}
  if(k==='micro'){return (d.micro||[]).length}
  if(k==='preg'&&r.sex==='Male')return 0;
  return d[k];
}
function darPts(r,k){const it=DARK[k],v=darVal(r,k);if(v==null)return null;if(it.multi)return (v||[]).reduce((a,i)=>a+it.o[i][1],0);return it.o[v]?it.o[v][1]:null}
function darScore(r){let s=0,missing=[];for(const it of DAR){const p=darPts(r,it.k);if(p==null)missing.push(it.l);else s+=p}s=Math.round(s*100)/100;return{s,cat:catOf(s),missing,complete:!missing.length,flag65:DAR.some(it=>!it.multi&&darPts(r,it.k)===6.5)}}

/* ================= medication engine ================= */
const fl=x=>Math.max(0,Math.floor(x)); // insulin rounding down
const r30=x=>Math.max(0,Math.round(x/30)*30); // gliclazide MR 30 mg steps
function hypoRecent(r){const v=darVal(r,'hypo');return v!=null&&v>0}
function wellControlled(r){const a=num(r.a1c);return a!=null&&a<7.5}
function plan(r){
  const out=[],a1c=num(r.a1c),egfr=num(r.egfr),age=num(r.age),hypo=hypoRecent(r);
  for(const d of DRUGS){if(!onDrug(r,d.k))continue;
    const m=r.meds[d.k],sl=drugSlots(r,d.k),n=sl.length,tot=drugTotal(r,d.k),v=s=>num(m[s])||0;
    const P={k:d.k,drug:d.l,u:d.u,before:sl.map(s=>`${SLOTS.find(x=>x[0]===s)[1]} ${v(s)}`).join(', '),sahur:0,iftar:0,note:'',noteBm:'',flags:[],src:''};
    switch(d.cls){
      case 'met':
        if(d.k==='metXR'){P.iftar=tot;P.note='Whole daily dose at iftar.';P.noteBm='Ambil semua dos semasa berbuka.';P.src='IDF Fig 2'}
        else if(n===1){P.iftar=tot;P.note='Take at iftar. No dose change.';P.noteBm='Ambil semasa berbuka. Dos tidak berubah.';P.src='IDF Fig 2'}
        else if(n===2){const ds=sl.map(v).sort((a,b)=>b-a);P.iftar=ds[0];P.sahur=ds[1];P.note='Iftar and sahur. No dose change.';P.noteBm='Semasa berbuka dan sahur. Dos tidak berubah.';P.src='IDF Fig 2'}
        else{P.sahur=v('m');P.iftar=v('l')+v('e')+v('b');P.note='Morning dose at sahur; afternoon and evening doses combined at iftar.';P.noteBm='Dos pagi semasa sahur; dos tengah hari dan malam digabung semasa berbuka.';P.src='IDF Fig 2'}
        if(egfr!=null&&egfr<30)P.flags.push(['danger','eGFR below 30: metformin contraindicated – review.']);
        else if(egfr!=null&&egfr<45&&tot>1000)P.flags.push(['warn','eGFR 30–44: keep metformin at 1 g/day or less.']);
        break;
      case 'su':
        if(n===1){const base=tot;P.iftar=(wellControlled(r)||hypo)?r30(base/2)||30:base;
          P.note=P.iftar<base?`Move to iftar and reduce (${hypo?'recent hypoglycaemia':'HbA1c below 7.5%'}).`:'Move to iftar. No dose change.';
          P.noteBm=P.iftar<base?'Ambil semasa berbuka, dos dikurangkan.':'Ambil semasa berbuka. Dos tidak berubah.';P.src='IDF Fig 3; CPG T6-5'}
        else{P.iftar=v('m');const ev=v('e')+v('b');P.sahur=(hypo&&wellControlled(r))?0:r30(ev/2);
          P.note=P.sahur===0?'Usual morning dose at iftar; omit the sahur dose (well controlled with hypoglycaemia).':'Usual morning dose at iftar; evening dose halved and taken at sahur.';
          P.noteBm=P.sahur===0?'Dos pagi semasa berbuka; tiada dos semasa sahur.':'Dos pagi semasa berbuka; dos malam dikurangkan separuh dan diambil semasa sahur.';P.src='IDF Fig 3'}
        P.flags.push(['info','Sulphonylurea: check glucose at midday and before iftar.']);
        break;
      case 'sglt2':
        P.iftar=tot;P.note='Take at iftar. No dose change. Drink 2–3 L water between iftar and sahur.';P.noteBm='Ambil semasa berbuka. Dos tidak berubah. Minum 2–3 liter air antara berbuka dan sahur.';P.src='IDF 2021 ch10/15; CPG';
        if((egfr!=null&&egfr<60)||(age!=null&&age>=70))P.flags.push(['warn',`SGLT2 inhibitor with ${egfr!=null&&egfr<60?'eGFR '+egfr:''}${egfr!=null&&egfr<60&&age>=70?' and ':''}${age>=70?'age '+age:''}: caution, dehydration risk.`]);
        P.flags.push(['info','Withhold if vomiting, diarrhoea or dehydrated; break the fast.']);
        break;
      case 'dpp4':
        if(n===1){P.iftar=tot}else{P.iftar=Math.max(...sl.map(v));P.sahur=tot-P.iftar}
        P.note=n===1?'Take at iftar. No dose change.':'Iftar and sahur. No dose change.';P.noteBm=n===1?'Ambil semasa berbuka.':'Semasa berbuka dan sahur.';P.src='CPG T6-5; IDF';
        break;
      case 'basal': case 'ultra':
        if(n===1){let pct=20,why='default';if(hypo||(a1c!=null&&a1c<7)){pct=30;why=hypo?'recent hypoglycaemia':'HbA1c below 7%'}else if(a1c!=null&&a1c>9){pct=15;why='HbA1c above 9%'}
          P.iftar=fl(tot*(1-pct/100));P.note=`Reduce ${pct}% (${why}) and give at iftar.`;P.noteBm=`Kurangkan ${pct}% dan suntik semasa berbuka.`;P.src='IDF Fig 4 (15–30%)';P.pct=pct}
        else{P.iftar=v('m');P.sahur=fl((v('e')+v('b'))*0.5);P.note='Usual morning dose at iftar; evening dose halved and given at sahur.';P.noteBm='Dos pagi disuntik semasa berbuka; dos malam dikurangkan separuh dan disuntik semasa sahur.';P.src='IDF Fig 4'}
        break;
      case 'short':{
        if(n===1&&insState(r).reg==='bplus'){P.iftar=tot;P.note='Basal plus: single prandial dose given before iftar (main meal); no sahur dose. Titrate on 2 h post-iftar glucose.';P.noteBm='Satu dos insulin makan disuntik sebelum berbuka (hidangan utama); tiada dos sahur.';P.src='IDF Fig 4 principles';P.flags.push(['warn','Basal plus: confirm which meal; if the patient eats a large sahur, consider a reduced sahur dose instead.']);break}
        const red=(hypo||(a1c!=null&&a1c<7.5))?50:25;
        P.iftar=v('e')||v('m');P.sahur=v('m')?fl(v('m')*(1-red/100)):0;
        P.note=`Usual dose at iftar; omit lunch dose; sahur dose reduced ${red}%.`;P.noteBm=`Dos biasa semasa berbuka; tiada dos tengah hari; dos sahur dikurangkan ${red}%.`;P.src='IDF Fig 4 (25–50%)';
        if(!v('e'))P.flags.push(['warn','No pre-dinner dose entered: iftar dose taken from the breakfast dose – check.']);
        break}
      case 'premix':
        if(n===1){P.iftar=tot;P.note='Normal dose at iftar.';P.noteBm='Dos biasa disuntik semasa berbuka.';P.src='IDF Fig 5'}
        else{let pct=30;if(hypo)pct=50;else if(a1c!=null&&a1c>9)pct=20;
          P.iftar=v('m');P.sahur=fl(v('e')*(1-pct/100));P.pct=pct;
          P.note=`Usual morning dose at iftar; evening dose reduced ${pct}% and given at sahur${n===3?'; omit afternoon dose':''}.`;
          P.noteBm=`Dos pagi disuntik semasa berbuka; dos malam dikurangkan ${pct}% dan disuntik semasa sahur${n===3?'; tiada dos tengah hari':''}.`;P.src='IDF Fig 5 (20–50%)';
          if(n===3)P.flags.push(['warn','Premixed three times daily: adjust iftar/sahur doses and titrate every 3 days.'])}
        P.flags.push(['info','IDF prefers a switch from premixed to basal-bolus some months before Ramadan where possible.']);
        break;
    }
    const e=r.planEdit[d.k];if(e){if(num(e.sahur)!=null)P.sahur=num(e.sahur);if(num(e.iftar)!=null)P.iftar=num(e.iftar);P.edited=num(e.sahur)!=null||num(e.iftar)!=null}
    out.push(P)}
  return out;
}
function onInsulin(r){return DRUGS.some(d=>d.g==='Insulin'&&onDrug(r,d.k))}
function onHypoDrug(r){return onInsulin(r)||onCls(r,'su')}

/* ================= nutrition ================= */
function kcalTarget(r){const ht=num(r.ht),wt=num(r.wt),bmi=ht&&wt?wt/Math.pow(ht/100,2):null;
  const goal=r.goal||(bmi!=null&&bmi>=23?'reduce':'maintain');
  let k;if(r.sex==='Male')k=goal==='reduce'?1800:2000;else if(ht&&ht<150)k=goal==='reduce'?1200:1500;else k=goal==='reduce'?1500:1750;
  return{k,goal,bmi}}
const SPLIT=[['Sahur','Sahur',0.35,'3–5'],['Iftar snack','Snek berbuka',0.10,'1–2'],['Iftar meal','Hidangan berbuka',0.45,'3–6'],['Healthy snack (if needed)','Snek sihat (jika perlu)',0.10,'1–2']];

/* ================= list ================= */
function counts(){const a=[...RECS.values()];const I=a.filter(r=>!isCtl(r)),C=a.filter(isCtl);const done=x=>x.filter(r=>r.out&&r.out.visit).length;return{I:I.length,C:C.length,Id:done(I),Cd:done(C)}}
function renderList(){
  const c=counts(),q=query.trim().toLowerCase();
  const rows=[...RECS.values()].filter(r=>filter==='all'||(filter==='I'?!isCtl(r):filter==='C'?isCtl(r):filter==='out'?!(r.out&&r.out.visit):true))
    .filter(r=>!q||[r.id,r.initials,r.rn].some(x=>(x||'').toLowerCase().includes(q))).sort((a,b)=>a.id.localeCompare(b.id));
  const T=S.target||100;
  $('#list').innerHTML=`
    <div style="display:flex;gap:6px"><button class="btn pri" data-act="new" data-arm="Intervention" style="flex:1">+ Intervention</button><button class="btn" data-act="new" data-arm="Control" style="flex:1">+ Control</button></div>
    <div class="stats">
      <div class="stat"><b>${c.I}</b><span>Intervention / ${T}</span><div class="bar"><i style="width:${Math.min(100,c.I/T*100)}%"></i></div></div>
      <div class="stat ctl"><b>${c.C}</b><span>Control / ${T}</span><div class="bar"><i style="width:${Math.min(100,c.C/T*100)}%"></i></div></div>
      <div class="stat"><b>${c.Id}</b><span>Int. outcomes done</span></div><div class="stat ctl"><b>${c.Cd}</b><span>Ctl. outcomes done</span></div>
    </div>
    <input class="search" id="q" type="search" placeholder="Search study ID, initials, RN" value="${esc(query)}" aria-label="Search">
    <div class="chips">${[['all','All'],['I','Intervention'],['C','Control'],['out','Outcome pending']].map(([k,l])=>`<button class="chip" data-filter="${k}" aria-pressed="${filter===k}">${l}</button>`).join('')}</div>
    <div class="rows">${rows.length?rows.map(rowHTML).join(''):`<div class="empty">${RECS.size?'No patients match.':'No patients enrolled yet.<br>Start with + Intervention or + Control, or import from the DM Clinic backup.'}</div>`}</div>`;
}
function rowHTML(r){const d=darScore(r),C=CAT[d.cat];
  return `<button class="row" data-open="${esc(r.id)}" aria-current="${r.id===curId}">
    <span class="nm mono">${esc(r.id)} <span style="font-family:var(--f-ui);font-weight:500;color:var(--muted)">${esc(r.initials||'')}</span></span>
    <span>${d.complete?`<span class="pill ${C.c} mono">${fmtN(d.s)}</span>`:'<span class="pill mut">Score incomplete</span>'}</span>
    <span class="meta"><span class="pill ${isCtl(r)?'ctl':'acc'}">${isCtl(r)?'Control':'Intervention'}</span><span>Enrolled ${fmtD(r.enrol)}</span>${onInsulin(r)?'<span>Insulin</span>':''}${r.out&&r.out.visit?'<span class="pill ok">Outcome done</span>':''}${r.source?`<span class="pill mut">${esc(r.source)}</span>`:''}</span></button>`}

/* ================= detail ================= */
function setView(v){view=v;document.body.dataset.view=(v==='rec'||v==='overview')?'rec':'list';$('#backBtn').hidden=!(v==='rec'||v==='overview')}
function stepsFor(r){if(isQuick(r))return [['enrol','Patient details'],['risk','Risk calculator'],['meds','Medicine adjustment'],['edu','Nutrition & activity'],['card','Patient card']];return isCtl(r)?[['enrol','Enrolment'],['risk','Baseline DAR (research)'],['meds','Baseline medicines'],['ctl','Usual-care advice'],['out','Ramadan outcomes']]:[['enrol','Enrolment'],['risk','DAR risk'],['meds','Medicines'],['edu','Education'],['card','Patient card'],['out','Ramadan outcomes']]}
function stepDone(r,k){if(k==='enrol')return !!(r.age&&r.sex&&num(r.a1c)!=null&&num(r.egfr)!=null);if(k==='risk')return darScore(r).complete&&!!r.dar.done;if(k==='meds')return DRUGS.some(d=>onDrug(r,d.k))||r.dietOnly;if(k==='edu')return ['nutri','act','hypo','bf','smbg'].every(x=>r.edu[x]);if(k==='card')return !!r.edu.card;if(k==='ctl')return !!r.ctlPlan;if(k==='out')return !!(r.out&&r.out.visit);return false}
function renderDetail(){
  const el=$('#detail');
  if(view==='overview'){el.innerHTML=overviewHTML();return}
  if(!cur){el.innerHTML=welcomeHTML();return}
  const r=cur,d=darScore(r),C=CAT[d.cat],st=stepsFor(r);if(!st.some(s=>s[0]===step))step='enrol';
  if(isQuick(r)){el.innerHTML=quickHead(r,d,C,st);return}
  el.innerHTML=`<div class="chead"><div class="grow"><h1 class="mono">${esc(r.id)}${r.initials?` <span style="font-family:var(--f-ui);font-weight:600;color:var(--muted);font-size:18px">${esc(r.initials)}</span>`:''}</h1>
    <div class="sub"><span class="pill ${isCtl(r)?'ctl':'acc'}">${esc(r.arm)}</span>${r.age?`<span>${esc(r.age)} y ${esc(r.sex||'')}</span>`:''}<span>${esc(r.dmType)}</span>${d.complete?`<span class="pill ${C.c}">${C.l} · ${fmtN(d.s)}</span>`:''}<span>Enrolled ${fmtD(r.enrol)}</span>${r.source?`<span class="pill mut">From ${esc(r.source)}${r.origId?' · their ID '+esc(r.origId):''}</span>`:''}</div></div>
    <div class="acts"><button class="btn sm" data-act="emr">Copy EMR note</button><button class="btn sm danger" data-act="delete">Delete</button></div></div>
    <div class="steps" role="tablist">${st.map(([k,l],i)=>`<button class="step ${stepDone(r,k)?'done':''}" role="tab" data-step="${k}" aria-selected="${step===k}"><span class="n">${stepDone(r,k)?'✓':i+1}</span>${l}</button>`).join('')}</div>
    <div id="stepBody">${({enrol:enrolHTML,risk:riskHTML,meds:medsHTML,edu:eduHTML,card:cardHTML,ctl:ctlHTML,out:outHTML})[step](r)}</div>
    <div class="acts" style="justify-content:space-between;margin-top:8px">${(()=>{const i=st.findIndex(s=>s[0]===step);return `<span>${i>0?`<button class="btn" data-step="${st[i-1][0]}">‹ ${st[i-1][1]}</button>`:''}</span><span>${i<st.length-1?`<button class="btn pri" data-step="${st[i+1][0]}">${st[i+1][1]} ›</button>`:''}</span>`})()}</div>`;
}
const DEMO={
  A:{t:'Patient A',d:'Woman, 45. Diabetes for 5 years, HbA1c 7.0%, metformin only.',p:{age:'45',sex:'Female',dxYear:'2022',a1c:'7.0',egfr:'95',wt:'64',ht:'156'},m:{metIR:{m:'500',e:'500'}},r:{hypo:0,smbg:0,macro:0,cog:0,labour:0,edu:0}},
  B:{t:'Patient B',d:'Man, 58. Diabetes for 12 years, HbA1c 8.2%, two tablets and NPH insulin, occasional hypoglycaemia.',p:{age:'58',sex:'Male',dxYear:'2015',a1c:'8.2',egfr:'72',wt:'78',ht:'168'},m:{metIR:{m:'1000',e:'1000'},glic:{m:'60'},insN:{b:'20'}},r:{hypo:1,smbg:1,macro:0,cog:0,labour:0,edu:1}},
  C:{t:'Patient C',d:'Man, 67. Premixed insulin twice daily, eGFR 42, stable heart disease, weekly hypoglycaemia.',p:{age:'67',sex:'Male',dxYear:'2010',a1c:'8.8',egfr:'42',wt:'74',ht:'165'},m:{mixtard:{m:'30',e:'20'}},r:{hypo:2,smbg:1,macro:1,cog:0,labour:0,edu:1}}};
function loadDemo(k){const D=DEMO[k];riskFor=null;cur=blank('Quick');curId=null;printName='';
  if(D){Object.assign(cur,D.p,{intent:'Yes'});cur.meds=clone(D.m);Object.assign(cur.dar,D.r,{done:true})}
  step=D?'risk':'enrol';setView('rec');renderDetail();window.scrollTo({top:0})}
function welcomeHTML(){return `<h1 style="font-family:var(--f-display);font-size:36px;line-height:1.1;margin:8px 0 6px">Try RAFIQ with a fictional patient</h1>
  <p style="margin:0;max-width:65ch;font-size:16px">See the fasting risk score, the suggested sahur and iftar doses, and the plan the patient takes home. Change any answer or dose and the result updates.</p>
  <div class="lgs" data-noi role="group" aria-label="Language">${Object.entries(LANGS).map(([k,l])=>`<button type="button" data-lg="${k}" lang="${l[1]}" aria-pressed="${LG===k}">${l[0]}</button>`).join('')}</div>
  <div class="pts">${Object.entries(DEMO).map(([k,D])=>`<button class="pt" data-act="demo" data-p="${k}"><b>${D.t}</b><span>${D.d}</span><i>Open ›</i></button>`).join('')}
  <button class="pt" data-act="demo" data-p=""><b>Make up your own</b><span>Start blank and answer the questions yourself. Use invented details.</span><i>Start ›</i></button></div>
  <p class="note" style="max-width:75ch">RAFIQ: Ramadan Assessment, Fasting plan, Individualised medication and Quick glucose diary. Rules follow the IDF-DAR 2021 guidelines, the 2026 IDF-DAR risk calculator and the Malaysian type 2 diabetes CPG (2020). The treating doctor always decides.</p>`}

/* ---------- fields ---------- */
function fld(label,key,o={}){const v=getK(cur,key)??'';const id='f_'+key.replace(/\./g,'_');
  let ctl;if(o.seg)ctl=`<div class="seg">${o.seg.map(x=>`<button type="button" class="opt" data-setk="${key}|${esc(x)}" aria-pressed="${v===x}">${esc(x)}</button>`).join('')}</div>`;
  else if(o.ta)ctl=`<textarea class="inp" id="${id}" data-k="${key}">${esc(v)}</textarea>`;
  else ctl=`<input class="inp ${o.t==='number'?'mono':''}" id="${id}" data-k="${key}" type="${o.t||'text'}" ${o.t==='number'?`inputmode="decimal" step="${o.step||'any'}"`:''} value="${esc(v)}" ${o.ph?`placeholder="${esc(o.ph)}"`:''}>`;
  return `<div class="fld ${o.full?'full':''} ${o.w2?'w2':''}"><label class="lbl" ${o.seg?'':`for="${id}"`}>${esc(label)}</label>${ctl}${o.hint?`<span class="hint">${o.hint}</span>`:''}</div>`}
function getK(o,p){return p.split('.').reduce((a,k)=>a==null?undefined:a[k],o)}
function setK(o,p,v){const ks=p.split('.');let a=o;for(let i=0;i<ks.length-1;i++){if(a[ks[i]]==null||typeof a[ks[i]]!=='object')a[ks[i]]={};a=a[ks[i]]}a[ks[ks.length-1]]=v}

function enrolHTML(r){
  if(isQuick(r))return quickEnrolHTML(r);
  const ht=num(r.ht),wt=num(r.wt),bmi=ht&&wt?Math.round(wt/Math.pow(ht/100,2)*10)/10:null;
  return `<section class="sec"><header><h2>Study enrolment</h2><div class="r"><span class="hint">Study ID is generated; do not store names or IC</span></div></header>
  <div class="grid">${fld('Enrolment date','enrol',{t:'date'})}${fld('Initials','initials',{ph:'e.g. A.B.I.'})}${fld('Clinic RN (optional)','rn')}
  ${fld('Arm','arm',{seg:['Intervention','Control'],hint:'Allocated by appointment session as per protocol.'})}${fld('Intends to fast this Ramadan?','intent',{seg:['Yes','Unsure','No']})}${fld('Seen by','by',{ph:'Doctor'})}${isCtl(r)?'':fld('Consultation time (minutes)','consultMin',{t:'number',step:'1',hint:consultMin(r)!=null&&num(r.consultMin)==null?`Timed automatically: ${consultMin(r)} min`:'Optional; otherwise timed from opening the record to “Card and diary given”'})}</div></section>
  <section class="sec"><header><h2>Baseline clinical data</h2><div class="r"><span class="hint">These fill DAR items automatically</span></div></header>
  <div class="grid">${fld('Age (years)','age',{t:'number',step:'1'})}${fld('Sex','sex',{seg:['Male','Female']})}${fld('Diabetes type','dmType',{seg:['Type 2','Type 1','LADA','Other']})}
  ${fld('Year of diagnosis','dxYear',{t:'number',step:'1',hint:durYears(r)!=null?`${durYears(r)} years by Ramadan`:''})}${fld('Latest HbA1c (%)','a1c',{t:'number',step:'0.1'})}${fld('HbA1c date','a1cDate',{t:'date',hint:r.a1cDate&&(new Date()-parseD(r.a1cDate))/864e5>120?'<span style="color:var(--warn)">Older than 4 months – consider repeating</span>':''})}
  ${fld('Latest eGFR (mL/min/1.73m²)','egfr',{t:'number',step:'1'})}${fld('Weight (kg)','wt',{t:'number',step:'0.1'})}${fld('Height (cm)','ht',{t:'number',step:'0.5',hint:bmi?`BMI ${bmi} kg/m²`:''})}</div></section>
  ${r.sex==='Female'&&num(r.age)!=null&&num(r.age)<=50?`<div class="callout warn" style="margin-bottom:14px"><span>!</span><span>Woman of reproductive age: ask about pregnancy. Pregnancy scores 6.5 (high risk) and is excluded from the study per protocol.</span></div>`:''}`}

function quickHead(r,d,C,st){
  const el=$('#detail');
  return `<div class="chead"><div class="grow"><h1>Fasting assessment</h1>
    <div class="sub"><span class="pill ok">Fictional · nothing saved</span>${r.age?`<span>${esc(r.age)} y ${esc(r.sex||'')}</span>`:''}${d.complete?`<span class="pill ${C.c}">${C.l} · ${fmtN(d.s)}</span>`:''}</div></div>
    <div class="acts"><button class="btn sm" data-act="emr">Copy EMR note</button><button class="btn sm" data-act="qclear">Clear</button></div></div>
    <div class="steps" role="tablist">${st.map(([k,l],i)=>`<button class="step ${stepDone(r,k)?'done':''}" role="tab" data-step="${k}" aria-selected="${step===k}"><span class="n">${stepDone(r,k)?'✓':i+1}</span>${l}</button>`).join('')}</div>
    <div id="stepBody">${({enrol:enrolHTML,risk:riskHTML,meds:medsHTML,edu:eduHTML,card:cardHTML})[step](r)}</div>
    <div class="acts" style="justify-content:space-between;margin-top:8px">${(()=>{const i=st.findIndex(s=>s[0]===step);return `<span>${i>0?`<button class="btn" data-step="${st[i-1][0]}">‹ ${st[i-1][1]}</button>`:''}</span><span>${i<st.length-1?`<button class="btn pri" data-step="${st[i+1][0]}">${st[i+1][1]} ›</button>`:''}</span>`})()}</div>`}
function quickEnrolHTML(r){
  const ht=num(r.ht),wt=num(r.wt),bmi=ht&&wt?Math.round(wt/Math.pow(ht/100,2)*10)/10:null;
  return `<div class="callout info" style="margin-bottom:14px"><span>ⓘ</span><span>Use invented details only. Nothing here is saved.</span></div>
  <section class="sec"><header><h2>Patient details</h2><div class="r"><span class="hint">These fill risk items automatically</span></div></header>
  <div class="grid">${fld('Age (years)','age',{t:'number',step:'1'})}${fld('Sex','sex',{seg:['Male','Female']})}${fld('Diabetes type','dmType',{seg:['Type 2','Type 1','LADA','Other']})}
  ${fld('Year of diagnosis','dxYear',{t:'number',step:'1',hint:durYears(r)!=null?`${durYears(r)} years by Ramadan`:''})}${fld('Latest HbA1c (%)','a1c',{t:'number',step:'0.1'})}${fld('Latest eGFR (mL/min/1.73m²)','egfr',{t:'number',step:'1'})}
  ${fld('Weight (kg)','wt',{t:'number',step:'0.1'})}${fld('Height (cm)','ht',{t:'number',step:'0.5',hint:bmi?`BMI ${bmi} kg/m²`:''})}${fld('Intends to fast?','intent',{seg:['Yes','Unsure','No']})}</div></section>`}

/* ---------- treatment picker (DAR item 4), grouped ---------- */
const TX_MODE=[['diet','Diet only'],['ogld','Tablets (OGLD) only'],['ins','Insulin only'],['both','Tablets + insulin']];
const TX_OGLD=[['met','Metformin'],['glic','Gliclazide MR / glimepiride'],['glib','Glibenclamide / glipizide'],['sglt2','SGLT2 inhibitor (dapagliflozin, empagliflozin)'],['dpp4','DPP-4 inhibitor (vildagliptin)'],['oth','Other tablet (e.g. acarbose)']];
const TX_INS=[['basal','Basal only'],['bplus','Basal plus'],['bb','Basal-bolus'],['pmx1','Premixed once daily'],['pmx2','Premixed 2–3 times daily'],['pump','Insulin pump (open loop)'],['aid','Automated insulin delivery']];
function txpFromMeds(r){
  const og=[];if(onCls(r,'met'))og.push('met');if(onCls(r,'su'))og.push('glic');if(onCls(r,'sglt2'))og.push('sglt2');if(onCls(r,'dpp4'))og.push('dpp4');
  const st=insState(r);let ins=null;
  if(onInsulin(r)){if(st.reg==='premix'){const k=INS_PREMIX.find(x=>onDrug(r,x));ins=k&&drugSlots(r,k).length>=2?'pmx2':'pmx1'}else ins=st.reg==='none'?null:st.reg}
  const basalType=onDrug(r,'toujeo')?'ultra':'std';
  if(!og.length&&!ins)return r.dietOnly?{mode:'diet',ogld:[],ins:null,basalType}:null;
  return {mode:og.length&&ins?'both':ins?'ins':'ogld',ogld:og,ins,basalType};
}
function txpOf(r){return r.dar.txp||txpFromMeds(r)||{mode:null,ogld:[],ins:null,basalType:'std'}}
function txFromP(p){const sel=[];if(!p||!p.mode||p.mode==='diet')return sel;
  if(p.mode==='ins'||p.mode==='both'){const b=p.basalType==='ultra'?5:4;
    ({basal:()=>sel.push(b),bplus:()=>sel.push(b,6),bb:()=>sel.push(b,6),pmx1:()=>sel.push(1),pmx2:()=>sel.push(0),pump:()=>sel.push(2),aid:()=>sel.push(3)})[p.ins]?.()}
  if(p.mode==='ogld'||p.mode==='both'){const o=p.ogld||[];if(o.includes('glib'))sel.push(7);if(o.includes('glic'))sel.push(8);if(o.filter(x=>!['glic','glib'].includes(x)).length>=2)sel.push(9)}
  return [...new Set(sel)].sort((a,b)=>a-b)}
function txDesc(r){const p=txpOf(r);if(!p.mode)return null;const parts=[TX_MODE.find(x=>x[0]===p.mode)[1]];
  if((p.mode==='ogld'||p.mode==='both')&&p.ogld.length)parts.push(p.ogld.map(k=>TX_OGLD.find(x=>x[0]===k)[1].split(' (')[0]).join(', '));
  if((p.mode==='ins'||p.mode==='both')&&p.ins)parts.push(TX_INS.find(x=>x[0]===p.ins)[1]+(['basal','bplus','bb'].includes(p.ins)?` (${p.basalType==='ultra'?'Toujeo':'standard basal'})`:''));
  return parts.join(' · ')}
function txPickerHTML(r,mode){
  const p=txpOf(r),fromMeds=!r.dar.txp&&txpFromMeds(r),it=DARK.tx,sel=darVal(r,'tx')||[];
  const chip=(f,v,l,on)=>`<button type="button" class="opt big" data-txp="${f}|${v}" aria-pressed="${on}"><span>${esc(l)}</span></button>`;
  const showO=p.mode==='ogld'||p.mode==='both',showI=p.mode==='ins'||p.mode==='both',hasBasal=['basal','bplus','bb'].includes(p.ins);
  const pts=sel.reduce((a,i)=>a+it.o[i][1],0);
  return `${fromMeds?'<div class="hint" style="margin-bottom:8px">Pre-selected from the medicines entered. Change anything that is wrong.</div>':''}
   <div class="lbl" style="margin-bottom:6px">How is diabetes treated?</div><div class="grid2">${TX_MODE.map(([v,l])=>chip('mode',v,l,p.mode===v)).join('')}</div>
   ${showO?`<div class="lbl" style="margin:14px 0 6px">Which tablets? <span class="hint">(tick all)</span></div><div class="grid2">${TX_OGLD.map(([v,l])=>chip('ogld',v,l,(p.ogld||[]).includes(v))).join('')}</div>`:''}
   ${showI?`<div class="lbl" style="margin:14px 0 6px">Insulin regimen</div><div class="grid2">${TX_INS.map(([v,l])=>chip('ins',v,l,p.ins===v)).join('')}</div>`:''}
   ${showI&&hasBasal?`<div class="lbl" style="margin:14px 0 6px">Basal insulin type</div><div class="grid2">${chip('basalType','std','Standard: Insugen N, Levemir, Lantus',p.basalType!=='ultra')}${chip('basalType','ultra','Ultra long-acting: Toujeo',p.basalType==='ultra')}</div>`:''}
   <div class="txsum">${p.mode?`<b class="mono">${fmtN(pts)} point${pts===1?'':'s'}</b> <span class="hint">${sel.length?sel.map(i=>`${it.o[i][0].split(' (')[0]} ${it.o[i][1]}`).join(' + '):'diet only, or one tablet that is not a sulphonylurea = 0'}</span>`:'<span class="hint">Choose how diabetes is treated.</span>'}
   ${r.dar.txp&&txpFromMeds(r)?` · <button class="inline-link" data-txreset="1">use medicines from the Medicines step</button>`:''}</div>
`}
function setTxp(f,v){const p=clone(txpOf(cur));
  if(f==='mode'){p.mode=v;if(v==='diet'){p.ogld=[];p.ins=null}if(v==='ogld')p.ins=null;if(v==='ins')p.ogld=[]}
  else if(f==='ogld'){const a=p.ogld||(p.ogld=[]);const i=a.indexOf(v);i>=0?a.splice(i,1):a.push(v);if(v==='glic'||v==='glib'){const o=v==='glic'?'glib':'glic';const j=a.indexOf(o);if(i<0&&j>=0)a.splice(j,1)}}
  else p[f]=v;
  cur.dar.txp=p;cur.dar.ovr=cur.dar.ovr||{};cur.dar.ovr.tx=txFromP(p);pruneToLock(cur);markDirty();keep()}
let riskQ=0,riskEdit=null,riskFor=null;
function darItems(r){return DAR.filter(it=>!(it.k==='preg'&&r.sex==='Male'))}
function ansText(r,it){const v=darVal(r,it.k);if(v==null)return null;
  if(it.k==='tx')return txDesc(r)||(v.length?v.map(i=>it.o[i][0]).join('; '):null);
  if(it.multi)return v.length?v.map(i=>it.o[i][0]).join('; '):'None (diet only, or one non-insulin, non-SU medicine)';
  if(it.count){const a=r.dar.micro||[];return a.length?a.join(', '):'None'}return it.o[v]?it.o[v][0]:null}
function optButtons(r,it,mode){ // mode: 'wiz' auto-advances, 'edit' closes the editor
  if(it.k==='tx')return txPickerHTML(r,mode);
  const v=darVal(r,it.k),extra=mode==='wiz'?' data-adv="1"':mode==='edit'?' data-cedit="1"':'';
  if(it.multi){const sel=v||[];return `<div class="bigopts">${it.o.map((o,j)=>`<button type="button" class="opt big" data-darm="${it.k}|${j}" aria-pressed="${sel.includes(j)}"><span>${esc(o[0])}</span><span class="pts">${o[1]}</span></button>`).join('')}
    <button type="button" class="opt big" data-txnone="1" aria-pressed="${!sel.length}"><span>None of these (diet only, or one non-insulin, non-SU medicine)</span><span class="pts">0</span></button></div>`}
  if(it.count){const sel=r.dar.micro||[];return `<div class="bigopts">${it.count.map(x=>`<button type="button" class="opt big" data-micro="${esc(x)}" aria-pressed="${sel.includes(x)}"><span>${esc(x)}</span><span class="pts">+1</span></button>`).join('')}
    <button type="button" class="opt big" data-micronone="1" aria-pressed="${!sel.length}"${extra}><span>None of these</span><span class="pts">0</span></button></div>`}
  return `<div class="bigopts">${it.o.map((o,j)=>`<button type="button" class="opt big" data-dar="${it.k}|${j}" aria-pressed="${v===j}"${extra}><span><span class="key">${j+1}</span>${esc(o[0])}</span><span class="pts">${o[1]}</span></button>`).join('')}</div>`}
function riskHTML(r){
  if(riskFor!==r.id){riskFor=r.id;riskQ=0;riskEdit=null}
  const items=darItems(r);
  const ctlNote=isCtl(r)?'<div class="callout warn" style="margin-bottom:14px"><span>!</span><span><b>Control arm:</b> research team completes this after the consult. Do not share the score with the treating doctor.</span></div>':'';
  return ctlNote+(r.dar.done?riskSummaryHTML(r,items):riskWizardHTML(r,items));
}
function riskWizardHTML(r,items){
  const i=Math.max(0,Math.min(riskQ,items.length-1)),it=items[i],d=darScore(r),au=it.auto?autoDar(r,it.k):null,ovr=it.auto&&r.dar.ovr&&r.dar.ovr[it.k]!=null;
  const needNext=it.multi||it.count,answered=darVal(r,it.k)!=null;
  return `<div class="wiz" id="wiz">
   <div class="wiz-top"><span class="hint">Question <b>${i+1}</b> of ${items.length}</span><span class="hint">${items.length-i-1?`${items.length-i-1} to go`:"Last question"}</span></div>
   <div class="prog"><i style="width:${i/items.length*100}%"></i></div>
   <section class="sec wizcard"><div class="pad">
     <div class="wq">${esc(it.l)}</div>
     ${it.auto&&it.k!=='tx'?`<div class="autonote"><span class="auto ${ovr?'ovr':''}">${ovr?'Changed by you':'Auto-filled'}</span> ${esc(au.why)}${au.v!=null&&!ovr?' · confirm or choose another':''}</div>`:''}
     ${it.hint?`<div class="hint" style="margin:6px 0 2px">${esc(it.hint)}</div>`:''}
     ${it.count?'<div class="hint" style="margin:6px 0 2px">Tick each that is present, then Next. 1 point each.</div>':''}
     <div style="margin-top:12px">${optButtons(r,it,'wiz')}</div>
   </div></section>
   <div class="acts" style="justify-content:space-between">
     <span>${i>0?'<button class="btn" data-rq="back">‹ Back</button>':''}</span>
     <span class="acts">${d.complete&&i<items.length-1?'<button class="btn" data-rq="finish">Skip to result</button>':''}
       ${needNext||(it.auto&&answered)?`<button class="btn pri" data-rq="next">${i===items.length-1?'Calculate risk ›':it.auto&&!needNext?'Confirm ›':'Next ›'}</button>`:''}</span></div>
   <p class="note" style="margin-top:14px">Tip: press 1–8 to choose an answer, Enter to confirm. Points from the IDF-DAR 2026 calculator, Fig 1.</p></div>`}
function riskSummaryHTML(r,items){
  const d=darScore(r),C=CAT[d.cat],pct=Math.max(0,Math.min(100,d.s/10*100));
  const drivers=items.map(it=>({it,p:darPts(r,it.k)})).filter(x=>x.p&&x.p>0).sort((a,b)=>b.p-a.p);
  const head=`<div class="total ${d.complete?d.cat:''}">
    <div><div class="hint">DAR 2026 score</div><div class="big">${fmtN(d.s)}</div></div>
    <div>${d.complete?`<span class="pill ${C.c}" style="font-size:14px;padding:3px 10px">${C.l} · ${C.bm}</span>`:`<span class="pill mut">${d.missing.length} answer${d.missing.length>1?'s':''} missing</span>`}${d.flag65?' <span class="pill danger">6.5-point item present</span>':''}</div>
    <div class="scale"><div class="track"><span class="knob" style="left:${pct}%"></span></div><div class="ticks"><span>0</span><span>3</span><span>6</span><span>10+</span></div></div></div>`;
  const rec=d.complete?`<section class="sec"><header><h2>Summary and recommendation</h2>${drivers.length?`<div class="r drivers">${drivers.slice(0,5).map(x=>`<span class="pill mut">${esc(x.it.l.split('(')[0].trim())} +${fmtN(x.p)}</span>`).join('')}</div>`:''}</header>
    <div class="bi">${(()=>{const en=['English',C.l,C.rec],ms=['Bahasa Malaysia',C.bm,C.recBm],a=LG==='en'?[en,ms]:LG==='ms'?[ms,en]:[[LANGS[LG][0],trOne(C.l),trOne(C.rec)],en];return a.map(x=>`<div data-noi><h3>${x[0]}</h3><b>${x[1]} (${fmtN(d.s)})</b><p style="margin:4px 0 0">${x[2]}</p></div>`).join('')})()}</div>
    ${!isCtl(r)?`<div class="pad" style="border-top:1px solid var(--line)"><div class="fld"><span class="lbl">Decision after discussion</span><div class="seg">${['Fast with plan','Advised not to fast – accepted','Advised not to fast – will fast anyway (plan given)','Will not fast'].map(x=>`<button type="button" class="opt" data-setk="decision|${esc(x)}" aria-pressed="${r.decision===x}">${esc(x)}</button>`).join('')}</div></div></div>`:''}</section>`
    :`<div class="callout warn" style="margin-bottom:14px"><span>!</span><span>Answer the missing items below to get the risk category.</span></div>`;
  const rows=items.map((it,n)=>{const a=ansText(r,it),p=darPts(r,it.k),ed=riskEdit===it.k,ovr=it.auto&&r.dar.ovr&&r.dar.ovr[it.k]!=null;
    return `<div class="ans ${a==null?'miss':''} ${ed?'open':''}"><span class="no">${n+1}</span>
      <div><div class="aq">${esc(it.l)} ${it.auto?`<span class="auto ${ovr?'ovr':''}">${ovr?'Changed':'Auto'}</span>`:''}</div><div class="aa">${a==null?'<span style="color:var(--danger)">Not answered</span>':esc(a)}</div></div>
      <span class="sc ${!p?'z':''}">${p==null?'–':(p>0?'+':'')+fmtN(p)}</span>
      <button class="btn sm" data-redit="${it.k}">${ed?'Done':a==null?'Answer':'Edit'}</button>
      ${ed?`<div class="aedit">${it.auto?`<div class="hint" style="margin-bottom:6px">Auto: ${esc(autoDar(r,it.k).why)}${ovr?` · <button class="inline-link" data-reset="${it.k}">use auto value</button>`:''}</div>`:''}${it.hint?`<div class="hint" style="margin-bottom:6px">${esc(it.hint)}</div>`:''}${optButtons(r,it,'edit')}</div>`:''}</div>`}).join('');
  return `${head}${rec}
   <section class="sec"><header><h2>Answers</h2><div class="r"><span class="hint">Tap Edit to change an answer; the score updates at once</span><button class="btn sm" data-rq="restart">Go through questions again</button></div></header><div class="answers">${rows}</div></section>
   <p class="note">Bands: ≤3 low · >3–6 moderate · >6 high. Where the paper text and figure differ (mild frailty 2.5 vs 4), the figure is used; scores between bands (e.g. 3.25) are read as moderate.</p>`}
function rqGo(dir){const items=darItems(cur);
  if(dir==='next'){if(riskQ>=items.length-1){finishRisk();return}riskQ++}
  else if(dir==='back')riskQ=Math.max(0,riskQ-1);
  renderDetail();{const w=$('#wiz');if(w){const b=w.getBoundingClientRect();if(b.top<0||b.top>innerHeight*0.6)w.scrollIntoView({block:'start',behavior:'instant'})}}}
function finishRisk(){cur.dar.done=true;riskQ=0;riskEdit=null;markDirty();flushSave();renderDetail();window.scrollTo({top:0})}
/* ---------- insulin regimen picker ---------- */
const INS_REG=[['none','No insulin'],['basal','Basal only'],['bplus','Basal plus'],['bb','Basal-bolus'],['premix','Premixed']];
const INS_BASAL=['insN','levemir','lantus','toujeo'],INS_BOLUS=['insR','novorapid'],INS_PREMIX=['mixtard','novomix'];
const INS_ALL=[...INS_BASAL,...INS_BOLUS,...INS_PREMIX];
const CLS_DRUGS={met:['metIR','metXR'],glic:['glic'],sglt2:['dapa','empa'],dpp4:['vilda']};
const TXINS2REG={basal:'basal',bplus:'bplus',bb:'bb',pmx1:'premix',pmx2:'premix'};
function txLock(r){const p=r.dar&&r.dar.txp;if(!p||!p.mode)return null;
  const showO=p.mode==='ogld'||p.mode==='both',showI=p.mode==='ins'||p.mode==='both';
  return {p,showO,showI,og:new Set((p.ogld||[]).flatMap(c=>CLS_DRUGS[c]||[])),reg:showI?(TXINS2REG[p.ins]||'none'):'none',
    basals:p.basalType==='ultra'?['toujeo']:['insN','levemir','lantus'],noForm:(p.ogld||[]).filter(c=>!CLS_DRUGS[c]),pumpy:['pump','aid'].includes(p.ins)}}
function pruneToLock(r){const L=txLock(r);if(!L)return;
  DRUGS.filter(d=>d.g==='OGLD').forEach(d=>{if(!L.showO||!L.og.has(d.k)){delete r.meds[d.k];delete r.planEdit[d.k]}});
  const st=insState(r);const allow=L.showI?({none:[],basal:[st.basal],bplus:[st.basal,st.bolus],bb:[st.basal,st.bolus],premix:[st.premix]}[st.reg]||[]):[];
  INS_ALL.forEach(k=>{if(!allow.includes(k)){delete r.meds[k];delete r.planEdit[k]}});
  r.ins=st;r.dietOnly=L.p.mode==='diet'}
function insState(r){
  const pick=(arr)=>arr.find(k=>onDrug(r,k)||(r.meds[k]&&Object.keys(r.meds[k]).length));
  const b=pick(INS_BASAL),bo=pick(INS_BOLUS),pm=pick(INS_PREMIX),i=r.ins||{};
  let reg=i.reg;
  if(!reg){if(pm)reg='premix';else if(b&&bo)reg=drugSlots(r,bo).length>=2?'bb':'bplus';else if(b)reg='basal';else if(bo)reg='bb';else reg='none'}
  const out={reg,basal:i.basal||b||'insN',bolus:i.bolus||bo||'insR',premix:i.premix||pm||'mixtard'};
  const L=txLock(r);if(L){out.reg=L.reg;if(!L.basals.includes(out.basal))out.basal=L.basals[0]}
  return out;
}
function setIns(f,v){
  const st=insState(cur);
  if(f==='reg')st.reg=v;
  else if(st[f]!==v){const old=st[f];if(cur.meds[old]){cur.meds[v]=cur.meds[old];delete cur.meds[old]}if(cur.planEdit)delete cur.planEdit[old];st[f]=v}
  const allow={none:[],basal:[st.basal],bplus:[st.basal,st.bolus],bb:[st.basal,st.bolus],premix:[st.premix]}[st.reg];
  INS_ALL.forEach(k=>{if(!allow.includes(k)){delete cur.meds[k];if(cur.planEdit)delete cur.planEdit[k]}});
  cur.ins=st;markDirty();flushSave();keep();
}
function titrationHTML(){return `<section class="sec"><header><h2>Insulin titration every 3 days (on patient card)</h2></header><div class="tbl"><table class="t"><thead><tr><th>Fasting / pre-iftar / pre-sahur glucose</th><th>Change</th></tr></thead><tbody>
  <tr><td>Below 3.9 mmol/L or symptoms</td><td><b>−4 units</b></td></tr><tr><td>Below 5.0</td><td><b>−2 units</b></td></tr><tr><td>5.0–7.0</td><td>No change</td></tr><tr><td>Above 7.0</td><td><b>+2 units</b></td></tr><tr><td>Above 16.7</td><td><b>+4 units</b></td></tr></tbody></table></div>
  <div class="pad note" style="border-top:1px solid var(--line)">Basal: use the pre-iftar reading to adjust the sahur dose and the pre-sahur/fasting reading to adjust the iftar dose. Premixed: adjust the iftar dose. IDF Figs 4–5.</div></section>`}

const NUTRI={en:['Do not skip sahur; take it as late as possible.','Break the fast with 1–2 dates and plain water, then pray before the main meal.','Use the Malaysian Healthy Plate: ¼ rice or other carbohydrate, ¼ protein (fish, chicken, eggs, legumes), ½ vegetables.','Choose wholegrain or low-GI carbohydrate (brown rice, oats, wholemeal bread) and plenty of vegetables.','Avoid sweet drinks (sirap, bandung, sweetened tea or coffee, cordial) and limit kuih, fried food and desserts from the Ramadan bazaar.','Drink 8 glasses of water between iftar and sahur; limit caffeine.'],
 bm:['Jangan tinggal sahur; bersahur selewat mungkin.','Berbuka dengan 1–2 biji kurma dan air kosong, kemudian solat sebelum hidangan utama.','Ikut Pinggan Sihat Malaysia: ¼ nasi atau karbohidrat, ¼ protein (ikan, ayam, telur, kekacang), ½ sayur-sayuran.','Pilih karbohidrat bijirin penuh atau IG rendah (nasi perang, oat, roti mil penuh) dan banyak sayur.','Elakkan minuman manis (sirap, bandung, teh atau kopi manis, kordial) dan hadkan kuih, makanan bergoreng dan pencuci mulut dari bazar Ramadan.','Minum 8 gelas air antara berbuka dan sahur; hadkan kafein.']};
const ACT={en:['Keep your usual light to moderate activity.','Tarawih prayer counts as exercise.','Avoid strenuous exercise in the last hours before iftar.','Best time to exercise: 1–2 hours after iftar.','Check your glucose if you feel unwell during activity.'],
 bm:['Teruskan aktiviti ringan hingga sederhana seperti biasa.','Solat tarawih dikira sebagai senaman.','Elakkan senaman berat beberapa jam sebelum berbuka.','Masa terbaik bersenam: 1–2 jam selepas berbuka.','Periksa gula darah jika rasa tidak sihat semasa beraktiviti.']};
const BF={en:['Blood glucose <b>below 3.9 mmol/L</b> – break the fast now.','Glucose 3.9–5.0 mmol/L – recheck within 1 hour.','Blood glucose <b>above 16.6 mmol/L</b> – break the fast.','Symptoms of low sugar (shaking, sweating, palpitations, confusion) or feeling unwell – break the fast.','Breaking the fast for illness is allowed in Islam; make up the day later or pay fidyah as advised.'],
 bm:['Gula darah <b>bawah 3.9 mmol/L</b> – berbuka sekarang.','Gula 3.9–5.0 mmol/L – periksa semula dalam 1 jam.','Gula darah <b>melebihi 16.6 mmol/L</b> – berbuka.','Tanda gula rendah (menggeletar, berpeluh, berdebar, keliru) atau rasa tidak sihat – berbuka.','Berbuka kerana sakit dibenarkan dalam Islam; ganti puasa kemudian atau bayar fidyah seperti dinasihatkan.']};
const HYPO={en:['Signs: shaking, sweating, hunger, palpitations, dizziness, confusion.','Rule of 15: take 15 g fast sugar – 3 teaspoons of sugar in water, or ½ glass (150 mL) juice or regular soft drink.','Recheck after 15 minutes; repeat if still below 4.0 mmol/L.','Then eat a meal or snack. Do not continue fasting that day.','Unconscious or cannot swallow: call 999. Family should not give food by mouth.'],
 bm:['Tanda: menggeletar, berpeluh, lapar, berdebar, pening, keliru.','Peraturan 15: ambil 15 g gula ringkas – 3 sudu teh gula dalam air, atau ½ gelas (150 mL) jus atau minuman bergas biasa.','Periksa semula selepas 15 minit; ulang jika masih bawah 4.0 mmol/L.','Kemudian makan hidangan atau snek. Jangan teruskan puasa hari itu.','Tidak sedar atau tidak boleh telan: hubungi 999. Keluarga jangan beri makanan melalui mulut.']};
const SICK={en:['Vomiting, diarrhoea, fever or unable to drink: break the fast and drink fluids.','Stop dapagliflozin or empagliflozin while dehydrated or unwell; seek care.','Keep taking insulin; check glucose more often.','Come for the post-Ramadan visit and bring your glucose diary.'],
 bm:['Muntah, cirit-birit, demam atau tidak boleh minum: berbuka dan minum air.','Hentikan dapagliflozin atau empagliflozin semasa kekurangan air atau tidak sihat; dapatkan rawatan.','Teruskan insulin; periksa gula lebih kerap.','Datang untuk lawatan selepas Ramadan dan bawa diari gula anda.']};

