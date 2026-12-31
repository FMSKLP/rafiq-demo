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
function insulinHTML(r){
  const st=insState(r);
  const L=txLock(r);
  const sel=(f,arr)=>{if(L&&f==='basal')arr=arr.filter(k=>L.basals.includes(k));return arr.length===1?`<b>${esc(DRUG[arr[0]].l)}</b>`:`<select class="inp" style="width:auto;min-width:220px" data-ins="${f}" aria-label="${f}">${arr.map(k=>`<option value="${k}" ${st[f]===k?'selected':''}>${esc(DRUG[k].l)}</option>`).join('')}</select>`};
  const doses=(k,slots)=>`<div class="seg" style="gap:12px">${slots.map(([s,l])=>`<label class="fld" style="gap:3px"><span class="lbl">${l}</span><span><input class="mi mono" data-med="${k}|${s}" inputmode="decimal" value="${esc((r.meds[k]||{})[s]??'')}" aria-label="${esc(DRUG[k].l)} ${l}"> <span class="hint">u</span></span></label>`).join('')}</div>`;
  const BAS=[['m','Morning'],['e','Evening / pre-dinner'],['b','Bedtime']],MEAL=[['m','Breakfast'],['l','Lunch'],['e','Dinner']];
  const row=(title,hint,f,arr,slots)=>`<div class="pad" style="border-top:1px solid var(--line);display:flex;flex-direction:column;gap:8px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b style="min-width:120px">${title}</b>${sel(f,arr)}<span class="hint">${hint}</span></div>${doses(st[f],slots)}</div>`;
  let body='';
  if(st.reg==='basal')body=row('Basal insulin','Once daily, or twice daily for NPH/detemir','basal',INS_BASAL,BAS);
  if(st.reg==='bplus')body=row('Basal insulin','','basal',INS_BASAL,BAS)+row('Prandial insulin','One injection, usually with the largest meal','bolus',INS_BOLUS,MEAL);
  if(st.reg==='bb')body=row('Basal insulin','','basal',INS_BASAL,BAS)+row('Prandial insulin','With 2–3 meals','bolus',INS_BOLUS,MEAL);
  if(st.reg==='premix')body=row('Premixed insulin','OD, BD or TDS (NovoMix)','premix',INS_PREMIX,MEAL);
  if(L&&!L.showI)return '';
  if(L&&L.pumpy)return `<section class="sec"><header><h2>Insulin (before Ramadan)</h2></header><div class="pad"><div class="callout warn"><span>!</span><span>${esc(TX_INS.find(x=>x[0]===L.p.ins)[1])}: outside the KK formulary rules. IDF: basal rate −20–40% in the last 3–4 h of the fast, +0–30% after iftar; adjust with the managing specialist.</span></div></div></section>`;
  const regCtl=L?`<span class="pill acc">${esc(INS_REG.find(x=>x[0]===st.reg)[1])}${L.p.ins==='pmx1'?' · once daily':L.p.ins==='pmx2'?' · 2–3 times daily':''}</span><span class="hint">from Risk calculator</span>`:`<select class="inp" style="width:auto" data-ins="reg" aria-label="Insulin regimen">${INS_REG.map(([k,l])=>`<option value="${k}" ${st.reg===k?'selected':''}>${l}</option>`).join('')}</select>`;
  return `<section class="sec"><header><h2>Insulin (before Ramadan)</h2><div class="r">${regCtl}</div></header>
   ${body||'<div class="pad hint" style="border-top:1px solid var(--line)">Choose the insulin regimen to enter doses.</div>'}</section>`;
}
function titrationHTML(){return `<section class="sec"><header><h2>Insulin titration every 3 days (on patient card)</h2></header><div class="tbl"><table class="t"><thead><tr><th>Fasting / pre-iftar / pre-sahur glucose</th><th>Change</th></tr></thead><tbody>
  <tr><td>Below 3.9 mmol/L or symptoms</td><td><b>−4 units</b></td></tr><tr><td>Below 5.0</td><td><b>−2 units</b></td></tr><tr><td>5.0–7.0</td><td>No change</td></tr><tr><td>Above 7.0</td><td><b>+2 units</b></td></tr><tr><td>Above 16.7</td><td><b>+4 units</b></td></tr></tbody></table></div>
  <div class="pad note" style="border-top:1px solid var(--line)">Basal: use the pre-iftar reading to adjust the sahur dose and the pre-sahur/fasting reading to adjust the iftar dose. Premixed: adjust the iftar dose. IDF Figs 4–5.</div></section>`}

function eduHTML(r){
  const K=kcalTarget(r),d=darScore(r);
  const box=(k,l)=>`<label class="check"><input type="checkbox" data-edu="${k}" ${r.edu[k]?'checked':''}> ${l}</label>`;
  return `<section class="sec"><header><h2>1 · Ramadan nutrition plan</h2><div class="r">${box('nutri','Explained')}</div></header>
   <div class="pad" style="display:flex;gap:18px;flex-wrap:wrap;align-items:flex-end;border-bottom:1px solid var(--line)">
    <div class="fld"><span class="lbl">Goal</span><div class="seg">${[['maintain','Maintain weight'],['reduce','Lose weight']].map(([k,l])=>`<button class="opt" data-setk="goal|${k}" aria-pressed="${K.goal===k}">${l}</button>`).join('')}</div></div>
    <div><div class="hint">Daily target ${K.bmi?`(BMI ${Math.round(K.bmi*10)/10})`:''}</div><div class="mono" style="font-size:26px;font-weight:700">${K.k} kcal</div></div>
    <span class="hint">IDF-DAR ch 8 Table 1${!r.sex?' · enter sex on Enrolment':''}</span></div>
   <div class="tbl"><table class="t"><thead><tr><th>Meal</th><th>Share</th><th>kcal</th><th>Carbohydrate exchanges (15 g each)</th></tr></thead><tbody>${SPLIT.map(s=>`<tr><td><b>${s[0]}</b> <span class="hint">${s[1]}</span></td><td class="mono">${Math.round(s[2]*100)}%</td><td class="mono">${Math.round(K.k*s[2]/10)*10}</td><td class="mono">${s[3]}</td></tr>`).join('')}</tbody></table></div>
   <div class="bi" style="border-top:1px solid var(--line)"><div><h3>English</h3><ul>${NUTRI.en.map(x=>`<li>${x}</li>`).join('')}</ul></div><div><h3>Bahasa Melayu</h3><ul>${NUTRI.bm.map(x=>`<li>${x}</li>`).join('')}</ul></div></div></section>
  <section class="sec"><header><h2>2 · Physical activity</h2><div class="r">${box('act','Explained')}</div></header>
   ${darPts(r,'labour')>=2?'<div class="pad" style="padding-bottom:0"><div class="callout warn"><span>!</span><span>Moderate or high physical labour: discuss work hours, extra glucose checks at midday and before iftar, and breaking the fast if symptomatic.</span></div></div>':''}
   <div class="bi"><div><h3>English</h3><ul>${ACT.en.map(x=>`<li>${x}</li>`).join('')}</ul></div><div><h3>Bahasa Melayu</h3><ul>${ACT.bm.map(x=>`<li>${x}</li>`).join('')}</ul></div></div></section>
  <section class="sec"><header><h2>3 · When to break the fast</h2><div class="r">${box('bf','Explained')}</div></header>
   <div class="bi"><div><h3>English</h3><ul>${BF.en.map(x=>`<li>${x}</li>`).join('')}</ul></div><div><h3>Bahasa Melayu</h3><ul>${BF.bm.map(x=>`<li>${x}</li>`).join('')}</ul></div></div></section>
  <section class="sec"><header><h2>4 · Hypoglycaemia: recognise and treat</h2><div class="r">${box('hypo','Explained')}</div></header>
   <div class="bi"><div><h3>English</h3><ul>${HYPO.en.map(x=>`<li>${x}</li>`).join('')}</ul></div><div><h3>Bahasa Melayu</h3><ul>${HYPO.bm.map(x=>`<li>${x}</li>`).join('')}</ul></div></div></section>
  <section class="sec"><header><h2>5 · Glucose monitoring</h2><div class="r">${box('smbg','Explained')}</div></header>
   <div class="pad"><b>${onHypoDrug(r)||d.cat!=='low'?'Check at least: before sahur, midday, before iftar and 2 h after iftar, plus whenever unwell.':'Check before sahur and before iftar a few days a week, plus whenever unwell.'}</b>
   <div class="hint" style="margin-top:4px">${onHypoDrug(r)?'On insulin or sulphonylurea: more frequent checks per IDF. Confirm glucometer and strips are available.':'Not on insulin or sulphonylurea.'}</div></div></section>
  <section class="sec"><header><h2>6 · Sick days and follow-up</h2><div class="r">${box('sick','Explained')}</div></header>
   <div class="bi"><div><h3>English</h3><ul>${SICK.en.map(x=>`<li>${x}</li>`).join('')}</ul></div><div><h3>Bahasa Melayu</h3><ul>${SICK.bm.map(x=>`<li>${x}</li>`).join('')}</ul></div></div></section>`}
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

function ctlHTML(r){return `<section class="sec"><header><h2>Usual-care advice given (control)</h2></header>
  <div class="pad"><p class="hint" style="margin-top:0">Record what the treating doctor advised without the tool: any medication changes and general advice. This lets you compare regimen changes between arms.</p>
  <div class="grid" style="padding:0">${fld('Medication changes advised','ctlPlan',{ta:1,full:1,ph:'e.g. Gliclazide MR 60 mg moved to iftar; Mixtard 30 u pagi→berbuka, 20 u malam→sahur 14 u'})}
  ${fld('Any regimen change made?','ctlChange',{seg:['Yes','No']})}${fld('General Ramadan advice given?','ctlAdvice',{seg:['Yes','No']})}${fld('Glucose diary given?','ctlDiary',{seg:['Yes','No'],hint:'Per protocol both arms receive the same diary for outcome recording.'})}</div></div></section>`}

function cardHTML(r){
  const P=plan(r),d=darScore(r),C=CAT[d.cat];
  return `<section class="sec"><header><h2>Patient plan and glucose diary (Malay / English)</h2></header>
    <div class="pad acts" style="border-top:1px solid var(--line)"><button class="btn pri" data-act="viewcard">See the patient plan and diary</button>
  <label class="check" style="margin-left:auto"><input type="checkbox" data-edu="card" ${r.edu.card?'checked':''}> Card and diary given</label></div></section>
  ${!d.complete?'<div class="callout warn"><span>!</span><span>The DAR score is incomplete. The card will show the risk as “not assessed”.</span></div>':''}
  ${!P.length&&!r.dietOnly?'<div class="callout warn" style="margin-top:8px"><span>!</span><span>No medicines entered on step 3.</span></div>':''}
  <section class="sec" style="margin-top:14px"><header><h2>Try the glucose diary</h2></header><div class="pad"><label class="lbl" for="dgl">Enter a fasting glucose reading (mmol/L)</label><br><input class="inp mono" id="dgl" type="number" inputmode="decimal" step="0.1" min="1" max="35" style="max-width:160px;font-size:18px;margin:6px 0 10px" placeholder="e.g. 3.6"><div id="dgr" class="hint" aria-live="polite">In the clinic, patients open this diary on their phone from a QR code.</div></div></section>`}

function outHTML(r){const o=r.out||(r.out={wk:[{},{},{},{}]});if(!o.wk)o.wk=[{},{},{},{}];
  const yn=(key,l)=>fld(l,key,{seg:['Yes','No']});
  const wkRow=(q,l)=>`<span>${l}</span>${o.wk.map((w,i)=>`<div class="seg">${['Y','N'].map(x=>`<button class="opt" style="padding:4px 9px" data-wk="${i}|${q}|${x}" aria-pressed="${w[q]===x}">${x}</button>`).join('')}</div>`).join('')}`;
  const dbox=o.diaryImported?`<div class="callout info" style="margin-bottom:14px"><span>ⓘ</span><span>Digital diary imported ${fmtD(o.diaryImported)}: ${esc(o.diaryDays||0)} days with entries, ${esc(o.hypoN||0)} readings below ${S.lowT||3.9}, ${esc(o.diarySymp||0)} days with low-sugar symptoms, ${esc(o.hyperN||0)} readings above 16.6, ${esc(o.brokeN||0)} days fast broken${o.diaryLowest?`, lowest ${esc(o.diaryLowest)} mmol/L`:''}.</span></div>`:(diaryLink(r)?`<div class="callout info" style="margin-bottom:14px"><span>ⓘ</span><span>Personal diary link: <span class="mono" style="word-break:break-all">${esc(diaryLink(r))}</span>. After Ramadan, use Data → Import diary summary.</span></div>`:'');
  return `${dbox}<section class="sec"><header><h2>Weekly check-in during Ramadan</h2><div class="r"><span class="hint">Staff nurse / DE, same 4 questions both arms</span></div></header>
   <div class="pad"><div class="wk"><span class="h"></span>${[1,2,3,4].map(n=>`<span class="h">Week ${n}</span>`).join('')}
   ${wkRow('reached','Reached?')}${wkRow('hypo','Low sugar?')}${wkRow('hyper','High sugar?')}${wkRow('broke','Broke fast?')}${wkRow('hosp','Hospital / ED?')}</div></div></section>
  <section class="sec"><header><h2>Post-Ramadan visit</h2><div class="r"><span class="hint">Within 4–6 weeks after Hari Raya</span></div></header>
   <div class="grid">${fld('Visit date','out.visit',{t:'date'})}${yn('out.diary','Glucose diary returned?')}${fld('Days fasted (of 29–30)','out.days',{t:'number',step:'1'})}
   ${yn('out.hypoAny','Any hypoglycaemia (SMBG <3.9 or symptoms)?')}${fld('Number of hypoglycaemia episodes','out.hypoN',{t:'number',step:'1'})}${yn('out.severe','Severe hypoglycaemia (needed help / hospital)?')}
   ${fld('Episodes of glucose >16.6','out.hyperN',{t:'number',step:'1'})}${fld('Days fast broken because of diabetes','out.brokeN',{t:'number',step:'1'})}${yn('out.dka','DKA / HHS?')}
   ${yn('out.ed','ED visit during Ramadan?')}${yn('out.adm','Hospital admission?')}${fld('Fasted at all?','out.fasted',{seg:['Yes','No']})}
   ${fld('Post-Ramadan HbA1c (%)','out.a1c',{t:'number',step:'0.1',hint:num(r.out.a1c)!=null&&num(r.a1c)!=null?`Change ${(num(r.out.a1c)-num(r.a1c)>0?'+':'')}${fmtN(num(r.out.a1c)-num(r.a1c))}%`:''})}${fld('Post-Ramadan weight (kg)','out.wt',{t:'number',step:'0.1',hint:num(r.out.wt)!=null&&num(r.wt)!=null?`Change ${(num(r.out.wt)-num(r.wt)>0?'+':'')}${fmtN(num(r.out.wt)-num(r.wt))} kg`:''})}${fld('Regimen restored to usual?','out.restored',{seg:['Yes','No']})}
   ${fld('Other adverse events / notes','out.notes',{ta:1,full:1})}</div></section>`}

/* ---------- overview ---------- */
function overviewHTML(){
  const all=[...RECS.values()],arms=[['Intervention',all.filter(r=>!isCtl(r)),'var(--accent)'],['Control',all.filter(isCtl),'var(--ctl)']];
  const hasOut=r=>r.out&&(r.out.visit||r.out.diary==='Yes');const pctOf=(arr,f)=>{const d=arr.filter(hasOut);if(!d.length)return null;return{n:d.filter(f).length,d:d.length,p:d.filter(f).length/d.length*100}};
  const bar=(l,v,c)=>`<div class="hbar"><span>${l}</span><span class="tr"><i style="width:${v?v.p:0}%;background:${c}"></i></span><span class="mono">${v?`${Math.round(v.p)}%`:'—'}</span></div>`;
  const mean=(arr,f)=>{const v=arr.map(f).filter(x=>x!=null);return v.length?{m:v.reduce((a,b)=>a+b,0)/v.length,n:v.length}:null};
  const card=([nm,arr,c])=>{const cats={low:0,mod:0,high:0,inc:0};arr.forEach(r=>{const d=darScore(r);d.complete?cats[d.cat]++:cats.inc++});
    const dA=mean(arr,r=>r.out&&num(r.out.a1c)!=null&&num(r.a1c)!=null?num(r.out.a1c)-num(r.a1c):null),sc=mean(arr,r=>darScore(r).complete?darScore(r).s:null);
    const o=[['Any hypo',r=>r.out.hypoAny==='Yes'],['Severe hypo',r=>r.out.severe==='Yes'],['Broke fast (DM)',r=>num(r.out.brokeN)>0],['Hyper >16.6',r=>num(r.out.hyperN)>0],['ED / admission',r=>r.out.ed==='Yes'||r.out.adm==='Yes'],['DKA / HHS',r=>r.out.dka==='Yes']];
    const done=arr.filter(hasOut).length;
    return `<section class="sec"><header><h2 style="color:${c}">${nm}</h2><div class="r"><span class="pill mut">${arr.length} enrolled · ${done} with outcomes</span></div></header><div class="pad">
      <div class="lbl" style="margin-bottom:4px">Baseline DAR risk</div>
      ${[['low','Low'],['mod','Moderate'],['high','High'],['inc','Incomplete']].map(([k,l])=>`<div class="hbar"><span>${l}</span><span class="tr"><i style="width:${arr.length?cats[k]/arr.length*100:0}%;background:var(--${k==='low'?'ok':k==='mod'?'warn':k==='high'?'danger':'line'})"></i></span><span class="mono">${cats[k]}</span></div>`).join('')}
      <div class="kv" style="margin:8px 0 12px"><span>Mean DAR score</span><span class="mono">${sc?fmtN(sc.m):'—'}</span><span>Mean HbA1c change</span><span class="mono">${dA?`${dA.m>0?'+':''}${fmtN(dA.m)}% (n=${dA.n})`:'—'}</span></div>
      <div class="lbl" style="margin-bottom:4px">Ramadan outcomes (% of those with diary data or a post-Ramadan visit)</div>${o.map(([l,f])=>bar(l,pctOf(arr,f),c)).join('')}</div></section>`};
  return `<div class="chead"><div class="grow"><h1>Study overview</h1><div class="sub">Live summary of all enrolled patients. Tables can be copied into Word or Excel; run the final analysis from the CSV export (Data).</div></div><div class="acts"><button class="btn pri" data-act="pdfrep">Export PDF report</button><button class="btn" data-act="csv">Export CSV</button></div></div>
   ${diaryPanelHTML()}${abstractHTML()}<div class="ov-grid">${arms.map(card).join('')}</div>${statsHTML()}`}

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

