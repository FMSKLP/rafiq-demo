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
/* ================= minimal PDF writer (Helvetica, WinAnsi) – no external library ================= */
const HW={H:[278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584, 761, 556, 761, 222, 556, 333, 1000, 556, 556, 333, 1000, 667, 333, 1000, 761, 611, 761, 761, 222, 222, 333, 333, 350, 556, 1000, 333, 1000, 500, 333, 944, 761, 500, 667, 278, 333, 556, 556, 556, 556, 260, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 556, 537, 278, 333, 333, 365, 556, 834, 834, 834, 611, 667, 667, 667, 667, 667, 667, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 500, 556, 556, 556, 556, 278, 278, 278, 278, 556, 556, 556, 556, 556, 556, 556, 584, 611, 556, 556, 556, 556, 500, 556, 500],B:[278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584, 761, 556, 761, 278, 556, 500, 1000, 556, 556, 333, 1000, 667, 333, 1000, 761, 611, 761, 761, 278, 278, 500, 500, 350, 556, 1000, 333, 1000, 556, 333, 944, 761, 500, 667, 278, 333, 556, 556, 556, 556, 280, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 611, 556, 278, 333, 333, 365, 556, 834, 834, 834, 611, 722, 722, 722, 722, 722, 722, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 556, 556, 556, 556, 556, 278, 278, 278, 278, 611, 611, 611, 611, 611, 611, 611, 584, 611, 611, 611, 611, 611, 556, 611, 556],I:[278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584, 761, 556, 761, 222, 556, 333, 1000, 556, 556, 333, 1000, 667, 333, 1000, 761, 611, 761, 761, 222, 222, 333, 333, 350, 556, 1000, 333, 1000, 500, 333, 944, 761, 500, 667, 278, 333, 556, 556, 556, 556, 260, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 556, 537, 278, 333, 333, 365, 556, 834, 834, 834, 611, 667, 667, 667, 667, 667, 667, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 500, 556, 556, 556, 556, 278, 278, 278, 278, 556, 556, 556, 556, 556, 556, 556, 584, 611, 556, 556, 556, 556, 500, 556, 500]};
const CP={0x20AC:128,0x201A:130,0x0192:131,0x201E:132,0x2026:133,0x2020:134,0x2021:135,0x02C6:136,0x2030:137,0x0160:138,0x2039:139,0x0152:140,0x017D:142,0x2018:145,0x2019:146,0x201C:147,0x201D:148,0x2022:149,0x2013:150,0x2014:151,0x02DC:152,0x2122:153,0x0161:154,0x203A:155,0x0153:156,0x017E:158,0x0178:159};
function pdfTxt(s){return String(s??'').replace(/<\/?[a-z][^>]*>/gi,'').replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/→/g,'->').replace(/≈/g,'~').replace(/×/g,'x').replace(/−/g,'-').replace(/ /g,' ')}
function cpCode(ch){const c=ch.codePointAt(0);if(c<128)return c;if(CP[c])return CP[c];if(c>=160&&c<=255)return c;return 63}
class MiniPDF{
  constructor(){this.W=595.28;this.H=841.89;this.pages=[];this.addPage()}
  addPage(){this.cur=[];this.pages.push(this.cur);this.annots=this.annots||[];this.annots.push([])}
  link(x,y,w,h,url){this.annots[this.pages.indexOf(this.cur)].push(`<< /Type /Annot /Subtype /Link /Rect [${x.toFixed(2)} ${(this.H-y-h).toFixed(2)} ${(x+w).toFixed(2)} ${(this.H-y).toFixed(2)}] /Border [0 0 0] /A << /S /URI /URI (${this.enc(url)}) >> >>`)}
  qr(text,x,y,size){const M=qrMatrix(text),n=M.length,u=size/(n+8);this.rect(x,y,size,size,{fill:[255,255,255]});let ops='0 0 0 rg ';M.forEach((row,r)=>{let c=0;while(c<n){if(row[c]){let e=c;while(e<n&&row[e])e++;ops+=`${(x+(c+4)*u).toFixed(2)} ${(this.H-y-(r+5)*u).toFixed(2)} ${((e-c)*u).toFixed(2)} ${u.toFixed(2)} re `;c=e}else c++}});this.cur.push(ops+'f');this.link(x,y,size,size,text)}
  width(s,f='H',size=10){let w=0;for(const ch of pdfTxt(s)){const c=cpCode(ch);w+=(c>=32?HW[f][c-32]:556)||556}return w*size/1000}
  wrap(s,f,size,maxW){const out=[];for(const para of pdfTxt(s).split('\n')){let line='';for(const word of para.split(/\s+/).filter(Boolean)){const t=line?line+' '+word:word;if(this.width(t,f,size)<=maxW||!line)line=t;else{out.push(line);line=word}}out.push(line)}return out}
  enc(s){let o='';for(const ch of pdfTxt(s)){const c=cpCode(ch);if(c===40||c===41||c===92)o+='\\'+String.fromCharCode(c);else if(c<32||c>126)o+='\\'+c.toString(8).padStart(3,'0');else o+=String.fromCharCode(c)}return o}
  rgb(c){return c.map(v=>(v/255).toFixed(3)).join(' ')}
  text(s,x,y,o={}){const f=o.font||'H',sz=o.size||10,c=o.color||[20,24,32];let xx=x;if(o.align==='right')xx=x-this.width(s,f,sz);if(o.align==='center')xx=x-this.width(s,f,sz)/2;
    this.cur.push(`BT /F${f} ${sz} Tf ${this.rgb(c)} rg ${xx.toFixed(2)} ${(this.H-y).toFixed(2)} Td (${this.enc(s)}) Tj ET`)}
  rect(x,y,w,h,o={}){let s='';if(o.fill)s+=`${this.rgb(o.fill)} rg `;if(o.stroke)s+=`${this.rgb(o.stroke)} RG ${o.lw||0.6} w `;s+=`${x.toFixed(2)} ${(this.H-y-h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re ${o.fill&&o.stroke?'B':o.fill?'f':'S'}`;this.cur.push(s)}
  line(x1,y1,x2,y2,c=[154,163,178],lw=0.6){this.cur.push(`${this.rgb(c)} RG ${lw} w ${x1.toFixed(2)} ${(this.H-y1).toFixed(2)} m ${x2.toFixed(2)} ${(this.H-y2).toFixed(2)} l S`)}
  output(){const objs=[],add=s=>{objs.push(s);return objs.length};
    const fonts={H:'Helvetica',B:'Helvetica-Bold',I:'Helvetica-Oblique'},fid={};
    add('');add('');
    for(const k in fonts)fid[k]=add(`<< /Type /Font /Subtype /Type1 /BaseFont /${fonts[k]} /Encoding /WinAnsiEncoding >>`);
    const kids=[];this.pages.forEach((p,pi)=>{const st=p.join('\n');const cid=add(`<< /Length ${st.length} >>\nstream\n${st}\nendstream`);const an=(this.annots[pi]||[]).map(a=>add(a));
      kids.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${this.W} ${this.H}] /Resources << /Font << /FH ${fid.H} 0 R /FB ${fid.B} 0 R /FI ${fid.I} 0 R >> >> /Contents ${cid} 0 R${an.length?` /Annots [${an.map(a=>a+' 0 R').join(' ')}]`:''} >>`))});
    objs[0]='<< /Type /Catalog /Pages 2 0 R >>';objs[1]=`<< /Type /Pages /Kids [${kids.map(k=>k+' 0 R').join(' ')}] /Count ${kids.length} >>`;
    let out='%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';const offs=[];objs.forEach((o,i)=>{offs.push(out.length);out+=`${i+1} 0 obj\n${o}\nendobj\n`});
    const x=out.length;out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+offs.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${objs.length+1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
    const b=new Uint8Array(out.length);for(let i=0;i<out.length;i++)b[i]=out.charCodeAt(i)&255;return b}
}
function cardPDF(r){
  const P=plan(r),K=kcalTarget(r),d=darScore(r),C=d.complete?CAT[d.cat]:null,nm=printName.trim();
  const pdf=new MiniPDF(),M=40,CW=pdf.W-2*M,BOT=pdf.H-34,INK=[20,24,32],GREY=[90,98,114],BLUE=[29,95,166],RED=[179,38,30];
  let y=44;
  const need=h=>{if(y+h>BOT){pdf.addPage();y=44}};
  const para=(s,o={})=>{const f=o.font||'H',sz=o.size||10,lh=sz*1.3,x=o.x??M,w=o.w??CW;for(const ln of pdf.wrap(s,f,sz,w)){if(!o.dry){need(lh);pdf.text(ln,x,y+sz,{font:f,size:sz,color:o.color||INK})}y+=lh}};
  const head=(bm,en,o={})=>{const x=o.x??M,w=o.w??CW;if(!o.dry){need(22);pdf.text(bm,x,y+11,{font:'B',size:11,color:BLUE});pdf.text(' / '+en,x+pdf.width(bm,'B',11),y+11,{font:'I',size:10,color:GREY});pdf.line(x,y+15,x+w,y+15,BLUE,1.2)}y+=21};
  const bul=(items,o={})=>{const sz=o.size||9.5,lh=sz*1.28,x=o.x??M,w=o.w??CW;for(const it of items){const lines=pdf.wrap(it,o.font||'H',sz,w-10);if(!o.dry){need(lines.length*lh);pdf.text('•',x+1,y+sz,{size:sz,color:o.color||INK});lines.forEach((l,i)=>pdf.text(l,x+10,y+sz+i*lh,{font:o.font||'H',size:sz,color:o.color||INK}))}y+=lines.length*lh+1}};
  const table=(cols,rows,o={})=>{const x0=o.x??M,sz=o.size||9,lh=sz*1.25,pad=4;
    const cellLines=(cell,w)=>[].concat(cell).flatMap(c=>{const t=typeof c==='string'?{t:c}:c;return pdf.wrap(t.t,t.f||'H',sz,w-2*pad).map(l=>({l,f:t.f||'H',c:t.c||INK}))});
    const drawRow=(cells,isHead)=>{const ls=cells.map((c,i)=>cellLines(isHead?{t:c,f:'B'}:c,cols[i].w));const h0=Math.max(...ls.map(l=>l.length))*lh+2*pad;const H=Math.max(h0,isHead?0:(o.minH||0));
      if(o.dry){y+=H;return}
      if(y+H>BOT){pdf.addPage();y=44;if(!isHead)drawRow(cols.map(c=>c.h),true)}
      let x=x0;cells.forEach((c,i)=>{pdf.rect(x,y,cols[i].w,H,{fill:isHead?[232,238,247]:null,stroke:[154,163,178],lw:0.5});ls[i].forEach((l,j)=>pdf.text(l.l,x+pad,y+pad+sz+j*lh-1,{font:l.f,size:sz,color:l.c}));x+=cols[i].w});y+=H};
    drawRow(cols.map(c=>c.h),true);rows.forEach(rw=>drawRow(rw,false))};
  pdf.text('Pelan Puasa Ramadan – Diabetes',M,y+16,{font:'B',size:17});pdf.text('Ramadan Fasting Plan – Diabetes',M,y+31,{font:'I',size:10.5,color:GREY});
  pdf.text(S.clinic,pdf.W-M,y+12,{font:'B',size:10.5,align:'right'});let ry=y+25;
  if(nm){pdf.text('Nama / Name: '+nm,pdf.W-M,ry,{size:10,align:'right'});ry+=13}
  pdf.text(`${isQuick(r)?'':'ID: '+r.id+' · '}${fmtD(today())}`,pdf.W-M,ry,{size:10,align:'right',color:GREY});
  y=Math.max(y+38,ry+6);pdf.line(M,y,pdf.W-M,y,INK,1.4);y+=10;
  {const t1=`Risiko berpuasa: ${riskLine(r,'bm')}`,t2=`Fasting risk: ${riskLine(r,'en')}`;const rl=C?pdf.wrap(C.recBm,'H',9.5,CW-20):[],re=C?pdf.wrap(C.rec,'I',9,CW-20):[];
   const h=16+14+rl.length*12.3+re.length*11.6+8;const fill=C?({ok:[223,242,229],warn:[252,235,210],danger:[251,226,223]})[C.c]:[238,238,238];
   pdf.rect(M,y,CW,h,{fill});pdf.text(t1,M+10,y+16,{font:'B',size:11.5});pdf.text(t2,M+10,y+30,{font:'I',size:10,color:GREY});let yy=y+44;
   rl.forEach(l=>{pdf.text(l,M+10,yy,{size:9.5});yy+=12.3});re.forEach(l=>{pdf.text(l,M+10,yy,{font:'I',size:9,color:GREY});yy+=11.6});y+=h+8}
  head('Ubat semasa Ramadan','Medicines during Ramadan');
  if(P.length)table([{h:'Ubat / Medicine',w:92},{h:'Sebelum / Before',w:100},{h:'Sahur',w:52},{h:'Berbuka / Iftar',w:62},{h:'Nota / Note',w:CW-306}],
     P.map(p=>[{t:p.drug,f:'B'},`${p.before} ${p.u}`,{t:p.sahur?`${p.sahur} ${p.u}`:'–',f:'B'},{t:p.iftar?`${p.iftar} ${p.u}`:'–',f:'B'},[{t:p.noteBm},{t:p.note,f:'I',c:GREY}]]),{size:8.6});
  else para(r.dietOnly||(r.dar.txp&&r.dar.txp.mode==='diet')?'Kawalan diet sahaja / Diet only':'—');
  if(onInsulin(r)){y+=4;para('Laraskan insulin setiap 3 hari ikut gula sebelum berbuka/sahur (adjust every 3 days): <3.9 atau simptom -4 unit; <5.0 -2 unit; 5.0–7.0 tiada perubahan; >7.0 +2 unit; >16.7 +4 unit.',{size:8.5,color:GREY});}
  y+=8;
  {const items=BF.bm.slice(0,4).map((x,i)=>`${pdfTxt(x)} (${pdfTxt(BF.en[i])})`);const y0=y;bul(items,{dry:true,size:9,w:CW-20});const h=y-y0+26;y=y0;need(h);const top=y;
   pdf.rect(M,top,CW,h,{stroke:RED,lw:1.6});pdf.text('BERBUKA SEGERA jika / BREAK THE FAST NOW if:',M+10,top+15,{font:'B',size:10.5,color:RED});y=top+22;bul(items,{size:9,x:M+10,w:CW-20});y=top+h+10}
  const two=(L,R)=>{const w=(CW-16)/2,y0=y;L(true,M,w);const hL=y-y0;y=y0;R(true,M+w+16,w);const hR=y-y0;y=y0;need(Math.max(hL,hR));const top=y;L(false,M,w);const eL=y;y=top;R(false,M+w+16,w);y=Math.max(eL,y)+4};
  two((dry,x,w)=>{head('Gula rendah','Low sugar',{dry,x,w});bul(HYPO.bm,{dry,x,w,size:8.6});bul(HYPO.en,{dry,x,w,size:7.4,font:'I',color:GREY})},
      (dry,x,w)=>{head(`Makanan – ${K.k} kcal`,'Food',{dry,x,w});table([{h:'Waktu / Meal',w:w-80},{h:'%',w:30},{h:'kcal',w:50}],SPLIT.map(s=>[s[1],String(Math.round(s[2]*100)),String(Math.round(K.k*s[2]/10)*10)]),{dry,x,size:8.4});y+=5;bul(NUTRI.bm.slice(1,5),{dry,x,w,size:8.2})});
  two((dry,x,w)=>{head('Aktiviti','Activity',{dry,x,w});para(ACT.bm.slice(0,4).join(' '),{dry,x,w,size:8.2})},(dry,x,w)=>{head('Bila sakit','Sick days',{dry,x,w});para(SICK.bm.join(' '),{dry,x,w,size:8.2})});
  para('Periksa gula: sebelum sahur, tengah hari, sebelum berbuka, 2 jam selepas berbuka dan bila tidak sihat. / Check glucose before sahur, midday, before iftar, 2 h after iftar and when unwell.',{size:8.2});
  para(`Klinik / Clinic: ${S.clinic}${S.phone?' · Tel '+S.phone:''} · Kecemasan / Emergency: 999`,{size:8.4,font:'B'});
  const DL=diaryLink(r);if(DL)para('Diari digital: imbas kod QR di muka surat 2 atau tekan pautan WhatsApp. / Digital diary: scan the QR code on page 2 or tap the WhatsApp link.',{size:8.2,font:'I',color:BLUE});
  pdf.addPage();y=44;
  pdf.text('Diari Gula Ramadan',M,y+16,{font:'B',size:17});pdf.text('Ramadan Glucose Diary – bring to your post-Ramadan visit',M,y+31,{font:'I',size:10.5,color:GREY});
  if(DL){const qs=78;pdf.qr(DL,pdf.W-M-qs,y-4,qs);pdf.text(`${isQuick(r)?'':'ID: '+r.id}${nm?' · '+nm:''}`,pdf.W-M-qs-8,y+14,{size:10,align:'right'});
    pdf.text('Isi secara digital: imbas kod QR',pdf.W-M-qs-8,y+30,{font:'B',size:9,color:BLUE,align:'right'});pdf.text('Fill in online: scan the QR code',pdf.W-M-qs-8,y+42,{font:'I',size:8.5,color:GREY,align:'right'});
    pdf.text('Atau tulis di bawah / Or write below',pdf.W-M-qs-8,y+56,{size:8.5,color:GREY,align:'right'});y+=80}
  else{pdf.text(`${isQuick(r)?'':'ID: '+r.id}${nm?(isQuick(r)?'':' · ')+nm:''}`,pdf.W-M,y+16,{size:10,align:'right'});y+=40}
  pdf.line(M,y,pdf.W-M,y,INK,1.4);y+=8;
  const rest=(CW-94)/6;
  table([{h:'Hari\nDay',w:34},{h:'Tarikh\nDate',w:60},...['Sebelum sahur\nPre-sahur','Tengah hari\nMidday','Sebelum berbuka\nPre-iftar','2 j selepas berbuka\n2 h post-iftar','Gula rendah?\nHypo? Y/N','Berbuka awal?\nBroke fast? Y/N'].map(h=>({h,w:rest}))],
    Array.from({length:30},(_,i)=>[String(i+1),fmtD(addDays(S.ramadanStart,i)),'','','','','','']),{size:8.4,minH:DL?19.5:21});
  y+=6;para('Tarikh ikut jangkaan permulaan Ramadan; ikut pengumuman rasmi. / Dates follow the expected start of Ramadan; follow the official announcement.',{size:8,color:GREY});
  const n=pdf.pages.length;pdf.pages.forEach((pg,i)=>{pdf.cur=pg;pdf.text(`${S.clinic} · Pelan Ramadan · ${fmtD(today())}`,M,pdf.H-18,{size:7.5,color:[122,130,144]});pdf.text(`${i+1}/${n}`,pdf.W-M,pdf.H-18,{size:7.5,color:[122,130,144],align:'right'})});
  return pdf.output();
}
function pdfKit(pdf,o){const K={y:o.top,M:o.M,CW:pdf.W-2*o.M,BOT:o.bot,INK:[20,24,32],GREY:[90,98,114],BLUE:[29,95,166],RED:[179,38,30]};
  K.need=h=>{if(K.y+h>K.BOT){pdf.addPage();K.y=o.top;if(o.onPage)o.onPage()}};
  K.para=(s,p={})=>{const f=p.font||'H',sz=p.size||8,lh=sz*1.28,x=p.x??K.M,w=p.w??K.CW;for(const ln of pdf.wrap(s,f,sz,w)){if(!p.dry){K.need(lh);pdf.text(ln,x,K.y+sz,{font:f,size:sz,color:p.color||K.INK})}K.y+=lh}};
  K.head=(bm,en,p={})=>{const x=p.x??K.M,w=p.w??K.CW,sz=p.size||9;if(!p.dry){K.need(sz*2.4);pdf.text(bm,x,K.y+sz,{font:'B',size:sz,color:K.BLUE});pdf.text(' / '+en,x+pdf.width(bm,'B',sz),K.y+sz,{font:'I',size:sz*0.85,color:K.GREY});pdf.line(x,K.y+sz+3,x+w,K.y+sz+3,K.BLUE,0.9)}K.y+=sz*1.9};
  K.bul=(items,p={})=>{const sz=p.size||7.5,lh=sz*1.26,x=p.x??K.M,w=p.w??K.CW;for(const it of items){const lines=pdf.wrap(it,p.font||'H',sz,w-8);if(!p.dry){K.need(lines.length*lh);pdf.text('•',x+1,K.y+sz,{size:sz,color:p.color||K.INK});lines.forEach((l,i)=>pdf.text(l,x+8,K.y+sz+i*lh,{font:p.font||'H',size:sz,color:p.color||K.INK}))}K.y+=lines.length*lh+0.8}};
  K.table=(cols,rows,p={})=>{const x0=p.x??K.M,sz=p.size||7,lh=sz*1.22,pad=p.pad??3;
    const cellLines=(cell,w)=>[].concat(cell).flatMap(c=>{const t=typeof c==='string'?{t:c}:c;return pdf.wrap(t.t,t.f||'H',t.s||sz,w-2*pad).map(l=>({l,f:t.f||'H',c:t.c||K.INK,s:t.s||sz}))});
    const drawRow=(cells,isHead)=>{const ls=cells.map((c,i)=>cellLines(isHead?{t:c,f:'B',s:p.headSize||sz}:c,cols[i].w));const h0=ls.reduce((m,l)=>Math.max(m,l.reduce((a,b)=>a+b.s*1.22,0)),0)+2*pad;const H=Math.max(h0,isHead?0:(p.minH||0));
      if(p.dry){K.y+=H;return}
      if(K.y+H>K.BOT){pdf.addPage();K.y=o.top;if(o.onPage)o.onPage();if(!isHead)drawRow(cols.map(c=>c.h),true)}
      let x=x0;cells.forEach((c,i)=>{pdf.rect(x,K.y,cols[i].w,H,{fill:isHead?[232,238,247]:null,stroke:[154,163,178],lw:0.4});let yy=K.y+pad;ls[i].forEach(l=>{yy+=l.s*1.22;pdf.text(l.l,x+pad,yy-l.s*0.25,{font:l.f,size:l.s,color:l.c})});x+=cols[i].w});K.y+=H};
    drawRow(cols.map(c=>c.h),true);rows.forEach(rw=>drawRow(rw,false))};
  return K}
function cardPDF_A6(r){
  const P=plan(r),Kc=kcalTarget(r),d=darScore(r),C=d.complete?CAT[d.cat]:null,nm=printName.trim(),DL=diaryLink(r);
  const pdf=new MiniPDF();pdf.W=297.64;pdf.H=420.94;
  const K=pdfKit(pdf,{M:18,top:20,bot:pdf.H-24}),M=K.M,CW=K.CW;
  // header
  pdf.text('Pelan Puasa Ramadan',M,K.y+11,{font:'B',size:12});pdf.text('Ramadan Fasting Plan – Diabetes',M,K.y+21,{font:'I',size:7.2,color:K.GREY});
  pdf.text(S.clinic,pdf.W-M,K.y+8,{font:'B',size:6.6,align:'right'});let ry=K.y+16.5;
  if(nm){pdf.text(nm,pdf.W-M,ry,{size:6.6,align:'right'});ry+=8}
  pdf.text(`${isQuick(r)?'':r.id+' · '}${fmtD(today())}`,pdf.W-M,ry,{size:6.4,align:'right',color:K.GREY});
  K.y=Math.max(K.y+27,ry+4);pdf.line(M,K.y,pdf.W-M,K.y,K.INK,1);K.y+=6;
  // risk
  {const rl=C?pdf.wrap(C.recBm,'H',7,CW-12):[],re=C?pdf.wrap(C.rec,'I',6.4,CW-12):[];const h=12+10+rl.length*8.8+re.length*8.1+5;
   const fill=C?({ok:[223,242,229],warn:[252,235,210],danger:[251,226,223]})[C.c]:[238,238,238];
   pdf.rect(M,K.y,CW,h,{fill});pdf.text('Risiko: '+riskLine(r,'bm'),M+6,K.y+11,{font:'B',size:8.6});pdf.text('Fasting risk: '+riskLine(r,'en'),M+6,K.y+20,{font:'I',size:6.8,color:K.GREY});
   let yy=K.y+30;rl.forEach(l=>{pdf.text(l,M+6,yy,{size:7});yy+=8.8});re.forEach(l=>{pdf.text(l,M+6,yy,{font:'I',size:6.4,color:K.GREY});yy+=8.1});K.y+=h+7}
  // break-fast box
  {const items=BF.bm.slice(0,4).map((x,i)=>`${pdfTxt(x)} (${pdfTxt(BF.en[i])})`);const y0=K.y;K.bul(items,{dry:true,size:6.8,w:CW-12});const h=K.y-y0+19;K.y=y0;K.need(h);const top=K.y;
   pdf.rect(M,top,CW,h,{stroke:K.RED,lw:1.2});pdf.text('BERBUKA SEGERA jika / BREAK THE FAST if:',M+6,top+11,{font:'B',size:7.6,color:K.RED});K.y=top+15;K.bul(items,{size:6.8,x:M+6,w:CW-12});K.y=top+h+7}
  // medicines
  K.head('Ubat semasa Ramadan','Medicines');
  if(P.length)K.table([{h:'Ubat / Medicine',w:78},{h:'Sahur',w:40},{h:'Berbuka / Iftar',w:44},{h:'Nota / Note',w:CW-162}],
     P.map(p=>[[{t:p.drug,f:'B'},{t:'Sebelum: '+p.before+' '+p.u,c:K.GREY,s:5.8}],{t:p.sahur?`${p.sahur} ${p.u}`:'–',f:'B'},{t:p.iftar?`${p.iftar} ${p.u}`:'–',f:'B'},[{t:p.noteBm,s:6.2},{t:p.note,f:'I',c:K.GREY,s:5.6}]]),{size:7,pad:2.5});
  else K.para(r.dietOnly||(r.dar.txp&&r.dar.txp.mode==='diet')?'Kawalan diet sahaja / Diet only':'—');
  if(onInsulin(r)){K.y+=3;K.para('Laraskan insulin setiap 3 hari ikut gula sebelum berbuka/sahur (adjust every 3 days): <3.9 atau simptom -4 unit; <5.0 -2 unit; 5.0–7.0 tiada perubahan; >7.0 +2 unit; >16.7 +4 unit.',{size:6.2,color:K.GREY})}
  K.y+=6;
  // hypo
  K.head('Gula rendah','Low sugar');K.bul(HYPO.bm,{size:6.8});K.para(HYPO.en.join(' '),{size:5.8,font:'I',color:K.GREY});K.y+=5;
  // food
  K.head(`Makanan – ${Kc.k} kcal`,'Food');
  K.table([{h:'Waktu / Meal',w:CW-90},{h:'%',w:30},{h:'kcal',w:60}],SPLIT.map(s=>[s[1],String(Math.round(s[2]*100)),String(Math.round(Kc.k*s[2]/10)*10)]),{size:6.6,pad:2});
  K.y+=4;K.bul(NUTRI.bm.slice(1,5),{size:6.5});K.y+=5;
  K.head('Aktiviti & bila sakit','Activity & sick days');K.para(ACT.bm.slice(1,4).join(' ')+' '+SICK.bm.slice(0,3).join(' '),{size:6.5});K.y+=4;
  K.para('Periksa gula: sebelum sahur, tengah hari, sebelum berbuka, 2 jam selepas berbuka dan bila tidak sihat. / Check glucose before sahur, midday, before iftar, 2 h after iftar and when unwell.',{size:6.5});
  K.y+=3;K.para(`Klinik: ${S.clinic}${S.phone?' · Tel '+S.phone:''} · Kecemasan / Emergency: 999`,{size:6.6,font:'B'});
  if(DL)K.para('Diari digital: imbas kod QR pada halaman diari. / Digital diary: scan the QR code on the diary page.',{size:6.3,font:'I',color:K.BLUE});
  // diary: 2 pages x 15 days
  const cols=[{h:'Hari\nDay',w:18},{h:'Tarikh\nDate',w:38},{h:'Sebelum sahur\nPre-sahur',w:38},{h:'Tengah hari\nMidday',w:38},{h:'Sebelum berbuka\nPre-iftar',w:39},{h:'2 j lepas berbuka\n2 h post-iftar',w:39},{h:'Gula rendah\nHypo Y/N',w:25.8},{h:'Buka awal\nBroke Y/N',w:CW-235.8}];
  for(const part of [0,1]){pdf.addPage();K.y=20;
    pdf.text('Diari Gula Ramadan',M,K.y+11,{font:'B',size:11.5});pdf.text(`Glucose diary · hari / days ${part*15+1}–${part*15+15}`,M,K.y+21,{font:'I',size:7,color:K.GREY});
    let top=K.y;
    if(DL&&part===0){const qs=52;pdf.qr(DL,pdf.W-M-qs,top-6,qs);pdf.text('Isi digital: imbas QR',pdf.W-M-qs-4,top+30,{font:'B',size:6.4,color:K.BLUE,align:'right'});pdf.text('Fill in online: scan',pdf.W-M-qs-4,top+38,{font:'I',size:6,color:K.GREY,align:'right'})}
    pdf.text(`${isQuick(r)?'':r.id}${nm?(isQuick(r)?'':' · ')+nm:''}`,DL&&part===0?pdf.W-M-56:pdf.W-M,top+(DL&&part===0?12:8),{size:6.6,align:'right'});
    K.y=top+(DL&&part===0?50:28);pdf.line(M,K.y,pdf.W-M,K.y,K.INK,1);K.y+=5;
    K.table(cols,Array.from({length:15},(_,i)=>{const n=part*15+i+1;return [String(n),{t:fmtD(addDays(S.ramadanStart,n-1)).slice(0,5),s:6.4},'','','','','','']}),{size:6.6,headSize:5.4,pad:2.2,minH:DL&&part===0?18.5:19.5});
    if(part===1){K.y+=4;K.para('Bawa diari ini semasa lawatan selepas Ramadan. Tarikh ikut jangkaan; ikut pengumuman rasmi. / Bring this to your post-Ramadan visit. Dates are expected; follow the official announcement.',{size:5.8,color:K.GREY})}}
  const n=pdf.pages.length;pdf.pages.forEach((pg,i)=>{pdf.cur=pg;pdf.text(`${S.clinic} · Pelan Ramadan`,M,pdf.H-11,{size:5.4,color:[122,130,144]});pdf.text(`${i+1}/${n}`,pdf.W-M,pdf.H-11,{size:5.4,color:[122,130,144],align:'right'})});
  return pdf.output();
}

function pdfFallback(bytes){const u=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  const s=modal(`<div class="acts" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">Patient card (PDF)</h2><button class="btn" data-close>Close</button></div>
   <p class="hint" style="margin-top:0">This view of Claude blocks file downloads. If the preview below shows a download or print icon, use it. Otherwise copy the card into Word / Google Docs, or open this tool from the saved file on your computer, where the PDF downloads directly.</p>
   <div class="acts" style="margin-bottom:10px"><button class="btn" id="cRich">Copy card for Word / Google Docs</button><button class="btn" id="cWa">Copy WhatsApp message</button></div>
   <iframe title="PDF preview" src="${u}" style="width:100%;height:60vh;border:1px solid var(--line);border-radius:8px;background:#fff"></iframe>`,true);
  s.querySelector('#cRich').onclick=()=>copyRich(cardDoc(cur).replace(/<div class="pb"><\/div>/,'<br><br>'),waText(cur));
  s.querySelector('#cWa').onclick=()=>copy(waText(cur),'WhatsApp message copied');
  s.addEventListener('click',e=>{if(e.target===s||e.target.closest('[data-close]'))setTimeout(()=>URL.revokeObjectURL(u),1000)})}

/* ================= CSV / backup / import ================= */
function csvRows(){
  const head=['study_id','arm','enrol_date','initials','age','sex','dm_type','dx_year','duration_y','hba1c','hba1c_date','egfr','weight','height','intent','decision',
    ...DAR.map(it=>'dar_'+it.k),'dar_total','dar_category','dar_complete',
    'insulin_regimen','on_insulin','on_su','n_drugs',...DRUGS.map(d=>'pre_'+d.k),...DRUGS.map(d=>'ram_'+d.k),'plan_edited',
    'edu_nutri','edu_act','edu_bf','edu_hypo','edu_smbg','edu_sick','card_given','ctl_change','ctl_advice','ctl_diary',
    ...[1,2,3,4].flatMap(n=>['reached','hypo','hyper','broke','hosp'].map(q=>`wk${n}_${q}`)),
    'out_visit','out_diary','out_fasted','out_days','out_hypo_any','out_hypo_n','out_severe','out_hyper_n','out_broke_n','out_dka','out_ed','out_adm','out_hba1c','out_wt','d_hba1c','d_wt','out_restored','diary_days','diary_symptom_days','diary_lowest','diary_imported','consult_min','source','orig_id'];
  const rows=[...RECS.values()].sort((a,b)=>a.id.localeCompare(b.id)).map(r=>{const d=darScore(r),P=plan(r),o=r.out||{},wk=o.wk||[];
    const pre=k=>onDrug(r,k)?SLOTS.map(([s])=>num(r.meds[k][s])||0).join('/'):'';const ram=k=>{if(isCtl(r))return '';const p=P.find(x=>x.k===k);return p?`${p.sahur||0}/${p.iftar||0}`:''};
    const diff=(a,b)=>num(a)!=null&&num(b)!=null?Math.round((num(a)-num(b))*100)/100:'';
    return [r.id,r.arm,r.enrol,r.initials,r.age,r.sex,r.dmType,r.dxYear,durYears(r)??'',r.a1c,r.a1cDate,r.egfr,r.wt,r.ht,r.intent,r.decision,
      ...DAR.map(it=>darPts(r,it.k)??''),d.s,d.complete?d.cat:'',d.complete?1:0,
      insState(r).reg,onInsulin(r)?1:0,onCls(r,'su')?1:0,DRUGS.filter(x=>onDrug(r,x.k)).length,...DRUGS.map(x=>pre(x.k)),...DRUGS.map(x=>ram(x.k)),P.some(p=>p.edited)?1:0,
      ...['nutri','act','bf','hypo','smbg','sick','card'].map(k=>r.edu[k]?1:0),r.ctlChange||'',r.ctlAdvice||'',r.ctlDiary||'',
      ...[0,1,2,3].flatMap(i=>['reached','hypo','hyper','broke','hosp'].map(q=>(wk[i]||{})[q]||'')),
      o.visit||'',o.diary||'',o.fasted||'',o.days||'',o.hypoAny||'',o.hypoN||'',o.severe||'',o.hyperN||'',o.brokeN||'',o.dka||'',o.ed||'',o.adm||'',o.a1c||'',o.wt||'',diff(o.a1c,r.a1c),diff(o.wt,r.wt),o.restored||'',o.diaryDays||'',o.diarySymp||'',o.diaryLowest||'',o.diaryImported||'',isCtl(r)?'':(consultMin(r)??''),r.source||'',r.origId||'']});
  return [head,...rows].map(r=>r.map(v=>{const s=String(v??'');return /[",\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s}).join(',')).join('\n')}
const STANDALONE=!window.claude;
function localDownload(name,data,mime){try{const u=URL.createObjectURL(new Blob([data],{type:mime}));const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return true}catch(e){return false}}
async function saveFile(name,data,mime,fallback){
  if(Store.dl){try{await Store.dl.save({filename:name,data:new Blob([data],{type:mime})});toast('Saved '+name);return true}catch(e){if(e&&e.code==='declined')return false}}
  if(STANDALONE&&localDownload(name,data,mime)){toast('Saved to Downloads: '+name);return true}
  if(fallback){fallback();return false}
  showText(name,'Downloads are not available in this view. Select all, copy and save as '+name+'.',data);return false}
async function copyRich(html,plain){try{if(!window.ClipboardItem)throw 0;await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([plain],{type:'text/plain'})})]);toast('Card copied – paste into Word or Google Docs, then print');}catch(e){copy(plain,'Copied as plain text')}}
function cardFallback(){const html=cardDoc(cur);
  const s=modal(`<div class="acts" style="justify-content:space-between;margin-bottom:6px"><h2 style="margin:0">Print the patient card</h2><button class="btn" data-close>Close</button></div>
   <p class="hint" style="margin-top:0">This view of Claude blocks file downloads. Use one of these instead:</p>
   <div class="acts" style="margin-bottom:10px"><button class="btn pri" id="cRich">Copy card for Word / Google Docs</button><button class="btn" id="cWa">Copy WhatsApp message</button><button class="btn" id="cHtml">Copy HTML (save as .html)</button></div>
   <p class="hint">Word / Google Docs: paste, check the layout, then print on A4. HTML: paste into Notepad, save as <span class="mono">Ramadan_plan_${esc(cur.id)}.html</span>, open in Chrome and print. Opening this tool from the saved file on your computer also allows direct downloads.</p>
   <iframe title="Card preview" style="width:100%;height:55vh;border:1px solid var(--line);border-radius:8px;background:#fff" sandbox></iframe>`,true);
  s.querySelector('iframe').srcdoc=html;
  s.querySelector('#cRich').onclick=()=>copyRich(html.replace(/<div class="pb"><\/div>/,'<br><br>'),waText(cur));
  s.querySelector('#cWa').onclick=()=>copy(waText(cur),'WhatsApp message copied');
  s.querySelector('#cHtml').onclick=()=>copy(html,'HTML copied – paste into Notepad and save as .html')}
function showText(title,hint,txt){const s=modal(`<h2>${esc(title)}</h2><p class="hint">${esc(hint)}</p><pre class="txt">${esc(txt)}</pre><div class="acts"><button class="btn pri" id="cpy">Copy</button><button class="btn" data-close>Close</button></div>`,true);
  s.querySelector('#cpy').onclick=()=>navigator.clipboard.writeText(txt).then(()=>toast('Copied'),()=>toast('Select the text and copy'))}
function copy(txt,msg){navigator.clipboard.writeText(txt).then(()=>toast(msg),()=>showText('Copy text','Select all and copy.',txt))}

function findPatients(j){if(Array.isArray(j)){if(j.some(x=>x&&x.p&&x.meds))return j.filter(x=>x&&x.p);for(const x of j){const f=findPatients(x);if(f)return f}return null}
  if(j&&typeof j==='object'){for(const k of Object.keys(j)){const f=findPatients(j[k]);if(f&&f.length)return f}}return null}
function parseDose(s){ // best effort: "Gliclazide 80 mg BD", "1 g BD", "Insulatard 28 u ON", "Mixtard 20u/10u"
  s=String(s||'').replace(/(mixtard|novomix|humulin|insuman)\s*\d{2}(\/\d{2})?/ig,'$1').replace(/\bU\s?\d{3}\b/ig,'').replace(/glargine\s*300/ig,'glargine');const split=/(\d+(?:\.\d+)?)\s*u?\s*\/\s*(\d+(?:\.\d+)?)/i.exec(s);if(split)return{m:+split[1],e:+split[2]};
  const m=/(\d+(?:\.\d+)?)\s*(mg|g|u|unit|units|iu)?/i.exec(s);if(!m)return null;let v=+m[1];if((m[2]||'').toLowerCase()==='g')v*=1000;
  const f=s.toUpperCase();if(/\bTDS\b|\bTID\b/.test(f))return{m:v,l:v,e:v};if(/\bBD\b|\bBID\b/.test(f))return{m:v,e:v};if(/\bON\b|\bNOCTE\b|\bHS\b|BEDTIME/.test(f))return{b:v};if(/\bOM\b/.test(f))return{m:v};return{m:v}}
function mapImport(p){
  const r=blank('Intervention'),P=p.p||{},vis=[...(p.visits||[]),...(p.labs||[])];
  const lat=k=>vis.filter(v=>num(v[k])!=null&&v.date).sort((a,b)=>b.date.localeCompare(a.date))[0];
  const dob=parseD(P.dob);if(dob){const t=new Date();let a=t.getFullYear()-dob.getFullYear();if(t<new Date(t.getFullYear(),dob.getMonth(),dob.getDate()))a--;r.age=String(a)}
  r.sex=P.sex||'';r.dmType=/Type 1/.test(P.dmType)?'Type 1':/LADA/.test(P.dmType||'')?'LADA':P.dmType&&P.dmType!=='Type 2'?'Other':'Type 2';r.dxYear=P.dxYear||'';
  const A=lat('a1c');if(A){r.a1c=String(A.a1c);r.a1cDate=A.a1cDt||A.date}const E=lat('egfr');if(E)r.egfr=String(E.egfr);
  const W=(p.visits||[]).filter(v=>num(v.wt)).sort((a,b)=>b.date.localeCompare(a.date))[0];if(W)r.wt=String(W.wt);const H=(p.visits||[]).find(v=>num(v.ht));if(H)r.ht=String(H.ht);
  r.initials=String(P.name||'').split(/\s+/).filter(w=>w&&!/^(bin|binti|bt|a\/l|a\/p|b\.|bte)$/i.test(w)).map(w=>w[0].toUpperCase()).join('').slice(0,4);r.rn=P.mrn||'';
  const cm=P.comorb||[],has=c=>cm.some(x=>x.startsWith(c));
  if(has('IHD')||has('CVA')||has('PAD')||has('ASCVD')||has('Heart failure'))r.dar.macro=1;
  r.dar.micro=[has('Neuropathy')&&'Neuropathy',has('Retinopathy')&&'Diabetic retinopathy'].filter(Boolean);
  if(has('Dementia'))r.dar.cog=4;else if(has('Frailty')||has('Bed-bound'))r.dar.cog=null;
  const meds=p.meds||{},notes=[];
  const put=(k,txt)=>{const d=parseDose(txt);if(d){r.meds[k]=d}else notes.push(DRUG[k].l)};
  const M=k=>meds[k]&&meds[k].on?meds[k]:null;
  if(M('metformin')){const x=M('metformin');put(/XR|SR|extended/i.test(x.form||x.dose||'')?'metXR':'metIR',x.dose)}
  if(M('su')){const x=M('su');if(/gliclazide/i.test(x.dose||'')||!x.dose)put('glic',x.dose);else notes.push('Sulphonylurea: '+x.dose)}
  if(M('sglt2')){const x=M('sglt2');put(/empa/i.test(x.dose||'')?'empa':'dapa',x.dose)}
  if(M('dpp4')){const x=M('dpp4');if(/vilda/i.test(x.dose||''))put('vilda',x.dose);else notes.push('DPP-4i not in formulary: '+x.dose)}
  if(M('basal')){const x=M('basal'),t=x.dose||'';put(/toujeo|U300/i.test(t)?'toujeo':/lantus|glargine/i.test(t)?'lantus':/levemir|detemir/i.test(t)?'levemir':'insN',t)}
  if(M('premix')){const x=M('premix');put(/novomix/i.test(x.dose||'')?'novomix':'mixtard',x.dose)}
  if(M('prandial')){const x=M('prandial');put(/novorapid|aspart/i.test(x.dose||'')?'novorapid':'insR',x.dose)}
  if(M('glp1'))notes.push('GLP-1 RA: '+(M('glp1').dose||'')+' (not in calculator formulary; IDF: no change if titrated ≥2–4 weeks before Ramadan)');
  const lv=(p.visits||[]).sort((a,b)=>(b.date||'').localeCompare(a.date||''))[0];if(lv&&num(lv.hypo)>0)notes.push(`Last visit recorded ${lv.hypo} hypoglycaemia episode(s) – set item 5.`);
  r.notes=notes.length?'Imported from DM Clinic. Check: '+notes.join('; '):'Imported from DM Clinic. Check doses.';
  return {r,name:P.name||'',ref:p.ref||''};
}
function openImport(){
  const s=modal(`<h2>Import from FMS DM Clinic</h2><p class="hint">In the DM Clinic page, use <b>Data → Download backup</b>, then choose that file here. The file is read in this browser only. Names are shown to help you pick but are not saved; only initials, age, diagnosis, latest results and medicines are copied.</p>
   <div class="acts"><button class="btn pri" id="pickF">Choose backup file</button><button class="btn" data-close>Close</button></div><div id="impList" style="margin-top:12px"></div>`,true);
  s.querySelector('#pickF').onclick=()=>$('#fileIn').click();if(importPool)renderImport()}
function renderImport(){const box=$('#impList');if(!box)return;const q=(($('#impQ')||{}).value||'').toLowerCase();
  box.innerHTML=`<input class="search" id="impQ" placeholder="Search name or ref" value="${esc(q)}"><div class="rows" style="margin-top:8px;max-height:50vh;overflow:auto">${importPool.filter(p=>!q||[(p.p||{}).name,p.ref].some(x=>(x||'').toLowerCase().includes(q))).filter(p=>p.status!=='Deceased').map((p,i)=>`<div class="row" style="cursor:default"><span class="nm">${esc((p.p||{}).name||'Unnamed')}</span><span class="acts"><button class="btn sm pri" data-imp="${importPool.indexOf(p)}|Intervention">Intervention</button><button class="btn sm" data-imp="${importPool.indexOf(p)}|Control">Control</button></span><span class="meta"><span class="mono">${esc(p.ref||'')}</span><span>${esc((p.p||{}).dmType||'')}</span></span></div>`).join('')||'<div class="empty">No patients found.</div>'}</div>`;
  const qi=$('#impQ');qi.oninput=()=>{const pos=qi.selectionStart;renderImport();const n=$('#impQ');n.focus();n.setSelectionRange(pos,pos)}}

/* ================= digital diary import ================= */
function parseCSV(t){const rows=[];let row=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
  else if(c==='"')q=true;else if(c===','){row.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;row.push(f);rows.push(row);row=[];f=''}else f+=c}
  if(f||row.length){row.push(f);rows.push(row)}return rows.filter(r=>r.some(x=>x.trim()))}
function diaryImport(txt){const rows=parseCSV(txt);if(rows.length<2){toast('No rows in that file');return}
  if(!summaryRows(rows)){toast('This is not the diary Summary tab (columns not found)');return}
  const data=summaryRows(rows);
  const match=data.filter(d=>RECS.has(d.id)),miss=data.filter(d=>!RECS.has(d.id));
  const s=modal(`<h2>Import diary summary</h2><p>${data.length} study IDs in the file: <b>${match.length}</b> match enrolled patients${miss.length?`, ${miss.length} not found (${miss.slice(0,8).map(d=>esc(d.id)).join(', ')}${miss.length>8?'…':''})`:''}.</p>
    <p class="hint">For matched patients this fills: diary returned = Yes, any hypoglycaemia, number of readings below the low threshold, readings above the high threshold, days fast broken, hospital/ED visit (Yes if any), days with entries and lowest reading. It replaces those fields; other outcome fields are kept.</p>
    <div class="acts"><button class="btn pri" id="doImp" ${match.length?'':'disabled'}>Import ${match.length}</button><button class="btn" data-close>Cancel</button></div>`);
  s.querySelector('#doImp').onclick=()=>{flushSave();const n=applyDiary(match,true);s.remove();renderList();renderDetail();toast(`Diary imported for ${n} patient${n===1?'':'s'}`)}}
function summaryRows(rows){if(!rows||rows.length<1)return null;const h=rows[0].map(x=>String(x).trim().toLowerCase()),col=k=>h.findIndex(x=>x.startsWith(k));
  const C={id:col('study id'),days:col('days with entries'),low:col('readings below'),high:col('readings above'),symp:col('days with low-sugar'),broke:col('days fast broken'),hosp:col('hospital'),any:col('any hypo'),lowest:col('lowest'),last:col('last entry')};
  if(C.id<0||C.low<0||C.broke<0)return null;
  return rows.slice(1).filter(r=>String(r[C.id]||'').trim()).map(r=>({id:String(r[C.id]).trim().toUpperCase(),days:num(r[C.days]),low:num(r[C.low]),high:num(r[C.high]),symp:num(r[C.symp]),broke:num(r[C.broke]),hosp:num(r[C.hosp]),any:String(r[C.any]||'').trim(),lowest:num(r[C.lowest]),last:String(r[C.last]||'')}))}
function applyDiary(list,force){let n=0;const keys=['diary','hypoAny','hypoN','hyperN','brokeN','ed','diaryDays','diaryLowest','diarySymp','diaryLast'];
  for(const d of list){if(!RECS.has(d.id))continue;const base=(cur&&cur.id===d.id)?cur:RECS.get(d.id);const r=clone(base);r.out=r.out||{wk:[{},{},{},{}]};const o=r.out,before=JSON.stringify(keys.map(k=>o[k]??''));
    o.diary='Yes';o.hypoAny=(d.any==='Yes'||d.low>0||d.symp>0)?'Yes':'No';o.hypoN=String(d.low??'');o.hyperN=String(d.high??'');o.brokeN=String(d.broke??'');
    if(d.hosp>0)o.ed='Yes';else if(!o.ed)o.ed='No';o.diaryDays=String(d.days??'');o.diaryLowest=d.lowest!=null?String(d.lowest):'';o.diarySymp=String(d.symp??'');o.diaryLast=d.last||'';
    if(!force&&JSON.stringify(keys.map(k=>o[k]??''))===before)continue;
    o.diaryImported=today();r.updatedAt=new Date().toISOString();RECS.set(r.id,r);Store.save(r);if(cur&&cur.id===r.id)cur=clone(r);n++}
  return n}

