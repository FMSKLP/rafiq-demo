/* ================= detailed study statistics ================= */
const ST={
  vals:(arr,f)=>arr.map(f).filter(x=>x!=null&&isFinite(x)),
  mean:v=>v.length?v.reduce((a,b)=>a+b,0)/v.length:null,
  sd:v=>{if(v.length<2)return null;const m=ST.mean(v);return Math.sqrt(v.reduce((a,b)=>a+(b-m)*(b-m),0)/(v.length-1))},
  q:(v,p)=>{if(!v.length)return null;const s=[...v].sort((a,b)=>a-b),i=(s.length-1)*p,lo=Math.floor(i),hi=Math.ceil(i);return s[lo]+(s[hi]-s[lo])*(i-lo)},
  r1:x=>x==null?'—':(Math.round(x*10)/10).toFixed(1),
  msd(arr,f){const v=ST.vals(arr,f);if(!v.length)return '—';const s=ST.sd(v);return `${ST.r1(ST.mean(v))}${s!=null?' ± '+ST.r1(s):''} <span class="stn">n=${v.length}</span>`},
  miqr(arr,f){const v=ST.vals(arr,f);if(!v.length)return '—';return `${ST.r1(ST.q(v,.5))} (${ST.r1(ST.q(v,.25))}–${ST.r1(ST.q(v,.75))})`},
  np(arr,f,den){const d=den?arr.filter(den):arr;if(!d.length)return '<span class="stn">—</span>';const n=d.filter(f).length;return `${n} <span class="stn">(${Math.round(n/d.length*1000)/10}%)</span>`},
  lnf:(()=>{const c=[0];return n=>{for(let i=c.length;i<=n;i++)c[i]=c[i-1]+Math.log(i);return c[n]}})(),
  fisher(a,b,c,d){const n=a+b+c+d,r1=a+b,c1=a+c,lp=x=>ST.lnf(r1)+ST.lnf(n-r1)+ST.lnf(c1)+ST.lnf(n-c1)-ST.lnf(n)-ST.lnf(x)-ST.lnf(r1-x)-ST.lnf(c1-x)-ST.lnf(n-r1-c1+x);
    const lo=Math.max(0,r1+c1-n),hi=Math.min(r1,c1),p0=lp(a);let p=0;for(let x=lo;x<=hi;x++){const l=lp(x);if(l<=p0+1e-7)p+=Math.exp(l)}return Math.min(1,p)},
  pfmt:p=>p==null?'—':p<0.001?'<0.001':p.toFixed(3)};
const BMI=r=>{const h=num(r.ht),w=num(r.wt);return h&&w?w/Math.pow(h/100,2):null};
const NDRUG=r=>DRUGS.filter(d=>onDrug(r,d.k)).length;
const NCLASS=r=>{const c=new Set(DRUGS.filter(d=>onDrug(r,d.k)).map(d=>d.g==='Insulin'?'ins':d.cls));return c.size};
const DUR=r=>durYears(r);
function statsHTML(){
  const all=[...RECS.values()],I=all.filter(r=>!isCtl(r)),C=all.filter(isCtl),G=[I,C,all];
  if(!all.length)return '';
  const row=(label,fn,o={})=>`<tr class="${o.sub?'sub':''}"><td>${label}</td>${G.map(g=>`<td class="mono">${fn(g)}</td>`).join('')}</tr>`;
  const grp=l=>`<tr class="grp"><td colspan="4">${l}</td></tr>`;
  const head=`<thead><tr><th>Characteristic</th><th>Intervention<br><span class="stn">n=${I.length}</span></th><th>Control<br><span class="stn">n=${C.length}</span></th><th>Total<br><span class="stn">n=${all.length}</span></th></tr></thead>`;
  const dar=k=>r=>darPts(r,k);
  /* Table 1: baseline */
  const t1=`<table class="t st" id="stT1">${head}<tbody>
    ${grp('Demographics')}
    ${row('Age, years, mean ± SD',g=>ST.msd(g,r=>num(r.age)))}
    ${row('Age, median (IQR)',g=>ST.miqr(g,r=>num(r.age)),{sub:1})}
    ${row('Age ≥ 65 years',g=>ST.np(g,r=>num(r.age)>=65,r=>num(r.age)!=null),{sub:1})}
    ${row('Male',g=>ST.np(g,r=>r.sex==='Male',r=>!!r.sex))}
    ${row('Intends to fast',g=>ST.np(g,r=>r.intent==='Yes',r=>!!r.intent))}
    ${grp('Diabetes')}
    ${row('Type 2 diabetes',g=>ST.np(g,r=>r.dmType==='Type 2'))}
    ${row('Type 1 / LADA / other',g=>ST.np(g,r=>r.dmType!=='Type 2'),{sub:1})}
    ${row('Duration, years, mean ± SD',g=>ST.msd(g,DUR))}
    ${row('Duration ≥ 10 years',g=>ST.np(g,r=>DUR(r)>=10,r=>DUR(r)!=null),{sub:1})}
    ${row('HbA1c, %, mean ± SD',g=>ST.msd(g,r=>num(r.a1c)))}
    ${row('HbA1c < 7.5%',g=>ST.np(g,r=>num(r.a1c)<7.5,r=>num(r.a1c)!=null),{sub:1})}
    ${row('HbA1c 7.5–9%',g=>ST.np(g,r=>num(r.a1c)>=7.5&&num(r.a1c)<=9,r=>num(r.a1c)!=null),{sub:1})}
    ${row('HbA1c > 9%',g=>ST.np(g,r=>num(r.a1c)>9,r=>num(r.a1c)!=null),{sub:1})}
    ${row('eGFR, mL/min/1.73m², mean ± SD',g=>ST.msd(g,r=>num(r.egfr)))}
    ${row('eGFR < 60',g=>ST.np(g,r=>num(r.egfr)<60,r=>num(r.egfr)!=null),{sub:1})}
    ${row('eGFR < 30',g=>ST.np(g,r=>num(r.egfr)<30,r=>num(r.egfr)!=null),{sub:1})}
    ${row('BMI, kg/m², mean ± SD',g=>ST.msd(g,BMI))}
    ${row('BMI ≥ 23 (overweight, Asian cut-off)',g=>ST.np(g,r=>BMI(r)>=23,r=>BMI(r)!=null),{sub:1})}
    ${row('BMI ≥ 27.5 (obese, Asian cut-off)',g=>ST.np(g,r=>BMI(r)>=27.5,r=>BMI(r)!=null),{sub:1})}
    ${grp('IDF-DAR 2026 risk (completed scores)')}
    ${row('DAR score, mean ± SD',g=>ST.msd(g,r=>darScore(r).complete?darScore(r).s:null))}
    ${row('DAR score, median (IQR)',g=>ST.miqr(g,r=>darScore(r).complete?darScore(r).s:null),{sub:1})}
    ${row('Low risk (≤ 3)',g=>ST.np(g,r=>darScore(r).cat==='low',r=>darScore(r).complete),{sub:1})}
    ${row('Moderate risk (> 3 to 6)',g=>ST.np(g,r=>darScore(r).cat==='mod',r=>darScore(r).complete),{sub:1})}
    ${row('High risk (> 6)',g=>ST.np(g,r=>darScore(r).cat==='high',r=>darScore(r).complete),{sub:1})}
    ${row('Score incomplete',g=>ST.np(g,r=>!darScore(r).complete))}
    ${grp('Risk factors scored')}
    ${row('Any hypoglycaemia in last 4 weeks',g=>ST.np(g,r=>dar('hypo')(r)>0,r=>dar('hypo')(r)!=null))}
    ${row('Severe hypo or impaired awareness',g=>ST.np(g,r=>dar('hypo')(r)>=5,r=>dar('hypo')(r)!=null),{sub:1})}
    ${row('Glucose monitoring suboptimal or not done',g=>ST.np(g,r=>dar('smbg')(r)>0,r=>dar('smbg')(r)!=null))}
    ${row('DKA / HHS in last 6 months',g=>ST.np(g,r=>dar('dka')(r)>0,r=>dar('dka')(r)!=null))}
    ${row('Macrovascular disease',g=>ST.np(g,r=>dar('macro')(r)>0,r=>dar('macro')(r)!=null))}
    ${row('≥ 1 microvascular complication',g=>ST.np(g,r=>(r.dar.micro||[]).length>0))}
    ${row('Age > 70 without support, frailty or cognitive impairment',g=>ST.np(g,r=>dar('cog')(r)>0,r=>dar('cog')(r)!=null))}
    ${row('Moderate or high physical labour',g=>ST.np(g,r=>dar('labour')(r)>0,r=>dar('labour')(r)!=null))}
    ${row('No previous fasting-focused education',g=>ST.np(g,r=>dar('edu')(r)>0,r=>dar('edu')(r)!=null))}
  </tbody></table>`;
  /* Table 2: medications */
  const on=k=>r=>onDrug(r,k),cls=c=>r=>onCls(r,c),reg=k=>r=>onInsulin(r)&&insState(r).reg===k;
  const dietOnly=r=>!DRUGS.some(d=>onDrug(r,d.k));
  const t2=`<table class="t st" id="stT2">${head}<tbody>
    ${grp('Treatment type')}
    ${row('Diet only / no medicine entered',g=>ST.np(g,dietOnly))}
    ${row('Oral agents only',g=>ST.np(g,r=>!dietOnly(r)&&!onInsulin(r)))}
    ${row('Insulin only',g=>ST.np(g,r=>onInsulin(r)&&!DRUGS.some(d=>d.g==='OGLD'&&onDrug(r,d.k))))}
    ${row('Insulin + oral agents',g=>ST.np(g,r=>onInsulin(r)&&DRUGS.some(d=>d.g==='OGLD'&&onDrug(r,d.k))))}
    ${row('Insulin and/or sulphonylurea (hypo-prone)',g=>ST.np(g,onHypoDrug))}
    ${row('Insulin + sulphonylurea together',g=>ST.np(g,r=>onInsulin(r)&&onCls(r,'su')),{sub:1})}
    ${grp('Drug class')}
    ${row('Metformin (any)',g=>ST.np(g,cls('met')))}
    ${row('Metformin IR',g=>ST.np(g,on('metIR')),{sub:1})}
    ${row('Metformin XR',g=>ST.np(g,on('metXR')),{sub:1})}
    ${row('Sulphonylurea (gliclazide MR)',g=>ST.np(g,cls('su')))}
    ${row('SGLT2 inhibitor',g=>ST.np(g,cls('sglt2')))}
    ${row('Dapagliflozin',g=>ST.np(g,on('dapa')),{sub:1})}
    ${row('Empagliflozin',g=>ST.np(g,on('empa')),{sub:1})}
    ${row('DPP-4 inhibitor (vildagliptin)',g=>ST.np(g,cls('dpp4')))}
    ${row('Any insulin',g=>ST.np(g,onInsulin))}
    ${grp('Insulin regimen')}
    ${row('Basal only',g=>ST.np(g,reg('basal')))}
    ${row('Basal plus',g=>ST.np(g,reg('bplus')))}
    ${row('Basal-bolus',g=>ST.np(g,reg('bb')))}
    ${row('Premixed',g=>ST.np(g,reg('premix')))}
    ${row('Premixed twice daily or more',g=>ST.np(g,r=>INS_PREMIX.some(k=>onDrug(r,k)&&drugSlots(r,k).length>=2)),{sub:1})}
    ${grp('Insulin product')}
    ${DRUGS.filter(d=>d.g==='Insulin').map(d=>row(d.l,g=>ST.np(g,on(d.k)),{sub:1})).join('')}
    ${row('Total daily insulin, units, mean ± SD (on insulin)',g=>ST.msd(g.filter(onInsulin),r=>DRUGS.filter(d=>d.g==='Insulin').reduce((a,d)=>a+drugTotal(r,d.k),0)))}
    ${grp('Number of glucose-lowering medicines')}
    ${row('Medicines, mean ± SD',g=>ST.msd(g,NDRUG))}
    ${row('0',g=>ST.np(g,r=>NDRUG(r)===0),{sub:1})}
    ${row('1',g=>ST.np(g,r=>NDRUG(r)===1),{sub:1})}
    ${row('2',g=>ST.np(g,r=>NDRUG(r)===2),{sub:1})}
    ${row('3 or more',g=>ST.np(g,r=>NDRUG(r)>=3),{sub:1})}
    ${row('Drug classes, mean ± SD (insulin counted once)',g=>ST.msd(g,NCLASS))}
  </tbody></table>`;
  /* Table 3: outcomes with crude comparison */
  const hasOut=r=>r.out&&(r.out.visit||r.out.diary==='Yes');const Io=I.filter(hasOut),Co=C.filter(hasOut);
  const bin=(label,f)=>{const a=Io.filter(f).length,b=Io.length-a,c=Co.filter(f).length,d=Co.length-c;
    let rr='—',p=null;if(Io.length&&Co.length){p=ST.fisher(a,b,c,d);const p1=a/Io.length,p2=c/Co.length;
      if(a>0&&c>0){const R=p1/p2,se=Math.sqrt(1/a-1/Io.length+1/c-1/Co.length);rr=`${R.toFixed(2)} (${Math.exp(Math.log(R)-1.96*se).toFixed(2)}–${Math.exp(Math.log(R)+1.96*se).toFixed(2)})`}
      else rr=p1===p2?'—':'not estimable'}
    const f2=(n,d)=>d?`${n}/${d} <span class="stn">(${Math.round(n/d*1000)/10}%)</span>`:'—';
    return `<tr><td>${label}</td><td class="mono">${f2(a,Io.length)}</td><td class="mono">${f2(c,Co.length)}</td><td class="mono">${rr}</td><td class="mono">${ST.pfmt(p)}</td></tr>`};
  const cont=(label,f)=>`<tr><td>${label}</td><td class="mono">${ST.msd(Io,f)}</td><td class="mono">${ST.msd(Co,f)}</td><td class="mono">—</td><td class="mono">—</td></tr>`;
  const chg=k=>r=>num(r.out[k])!=null&&num(r[k])!=null?num(r.out[k])-num(r[k]):null;
  const t3=`<table class="t st" id="stT3"><thead><tr><th>Outcome during Ramadan</th><th>Intervention<br><span class="stn">with outcome data n=${Io.length}</span></th><th>Control<br><span class="stn">with outcome data n=${Co.length}</span></th><th>Risk ratio (95% CI)</th><th>Fisher p</th></tr></thead><tbody>
    ${bin('Any hypoglycaemia (<3.9 or symptoms)',r=>r.out.hypoAny==='Yes')}
    ${bin('Severe hypoglycaemia',r=>r.out.severe==='Yes')}
    ${bin('Any glucose > 16.6',r=>num(r.out.hyperN)>0)}
    ${bin('Broke fast because of diabetes',r=>num(r.out.brokeN)>0)}
    ${bin('ED visit',r=>r.out.ed==='Yes')}
    ${bin('Hospital admission',r=>r.out.adm==='Yes')}
    ${bin('DKA / HHS',r=>r.out.dka==='Yes')}
    ${bin('Glucose diary returned',r=>r.out.diary==='Yes')}
    ${cont('Hypoglycaemia episodes per patient',r=>num(r.out.hypoN))}
    ${cont('Days fasted',r=>num(r.out.days))}
    ${cont('Days fast broken (diabetes)',r=>num(r.out.brokeN))}
    ${cont('HbA1c change, %',chg('a1c'))}
    ${cont('Weight change, kg',chg('wt'))}
  </tbody></table>`;
  /* hypo by baseline risk */
  const bands=[['low','Low'],['mod','Moderate'],['high','High']];
  const t4=`<table class="t st" id="stT4"><thead><tr><th>Any hypoglycaemia by baseline DAR risk</th><th>Intervention</th><th>Control</th></tr></thead><tbody>
    ${bands.map(([k,l])=>{const f=g=>{const d=g.filter(r=>darScore(r).complete&&darScore(r).cat===k);const n=d.filter(r=>r.out.hypoAny==='Yes').length;return d.length?`${n}/${d.length} <span class="stn">(${Math.round(n/d.length*100)}%)</span>`:'—'};return `<tr><td>${l} risk</td><td class="mono">${f(Io)}</td><td class="mono">${f(Co)}</td></tr>`}).join('')}</tbody></table>`;
  /* recruitment */
  const today_=today(),wk=d=>Math.floor((parseD(today_)-parseD(d))/6048e5);
  const byWeek={};all.forEach(r=>{if(!r.enrol)return;const w=wk(r.enrol);if(w<0||w>11)return;byWeek[w]=byWeek[w]||{I:0,C:0};byWeek[w][isCtl(r)?'C':'I']++});
  const weeks=Object.keys(byWeek).map(Number).sort((a,b)=>b-a);const mx=Math.max(1,...weeks.map(w=>byWeek[w].I+byWeek[w].C));
  const rec=weeks.length?`<div class="recw">${weeks.map(w=>`<div class="rw"><span>${w===0?'This week':w===1?'Last week':w+' weeks ago'}</span><span class="tr"><i style="width:${byWeek[w].I/mx*100}%;background:var(--accent)"></i><i style="width:${byWeek[w].C/mx*100}%;background:var(--ctl)"></i></span><span class="mono">${byWeek[w].I} I · ${byWeek[w].C} C</span></div>`).join('')}</div>`:'<div class="hint">No enrolment dates in the last 12 weeks.</div>';
  const insDone=I.filter(r=>['nutri','act','bf','hypo','smbg','sick','card'].every(k=>r.edu[k])).length;
  return `<section class="sec"><header><h2>Recruitment</h2><div class="r"><span class="hint">Last 12 weeks by enrolment date</span></div></header><div class="pad">
     <div class="kv" style="margin-bottom:10px"><span>Intervention</span><span class="mono">${I.length} / ${S.target||100} (${Math.round(I.length/(S.target||100)*100)}%)</span><span>Control</span><span class="mono">${C.length} / ${S.target||100} (${Math.round(C.length/(S.target||100)*100)}%)</span><span>Intervention with full education + card</span><span class="mono">${insDone} / ${I.length}</span>${(()=>{const by={};all.forEach(r=>{const k=r.source||'Own patients';by[k]=by[k]||{I:0,C:0};by[k][isCtl(r)?'C':'I']++});const ks=Object.keys(by);return ks.length>1?ks.map(k=>`<span>${esc(k)}</span><span class="mono">${by[k].I} I · ${by[k].C} C</span>`).join(''):''})()}</div>${rec}</div></section>
   <section class="sec"><header><h2>Table 1 · Baseline characteristics</h2><div class="r"><button class="btn sm" data-act="copyt" data-t="stT1">Copy table</button></div></header><div class="tbl">${t1}</div></section>
   <section class="sec"><header><h2>Table 2 · Glucose-lowering medicines at enrolment</h2><div class="r"><span class="hint">% of patients enrolled in each arm</span><button class="btn sm" data-act="copyt" data-t="stT2">Copy table</button></div></header><div class="tbl">${t2}</div></section>
   <section class="sec"><header><h2>Table 3 · Ramadan outcomes</h2><div class="r"><button class="btn sm" data-act="copyt" data-t="stT3">Copy table</button></div></header><div class="tbl">${t3}</div>
     <div class="pad note">Crude, unadjusted comparisons for monitoring only (risk ratio intervention ÷ control; two-sided Fisher exact test). Patients without a post-Ramadan visit or returned diary are excluded. Run the final analysis from the CSV export.</div></section>
   <section class="sec"><header><h2>Hypoglycaemia by baseline risk</h2></header><div class="tbl">${t4}</div></section>`}
function copyTable(id){const t=document.getElementById(id);if(!t)return;
  const tsv=[...t.rows].map(tr=>[...tr.cells].map(c=>c.innerText.replace(/\s*\n\s*/g,' ').trim()).join('\t')).join('\n');
  copy(tsv,'Table copied – paste into Word or Excel')}

/* ================= abstract snapshot ================= */
function consultMin(r){const m=num(r.consultMin);if(m!=null&&m>0)return m;
  if(r.tCard&&r.createdAt){const d=(new Date(r.tCard)-new Date(r.createdAt))/60000;if(d>=1&&d<=180)return Math.round(d)}return null}
function longD(s){const d=parseD(s);return d?d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):''}
function abstractData(){const all=[...RECS.values()],I=all.filter(r=>!isCtl(r)),C=all.filter(isCtl);
  const ages=ST.vals(all,r=>num(r.age)),comp=all.filter(r=>darScore(r).complete);
  const pc=(n,d)=>d?Math.round(n/d*100):null;
  const cm=ST.vals(I,consultMin);
  return {date:longD(today()),n:all.length,nI:I.length,nC:C.length,age:ages.length?ST.r1(ST.mean(ages)):null,ageSD:ages.length>1?ST.r1(ST.sd(ages)):null,
    ins:pc(all.filter(onInsulin).length,all.length),insN:all.filter(onInsulin).length,hypoDrug:pc(all.filter(onHypoDrug).length,all.length),
    nComp:comp.length,low:pc(comp.filter(r=>darScore(r).cat==='low').length,comp.length),mod:pc(comp.filter(r=>darScore(r).cat==='mod').length,comp.length),high:pc(comp.filter(r=>darScore(r).cat==='high').length,comp.length),
    darMed:comp.length?ST.r1(ST.q(comp.map(r=>darScore(r).s),.5)):null,
    cmMed:cm.length?Math.round(ST.q(cm,.5)):null,cmQ1:cm.length?Math.round(ST.q(cm,.25)):null,cmQ3:cm.length?Math.round(ST.q(cm,.75)):null,cmN:cm.length,
    rStart:longD(S.ramadanStart),rEnd:longD(S.ramadanEnd)}}
function abstractText(d){const v=(x,ph)=>x==null?`[${ph}]`:x;
  const rs=d.rStart.replace(/ \d{4}$/,''),re=d.rEnd;
  return `Scripted test cases covering every risk band and regimen gave the expected scores and doses. By ${d.date}, ${d.n} patients had been enrolled (${d.nI} intervention, ${d.nC} control; mean age ${v(d.age,'x')}${d.ageSD?` ± ${d.ageSD}`:''} years; ${v(d.ins,'x')}% on insulin). Baseline risk was low in ${v(d.low,'x')}%, moderate in ${v(d.mod,'x')}% and high in ${v(d.high,'x')}%. One consultation took a median of ${d.cmMed==null?'[x]':`${d.cmMed} minutes (IQR ${d.cmQ1}–${d.cmQ3})`}${d.cmMed==null?' minutes':''}. Hypoglycaemia, hyperglycaemia, days of fasting broken and emergency visits will be compared over Ramadan ${(parseD(S.ramadanStart)||new Date()).getFullYear()} (${rs}–${re.replace(/ \d{4}$/,'')}).`}
function abstractHTML(){const d=abstractData();if(!d.n)return '';const t=abstractText(d);
  const k=(l,v,sub)=>`<div class="ak"><b class="mono">${v}</b><span>${l}</span>${sub?`<small>${sub}</small>`:''}</div>`;
  return `<section class="sec"><header><h2>Abstract snapshot</h2><div class="r"><span class="hint">Live figures for the results paragraph</span><button class="btn sm pri" data-act="copyabs">Copy paragraph</button></div></header>
   <div class="pad"><div class="akg">
    ${k('Enrolled',d.n,`${d.nI} intervention · ${d.nC} control`)}
    ${k('Mean age',d.age!=null?`${d.age}${d.ageSD?` ± ${d.ageSD}`:''}`:'—','years')}
    ${k('On insulin',d.ins!=null?d.ins+'%':'—',`${d.insN} patients · ${d.hypoDrug??'—'}% insulin and/or SU`)}
    ${k('Risk low / mod / high',d.nComp?`${d.low}/${d.mod}/${d.high}%`:'—',`${d.nComp} completed scores · median ${d.darMed??'—'}`)}
    ${k('Consultation time',d.cmMed!=null?d.cmMed+' min':'—',d.cmN?`median (IQR ${d.cmQ1}–${d.cmQ3}) · n=${d.cmN}`:'no times recorded yet')}</div>
    <div class="absp" id="absText">${esc(t)}</div>
    <p class="hint" style="margin:8px 0 0">Consultation time: intervention patients only. Taken from the minutes entered on Enrolment, or else timed automatically from opening the record to ticking “Card and diary given” (kept only if between 1 and 180 minutes). Risk percentages use completed scores in both arms.</p></div></section>`}

/* ================= merge data from colleagues ================= */
let MERGE=null;
function csvToRecs(txt){const rows=parseCSV(txt);if(rows.length<2)return null;const h=rows[0].map(x=>String(x).trim());const ix=Object.fromEntries(h.map((k,i)=>[k,i]));
  if(ix.study_id==null||ix.arm==null||ix.dar_total==null)return null;
  return rows.slice(1).filter(r=>String(r[ix.study_id]||'').trim()).map(row=>{const g=k=>ix[k]==null?'':String(row[ix[k]]??'').trim();
    const arm=g('arm')==='Control'?'Control':'Intervention';const r=blank(arm);
    Object.assign(r,{id:g('study_id'),enrol:g('enrol_date')||today(),initials:g('initials'),age:g('age'),sex:g('sex'),dmType:g('dm_type')||'Type 2',dxYear:g('dx_year'),
      a1c:g('hba1c'),a1cDate:g('hba1c_date'),egfr:g('egfr'),wt:g('weight'),ht:g('height'),intent:g('intent'),decision:g('decision'),
      ctlChange:g('ctl_change'),ctlAdvice:g('ctl_advice'),ctlDiary:g('ctl_diary'),consultMin:g('consult_min'),source:g('source'),origId:g('orig_id')});
    for(const d of DRUGS){const v=g('pre_'+d.k);if(v){const p=v.split('/');r.meds[d.k]={};SLOTS.forEach(([s],i)=>{if(num(p[i])>0)r.meds[d.k][s]=String(num(p[i]))})}}
    if(!DRUGS.some(d=>onDrug(r,d.k)))r.dietOnly=true;
    if(arm!=='Control')for(const d of DRUGS){const v=g('ram_'+d.k);if(v){const p=v.split('/');r.planEdit[d.k]={sahur:String(num(p[0])??''),iftar:String(num(p[1])??'')}}}
    const notes=[];
    for(const it of DAR){const v=g('dar_'+it.k);if(v===''||it.multi)continue;const pts=num(v);
      if(it.count){const n=Math.max(0,Math.min(3,Math.round(pts||0)));r.dar.micro=it.count.slice(0,n);if(n&&n<3)notes.push('microvascular complications imported as a count');continue}
      const hits=it.o.map((o,j)=>o[1]===pts?j:-1).filter(j=>j>=0);if(!hits.length){notes.push(it.l+' points not recognised');continue}
      if(hits.length>1)notes.push(it.l+': '+it.o[hits[0]][0]+' assumed');
      if(it.auto){if(autoDar(r,it.k).v!==hits[0]){r.dar.ovr[it.k]=hits[0]}}else r.dar[it.k]=hits[0]}
    if(g('dar_tx')!==''&&num(g('dar_tx'))!==darPts(r,'tx'))notes.push('treatment points differ from medicines – check DAR item 4');
    r.dar.done=g('dar_complete')==='1';
    [['nutri','edu_nutri'],['act','edu_act'],['bf','edu_bf'],['hypo','edu_hypo'],['smbg','edu_smbg'],['sick','edu_sick'],['card','card_given']].forEach(([k,c])=>{if(g(c)==='1')r.edu[k]=true});
    r.out.wk=[1,2,3,4].map(n=>Object.fromEntries(['reached','hypo','hyper','broke','hosp'].map(q=>[q,g(`wk${n}_${q}`)]).filter(x=>x[1])));
    const O={visit:'out_visit',diary:'out_diary',fasted:'out_fasted',days:'out_days',hypoAny:'out_hypo_any',hypoN:'out_hypo_n',severe:'out_severe',hyperN:'out_hyper_n',brokeN:'out_broke_n',
      dka:'out_dka',ed:'out_ed',adm:'out_adm',a1c:'out_hba1c',wt:'out_wt',restored:'out_restored',diaryDays:'diary_days',diarySymp:'diary_symptom_days',diaryLowest:'diary_lowest',diaryImported:'diary_imported'};
    for(const [k,c] of Object.entries(O)){const v=g(c);if(v)r.out[k]=v}
    r.notes=notes.length?'Imported from CSV. Check: '+notes.join('; ')+'.':'';r._fmt='csv';return r})}
function jsonToRecs(txt){const j=JSON.parse(txt);const arr=Array.isArray(j)?j:j.records;if(!Array.isArray(arr))return null;
  return arr.filter(r=>r&&r.id&&/^[IC]-\d+$/.test(r.id)).map(r=>Object.assign(clone(r),{_fmt:'json'}))}
function mergeDup(r,src){const all=[...RECS.values()];
  const same=all.find(x=>x.source&&x.source===src&&x.origId===r.id);if(same)return{lvl:'danger',why:`already merged as ${same.id}`,id:same.id};
  const rn=all.find(x=>r.rn&&x.rn&&x.rn.trim().toLowerCase()===r.rn.trim().toLowerCase());if(rn)return{lvl:'danger',why:`same RN as ${rn.id}`,id:rn.id};
  const lk=all.find(x=>x.initials&&r.initials&&x.initials.replace(/\W/g,'').toUpperCase()===r.initials.replace(/\W/g,'').toUpperCase()&&String(x.age)===String(r.age)&&x.sex===r.sex);
  if(lk)return{lvl:'warn',why:`same initials, age and sex as ${lk.id}`,id:lk.id};return null}
async function openMerge(file){let recs=null;const txt=await file.text();
  try{recs=/^\s*[\[{]/.test(txt)?jsonToRecs(txt):csvToRecs(txt)}catch(e){recs=null}
  if(!recs||!recs.length){toast('No RAFIQ patients found in that file (use a RAFIQ CSV export or backup)');return}
  const guess=(recs.find(r=>r.source)||{}).source||file.name.replace(/\.(csv|json)$/i,'').replace(/ramadan1448_(study|backup)_?/i,'').replace(/[_-]?\d{4}-\d{2}-\d{2}/,'').trim();
  MERGE={recs,file:file.name,fmt:recs[0]._fmt};renderMerge(guess)}
function renderMerge(src){const M=MERGE;document.querySelector('.scrim')?.remove();
  const rows=M.recs.map((r,i)=>{const d=mergeDup(r,src);M.recs[i]._dup=d;return {r,d,i}});
  const nd=rows.filter(x=>x.d&&x.d.lvl==='danger').length,nw=rows.filter(x=>x.d&&x.d.lvl==='warn').length;
  const s=modal(`<h2>Merge patients from a colleague</h2>
   <p class="hint" style="margin-top:0">${esc(M.file)} · ${M.fmt==='json'?'RAFIQ backup (full record)':'RAFIQ CSV export'} · ${M.recs.length} patients. Each patient gets a new study ID in your series; the original ID and the source are kept and shown in the list and the CSV.</p>
   <div class="fld" style="max-width:360px;margin-bottom:10px"><label class="lbl" for="mSrc">Source (doctor or clinic)</label><input class="inp" id="mSrc" value="${esc(src)}" placeholder="e.g. Dr A, KK Sungai Besi"></div>
   ${M.fmt==='csv'?'<div class="callout info" style="margin-bottom:10px"><span>ⓘ</span><span>A CSV holds everything used in the analysis. It does not hold clinic RN, free-text notes or the control-arm advice text; ask for the <b>backup (JSON)</b> from Data if you need those. Imported patients have a note listing anything to check.</span></div>':''}
   ${nd||nw?`<div class="callout warn" style="margin-bottom:10px"><span>!</span><span>${nd?`${nd} already in your data (unticked). `:''}${nw?`${nw} possible duplicate${nw>1?'s':''} (same initials, age and sex), also unticked – tick if they are different patients.`:''}</span></div>`:''}
   <div class="tbl" style="max-height:46vh;overflow:auto;border:1px solid var(--line);border-radius:8px"><table class="t"><thead><tr><th><input type="checkbox" id="mAll" checked aria-label="Select all"></th><th>Their ID</th><th>Arm</th><th>Initials</th><th>Age / sex</th><th>Enrolled</th><th>DAR</th><th>Check</th></tr></thead><tbody>
   ${rows.map(({r,d,i})=>{const sc=darScore(r);return `<tr><td><input type="checkbox" data-mi="${i}" ${d?'':'checked'}></td><td class="mono">${esc(r.id)}</td><td><span class="pill ${isCtl(r)?'ctl':'acc'}">${esc(r.arm)}</span></td><td>${esc(r.initials||'')}</td><td>${esc(r.age||'?')} ${esc(r.sex||'')}</td><td>${fmtD(r.enrol)}</td><td class="mono">${sc.complete?fmtN(sc.s):'—'}</td><td>${d?`<span class="pill ${d.lvl}">${esc(d.why)}</span>`:'<span class="pill ok">New</span>'}</td></tr>`}).join('')}</tbody></table></div>
   <div class="acts" style="margin-top:12px"><button class="btn pri" id="mGo">Import selected</button><button class="btn" data-close>Cancel</button><span class="hint" id="mCount"></span></div>`,true);
  const cnt=()=>{const n=s.querySelectorAll('[data-mi]:checked').length;s.querySelector('#mCount').textContent=`${n} selected`;s.querySelector('#mGo').disabled=!n};cnt();
  s.addEventListener('change',e=>{if(e.target.id==='mAll')s.querySelectorAll('[data-mi]').forEach(c=>c.checked=e.target.checked);cnt()});
  s.querySelector('#mSrc').addEventListener('change',e=>{renderMerge(e.target.value.trim())});
  s.querySelector('#mGo').onclick=()=>{const srcV=s.querySelector('#mSrc').value.trim();if(!srcV){toast('Enter the source first');s.querySelector('#mSrc').focus();return}
    flushSave();const pick=[...s.querySelectorAll('[data-mi]:checked')].map(c=>M.recs[+c.dataset.mi]);const done=[];
    for(const inc of pick){const r=clone(inc);delete r._fmt;delete r._dup;const f=blank(r.arm);r.origId=r.origId||inc.id;r.source=r.source||srcV;r.id=f.id;r.mergedAt=new Date().toISOString();r.updatedAt=r.mergedAt;r.createdAt=r.createdAt||r.mergedAt;
      RECS.set(r.id,r);Store.save(r);done.push(r.id)}
    s.remove();MERGE=null;renderList();renderDetail();toast(`Merged ${done.length} patient${done.length===1?'':'s'} from ${srcV}${done.length?` (${done[0]}${done.length>1?' … '+done[done.length-1]:''})`:''}`)}}

/* ================= study overview PDF report ================= */
function reportPDF(){
  const pdf=new MiniPDF(),M=36,CW=pdf.W-2*M,BOT=pdf.H-40,INK=[20,24,32],GREY=[90,98,114],GREEN=[19,96,63],NAVY=[15,42,74],GOLD=[201,162,58],SOFT=[225,239,230];
  let y=0;
  const all=[...RECS.values()],I=all.filter(r=>!isCtl(r)),C=all.filter(isCtl);
  const pageHead=()=>{pdf.rect(0,0,pdf.W,46,{fill:NAVY});pdf.rect(0,46,pdf.W,2.5,{fill:GOLD});
    pdf.text('FMS COMPASS  ·  RAMADAN WING',M,17,{font:'B',size:7.5,color:[226,195,106]});
    pdf.text('RAFIQ  –  Study report',M,34,{font:'B',size:15,color:[255,255,255]});
    pdf.text(S.clinic,pdf.W-M,20,{font:'B',size:8.5,color:[234,241,246],align:'right'});
    pdf.text('Generated '+fmtD(today())+' '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),pdf.W-M,33,{size:8,color:[191,224,205],align:'right'});y=64};
  const newPage=()=>{pdf.addPage();pageHead()};
  const need=h=>{if(y+h>BOT)newPage()};
  const para=(s,o={})=>{const f=o.font||'H',sz=o.size||9,lh=sz*1.35,x=o.x??M,w=o.w??CW;for(const ln of pdf.wrap(s,f,sz,w)){need(lh);pdf.text(ln,x,y+sz,{font:f,size:sz,color:o.color||INK});y+=lh}};
  const h2=t=>{need(34);y+=6;pdf.text(t,M,y+11,{font:'B',size:11.5,color:GREEN});pdf.line(M,y+16,M+CW,y+16,GOLD,1);y+=24};
  const cellText=c=>{const d=c.cloneNode(true);d.querySelectorAll('br').forEach(b=>b.replaceWith(' '));return d.textContent.replace(/\s+/g,' ').trim()};
  const table=(el,widths,o={})=>{if(!el)return;const sz=o.size||8,lh=sz*1.25,pad=3.5,rows=[...el.querySelectorAll('tr')];if(!rows.length)return;
    const head=rows[0],hc=[...head.cells].map(cellText);
    const drawHead=()=>{const ls=hc.map((t,i)=>pdf.wrap(t,'B',sz-0.5,widths[i]-2*pad));const H=Math.max(...ls.map(l=>l.length))*lh+2*pad;need(H+lh+2*pad);
      let x=M;ls.forEach((l,i)=>{pdf.rect(x,y,widths[i],H,{fill:[232,238,247],stroke:[170,178,190],lw:0.4});l.forEach((t,j)=>pdf.text(t,i?x+widths[i]-pad:x+pad,y+pad+sz+j*lh-1,{font:'B',size:sz-0.5,color:NAVY,align:i?'right':'left'}));x+=widths[i]});y+=H};
    drawHead();
    for(const tr of rows.slice(1)){const cells=[...tr.cells].map(cellText);
      if(tr.classList.contains('grp')){const H=lh+2*pad;if(y+H+lh+2*pad>BOT){newPage();drawHead()}
        pdf.rect(M,y,CW,H,{fill:SOFT,stroke:[170,178,190],lw:0.4});pdf.text(cells[0].toUpperCase(),M+pad,y+pad+sz-1,{font:'B',size:sz-0.8,color:GREEN});y+=H;continue}
      const sub=tr.classList.contains('sub'),ls=cells.map((t,i)=>pdf.wrap(t,'H',sz,widths[i]-2*pad-(i===0&&sub?10:0)));const H=Math.max(...ls.map(l=>l.length))*lh+2*pad;
      if(y+H>BOT){newPage();drawHead()}
      let x=M;ls.forEach((l,i)=>{pdf.rect(x,y,widths[i],H,{stroke:[170,178,190],lw:0.4});l.forEach((t,j)=>pdf.text(t,i?x+widths[i]-pad:x+pad+(sub?10:0),y+pad+sz+j*lh-1,{size:sz,color:i===0&&sub?GREY:INK,align:i?'right':'left'}));x+=widths[i]});y+=H}
    y+=6};
  pageHead();
  /* summary */
  const d=abstractData();
  h2('Summary');
  const boxes=[['Enrolled',String(d.n),`${d.nI} intervention · ${d.nC} control`],['Mean age',d.age!=null?`${d.age}${d.ageSD?' ± '+d.ageSD:''}`:'—','years'],
    ['On insulin',d.ins!=null?d.ins+'%':'—',`${d.insN} patients · ${d.hypoDrug??'—'}% insulin and/or SU`],['Risk low / mod / high',d.nComp?`${d.low}/${d.mod}/${d.high}%`:'—',`${d.nComp} completed scores`],
    ['Consultation time',d.cmMed!=null?d.cmMed+' min':'—',d.cmN?`median (IQR ${d.cmQ1}–${d.cmQ3}), n=${d.cmN}`:'not recorded']];
  {const bw=(CW-4*6)/5,bh=50;need(bh+8);boxes.forEach((b,i)=>{const x=M+i*(bw+6);pdf.rect(x,y,bw,bh,{fill:[247,249,246],stroke:[200,210,203],lw:0.5});pdf.rect(x,y,bw,2.5,{fill:GOLD});
    pdf.text(b[1],x+6,y+20,{font:'B',size:13,color:GREEN});pdf.text(b[0].toUpperCase(),x+6,y+31,{font:'B',size:6.2,color:GREY});
    pdf.wrap(b[2],'H',6.3,bw-12).slice(0,2).forEach((l,j)=>pdf.text(l,x+6,y+40+j*7.5,{size:6.3,color:GREY}))});y+=bh+10}
  para(`Target ${S.target||100} per arm: intervention ${I.length} (${Math.round(I.length/(S.target||100)*100)}%), control ${C.length} (${Math.round(C.length/(S.target||100)*100)}%). Ramadan ${fmtD(S.ramadanStart)} – ${fmtD(S.ramadanEnd)}. Intervention patients with full education and patient card: ${I.filter(r=>['nutri','act','bf','hypo','smbg','sick','card'].every(k=>r.edu[k])).length} of ${I.length}.`,{size:8.8});
  const srcs={};all.forEach(r=>{const k=r.source||'Own patients';srcs[k]=srcs[k]||{I:0,C:0};srcs[k][isCtl(r)?'C':'I']++});
  if(Object.keys(srcs).length>1)para('By source: '+Object.entries(srcs).map(([k,v])=>`${k} ${v.I} I / ${v.C} C`).join('; ')+'.',{size:8.8});
  y+=4;para('Results paragraph (live):',{font:'B',size:8.8,color:GREEN});para(abstractText(d),{size:8.8,font:'I'});
  /* tables, built from the same code as the on-screen overview */
  const box=document.createElement('div');box.innerHTML=statsHTML();
  const w4=[CW-3*92,92,92,92];
  h2('Table 1  Baseline characteristics');table(box.querySelector('#stT1'),w4);
  h2('Table 2  Glucose-lowering medicines at enrolment');table(box.querySelector('#stT2'),w4);
  h2('Table 3  Ramadan outcomes');table(box.querySelector('#stT3'),[CW-86-86-100-72,86,86,100,72]);
  para('Crude, unadjusted comparisons for monitoring only (risk ratio intervention ÷ control; two-sided Fisher exact test). Patients without a post-Ramadan visit or returned diary are excluded. Run the final analysis from the CSV export.',{size:7.6,color:GREY});
  h2('Hypoglycaemia by baseline DAR risk');table(box.querySelector('#stT4'),[CW-2*130,130,130]);
  y+=4;para('IDF-DAR 2026 risk bands: ≤3 low, >3–6 moderate, >6 high. Suggestions in RAFIQ follow IDF-DAR 2021/2026 and the Malaysian T2DM CPG 2020; the treating doctor decides. No names or IC numbers are stored.',{size:7.6,color:GREY});
  const n=pdf.pages.length;pdf.pages.forEach((pg,i)=>{pdf.cur=pg;pdf.line(M,pdf.H-28,pdf.W-M,pdf.H-28,[200,210,203],0.5);
    pdf.text(`RAFIQ study report · ${S.clinic} · ${fmtD(today())}`,M,pdf.H-17,{size:7,color:[122,130,144]});pdf.text(`Page ${i+1} of ${n}`,pdf.W-M,pdf.H-17,{size:7,color:[122,130,144],align:'right'})});
  return pdf.output()}
function exportReport(){if(!RECS.size){toast('No patients yet – nothing to report');return}
  let bytes;try{bytes=reportPDF()}catch(err){console.error(err);toast('Could not build the report');return}
  saveFile(`RAFIQ_study_report_${today()}.pdf`,bytes,'application/pdf',()=>{const u=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
    modal(`<div class="acts" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">Study report (PDF)</h2><button class="btn" data-close>Close</button></div>
     <p class="hint" style="margin-top:0">This view blocks direct downloads. Use the download or print icon in the preview, or open RAFIQ from a saved file on your computer.</p>
     <iframe title="Report preview" src="${u}" style="width:100%;height:65vh;border:1px solid var(--line);border-radius:8px;background:#fff"></iframe>`,true)}).then(ok=>{if(ok)toast('Study report saved')})}

/* ================= outputs ================= */
function riskLine(r,lang){const d=darScore(r);if(!d.complete)return lang==='bm'?'Risiko belum dinilai':'Risk not assessed';const C=CAT[d.cat];return lang==='bm'?`${C.bm} (skor ${fmtN(d.s)})`:`${C.l} (score ${fmtN(d.s)})`}
function cardDoc(r){
  const P=plan(r),K=kcalTarget(r),d=darScore(r),C=d.complete?CAT[d.cat]:null,nm=printName.trim();
  const li=a=>a.map(x=>`<li>${x}</li>`).join('');
  const days=Array.from({length:30},(_,i)=>i+1);
  return `<!DOCTYPE html><html lang="ms"><head><meta charset="utf-8"><title>Pelan Ramadan ${esc(r.id)}</title><style>
  @page{size:A4;margin:12mm}body{font-family:Arial,Helvetica,sans-serif;color:#141820;font-size:11.5pt;margin:0}
  h1{font-size:17pt;margin:0}h2{font-size:12pt;margin:12px 0 4px;border-bottom:2px solid #1D5FA6;color:#1D5FA6;padding-bottom:2px}
  .en{color:#555;font-style:italic}.hd{display:flex;justify-content:space-between;gap:12px;border-bottom:2px solid #141820;padding-bottom:6px}
  table{width:100%;border-collapse:collapse;font-size:10.5pt}th,td{border:1px solid #9AA3B2;padding:4px 6px;text-align:left;vertical-align:top}th{background:#E8EEF7}
  .two{display:grid;grid-template-columns:1fr 1fr;gap:12px}ul{margin:2px 0;padding-left:18px}li{margin:1px 0}
  .risk{display:inline-block;padding:3px 10px;border-radius:12px;font-weight:bold;background:${C?({ok:'#DFF2E5',warn:'#FCEBD2',danger:'#FBE2DF'})[C.c]:'#eee'}}
  .box{border:2px solid #B3261E;border-radius:6px;padding:6px 10px;margin-top:6px}.pb{page-break-before:always}
  .diary td,.diary th{text-align:center;height:20px;font-size:9.5pt}.small{font-size:9pt;color:#555}
  @media screen{body{max-width:800px;margin:16px auto;padding:0 12px}}</style></head><body>
  <p style="background:#F7EED4;padding:6px 10px;margin:0 0 8px"><b>DEMO</b> · Fictional patient. Not for clinical use.</p>
  <div class="hd"><div><h1>Pelan Puasa Ramadan – Diabetes</h1><div class="en">Ramadan Fasting Plan – Diabetes</div></div>
   <div style="text-align:right"><b>${esc(S.clinic)}</b><br>${nm?`Nama / Name: <b>${esc(nm)}</b><br>`:''}${isQuick(r)?'':'ID: '+esc(r.id)+' · '}${fmtD(today())}</div></div>
  <p>Risiko berpuasa / Fasting risk: <span class="risk">${esc(riskLine(r,'bm'))}</span> <span class="en">${esc(riskLine(r,'en'))}</span></p>
  ${C?`<p style="margin:2px 0">${C.recBm}<br><span class="en">${C.rec}</span></p>`:''}
  <h2>Ubat semasa Ramadan <span class="en">/ Medicines during Ramadan</span></h2>
  ${P.length?`<table><tr><th>Ubat / Medicine</th><th>Sebelum Ramadan / Before</th><th>Sahur</th><th>Berbuka / Iftar</th><th>Nota / Note</th></tr>
   ${P.map(p=>`<tr><td><b>${esc(p.drug)}</b></td><td>${esc(p.before)} ${p.u}</td><td><b>${p.sahur?p.sahur+' '+p.u:'–'}</b></td><td><b>${p.iftar?p.iftar+' '+p.u:'–'}</b></td><td>${esc(p.noteBm)}<br><span class="en">${esc(p.note)}</span></td></tr>`).join('')}</table>`:`<p>${r.dietOnly?'Kawalan diet sahaja / Diet only':'—'}</p>`}
  ${onInsulin(r)?`<p class="small">Laraskan insulin setiap 3 hari ikut bacaan gula sebelum berbuka/sahur / Adjust insulin every 3 days: &lt;3.9 atau simptom −4 unit · &lt;5.0 −2 unit · 5.0–7.0 tiada perubahan · &gt;7.0 +2 unit · &gt;16.7 +4 unit.</p>`:''}
  <div class="box"><b>BERBUKA SEGERA jika / BREAK THE FAST NOW if:</b><ul>${li(BF.bm.slice(0,4).map((x,i)=>`${x} <span class="en">(${BF.en[i].replace(/<[^>]+>/g,'')})</span>`))}</ul></div>
  <div class="two"><div><h2>Gula rendah <span class="en">/ Low sugar</span></h2><ul>${li(HYPO.bm)}</ul><div class="en small"><ul>${li(HYPO.en)}</ul></div></div>
   <div><h2>Makanan <span class="en">/ Food</span> – ${K.k} kcal</h2><table><tr><th>Waktu</th><th>%</th><th>kcal</th></tr>${SPLIT.map(s=>`<tr><td>${s[1]} <span class="en">${s[0]}</span></td><td>${Math.round(s[2]*100)}</td><td>${Math.round(K.k*s[2]/10)*10}</td></tr>`).join('')}</table><ul class="small">${li(NUTRI.bm.slice(1,5))}</ul></div></div>
  <div class="two"><div><h2>Aktiviti <span class="en">/ Activity</span></h2><ul class="small">${li(ACT.bm)}</ul></div><div><h2>Bila sakit <span class="en">/ Sick days</span></h2><ul class="small">${li(SICK.bm)}</ul></div></div>
  <p class="small">Periksa gula: sebelum sahur, tengah hari, sebelum berbuka, 2 jam selepas berbuka dan bila tidak sihat. / Check glucose before sahur, midday, before iftar, 2 h after iftar and when unwell.<br>Klinik / Clinic: ${esc(S.clinic)}${S.phone?' · Tel '+esc(S.phone):''} · Kecemasan / Emergency: 999</p>
  <div class="pb"></div>
  <div class="hd"><div><h1>Diari Gula Ramadan</h1><div class="en">Ramadan Glucose Diary – bring to your post-Ramadan visit</div></div><div style="text-align:right;display:flex;gap:10px;align-items:center"><div>${isQuick(r)?'':'ID: '+esc(r.id)}${nm?'<br>'+esc(nm):''}${diaryLink(r)?'<br><b style="color:#1D5FA6">Isi secara digital: imbas kod QR</b><br><span class="en">Fill in online: scan the QR code</span>':''}</div>${diaryLink(r)?`<a href="${esc(diaryLink(r))}">${qrSVG(diaryLink(r),96)}</a>`:''}</div></div>
  <table class="diary" style="margin-top:8px"><tr><th>Hari<br><span class="small">Day</span></th><th>Tarikh<br><span class="small">Date</span></th><th>Sebelum sahur<br><span class="small">Pre-sahur</span></th><th>Tengah hari<br><span class="small">Midday</span></th><th>Sebelum berbuka<br><span class="small">Pre-iftar</span></th><th>2 jam selepas berbuka<br><span class="small">2 h post-iftar</span></th><th>Gula rendah?<br><span class="small">Hypo? (Y/N)</span></th><th>Berbuka awal?<br><span class="small">Broke fast? (Y/N)</span></th></tr>
  ${days.map(n=>`<tr><td>${n}</td><td class="small">${fmtD(addDays(S.ramadanStart,n-1))}</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}</table>
  <p class="small">Tarikh berdasarkan jangkaan permulaan Ramadan; ikut pengumuman rasmi. / Dates follow the expected start of Ramadan; follow the official announcement.</p></body></html>`}
function waText(r){const P=plan(r),C=darScore(r);
  const L=[`*Pelan Puasa Ramadan – ${S.clinic}*`,`ID ${r.id} · Risiko: ${riskLine(r,'bm')}`,'', '*Ubat / Medicines*'];
  P.forEach(p=>L.push(`• ${p.drug}: Sahur ${p.sahur?p.sahur+' '+p.u:'–'} | Berbuka ${p.iftar?p.iftar+' '+p.u:'–'}`));
  if(!P.length)L.push(r.dietOnly?'• Diet sahaja':'• –');
  if(diaryLink(r))L.push('','*Diari gula digital / Digital glucose diary:*',diaryLink(r));
  L.push('','*BERBUKA segera jika:*','• Gula < 3.9 mmol/L','• Gula > 16.6 mmol/L','• Simptom gula rendah / tidak sihat','', '*Gula rendah:* 3 sudu teh gula dalam air atau ½ gelas jus → periksa semula 15 minit → makan.','',`*Periksa gula:* sebelum sahur, tengah hari, sebelum berbuka, 2 jam selepas berbuka.`,'',`Kecemasan: 999${S.phone?' · Klinik '+S.phone:''}`);
  return L.join('\n')}
function emrText(r){const d=darScore(r),P=plan(r);
  const L=[`PRE-RAMADAN ASSESSMENT (${r.arm}) – ${r.id} – ${fmtD(today())}`,`Age/sex: ${r.age||'?'} ${r.sex||''} · ${r.dmType}${durYears(r)!=null?`, ${durYears(r)} y`:''} · HbA1c ${r.a1c||'?'}% · eGFR ${r.egfr||'?'}`,
    `IDF-DAR 2026 score: ${d.complete?`${fmtN(d.s)} – ${CAT[d.cat].l}`:'incomplete'}`];
  DAR.forEach(it=>{const p=darPts(r,it.k);if(p)L.push(`  ${it.l}: +${fmtN(p)}`)});
  if(r.decision)L.push(`Decision: ${r.decision}`);
  if(insState(r).reg!=='none')L.push('Insulin regimen: '+INS_REG.find(x=>x[0]===insState(r).reg)[1]);
  if(!isCtl(r)){if(P.length){L.push('Ramadan regimen:');P.forEach(p=>L.push(`  ${p.drug}: before ${p.before} ${p.u} → sahur ${p.sahur||0}, iftar ${p.iftar||0} ${p.u}`))}
    const e=Object.entries({nutri:'nutrition',act:'activity',bf:'when to break fast',hypo:'hypoglycaemia',smbg:'SMBG',sick:'sick days',card:'card + diary'}).filter(([k])=>r.edu[k]).map(x=>x[1]);
    if(e.length)L.push('Education: '+e.join(', '))}
  else if(r.ctlPlan)L.push('Advice (usual care): '+r.ctlPlan);
  L.push('Post-Ramadan review within 4–6 weeks after Hari Raya.');return L.join('\n')}

/* ================= QR code ================= */
/* Compact QR encoder: byte mode, ECC level M, versions 1–15 (after Nayuki's qrcodegen). */
function qrMatrix(text){
  const ECC=[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24],BLK=[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10];
  const data=[...unescape(encodeURIComponent(text))].map(c=>c.charCodeAt(0));
  const raw=v=>{let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r};
  const cap=v=>Math.floor(raw(v)/8)-ECC[v]*BLK[v];
  let ver=1;for(;ver<=15;ver++){if(4+(ver<=9?8:16)+8*data.length<=cap(ver)*8)break}
  if(ver>15)throw new Error('Text too long for QR');
  const bits=[],put=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>>i)&1)};
  put(4,4);put(data.length,ver<=9?8:16);data.forEach(b=>put(b,8));
  const capBits=cap(ver)*8;put(0,Math.min(4,capBits-bits.length));put(0,(8-bits.length%8)%8);
  for(let p=0xEC;bits.length<capBits;p^=0xEC^0x11)put(p,8);
  const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(bits.slice(i,i+8).reduce((a,b)=>a<<1|b,0));
  const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z};
  const deg=ECC[ver],div=new Array(deg).fill(0);div[deg-1]=1;let root=1;
  for(let i=0;i<deg;i++){for(let j=0;j<deg;j++){div[j]=mul(div[j],root);if(j+1<deg)div[j]^=div[j+1]}root=mul(root,2)}
  const rem=d=>{const r=div.map(()=>0);for(const b of d){const f=b^r.shift();r.push(0);div.forEach((c,i)=>r[i]^=mul(c,f))}return r};
  const nb=BLK[ver],rawCw=Math.floor(raw(ver)/8),nShort=nb-rawCw%nb,shortLen=Math.floor(rawCw/nb),blocks=[];
  for(let i=0,k=0;i<nb;i++){const dat=cw.slice(k,k+shortLen-deg+(i<nShort?0:1));k+=dat.length;const e=rem(dat);if(i<nShort)dat.push(0);blocks.push(dat.concat(e))}
  const all=[];for(let i=0;i<blocks[0].length;i++)blocks.forEach((b,j)=>{if(i!==shortLen-deg||j>=nShort)all.push(b[i])});
  const size=ver*4+17,M=[...Array(size)].map(()=>Array(size).fill(false)),F=[...Array(size)].map(()=>Array(size).fill(false));
  const setF=(x,y,d)=>{M[y][x]=d;F[y][x]=true};
  for(let i=0;i<size;i++){setF(6,i,i%2===0);setF(i,6,i%2===0)}
  const finder=(cx,cy)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),x=cx+dx,y=cy+dy;if(x>=0&&x<size&&y>=0&&y<size)setF(x,y,d!==2&&d!==4)}};
  finder(3,3);finder(size-4,3);finder(3,size-4);
  if(ver>1){const n=Math.floor(ver/7)+2,step=Math.ceil((ver*4+4)/(n*2-2))*2,pos=[6];for(let p=size-7;pos.length<n;p-=step)pos.splice(1,0,p);
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){if((i===0&&j===0)||(i===0&&j===n-1)||(i===n-1&&j===0))continue;
      for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)setF(pos[i]+dx,pos[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)}}
  const fmt=mask=>{const d=(0<<3)|mask;let r=d;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((d<<10)|r)^0x5412,g=i=>((b>>>i)&1)!==0;
    for(let i=0;i<=5;i++)setF(8,i,g(i));setF(8,7,g(6));setF(8,8,g(7));setF(7,8,g(8));for(let i=9;i<15;i++)setF(14-i,8,g(i));
    for(let i=0;i<8;i++)setF(size-1-i,8,g(i));for(let i=8;i<15;i++)setF(8,size-15+i,g(i));setF(8,size-8,true)};
  fmt(0);
  if(ver>=7){let r=ver;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=(ver<<12)|r;for(let i=0;i<18;i++){const bit=((b>>>i)&1)!==0,a=size-11+i%3,c=Math.floor(i/3);setF(a,c,bit);setF(c,a,bit)}}
  let i=0;for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let v=0;v<size;v++)for(let j=0;j<2;j++){const x=right-j,up=((right+1)&2)===0,y=up?size-1-v:v;
    if(!F[y][x]&&i<all.length*8){M[y][x]=((all[i>>>3]>>>(7-(i&7)))&1)!==0;i++}}}
  const cond=[(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,(x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
  const apply=m=>{for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!F[y][x]&&cond[m](x,y))M[y][x]=!M[y][x]};
  const penalty=()=>{let p=0,dark=0;for(let a=0;a<2;a++)for(let u=0;u<size;u++){let run=1;for(let v=1;v<size;v++){const c=a?M[v][u]:M[u][v],pc=a?M[v-1][u]:M[u][v-1];if(c===pc){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}}
    for(let y=0;y<size-1;y++)for(let x=0;x<size-1;x++){const c=M[y][x];if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1])p+=3}
    M.forEach(r=>r.forEach(c=>{if(c)dark++}));p+=Math.floor(Math.abs(dark*20-size*size*10)/(size*size))*10;return p};
  let best=0,bp=Infinity;for(let m=0;m<8;m++){apply(m);fmt(m);const p=penalty();if(p<bp){bp=p;best=m}apply(m)}
  apply(best);fmt(best);return M;
}

function diaryLink(r){const u=(S.diaryUrl||'').trim();if(!u||!r||isQuick(r))return '';return u+(u.includes('?')?'&':'?')+'id='+encodeURIComponent(r.id)}
function qrSVG(text,px){const M=qrMatrix(text),n=M.length,q=4,N=n+2*q;let d='';M.forEach((row,y)=>{let x=0;while(x<n){if(row[x]){let e=x;while(e<n&&row[e])e++;d+=`M${x+q} ${y+q}h${e-x}v1h-${e-x}z`;x=e}else x++}});
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}" width="${px}" height="${px}" shape-rendering="crispEdges"><rect width="${N}" height="${N}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}
