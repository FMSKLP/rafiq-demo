/* ================= patient plan: choose a language, preview or save as PDF (demo) ================= */
let planLG=null;const planL=()=>planLG||LG;
/* The browser draws the page (so Tamil and Chinese letters join correctly); the picture is cut at gaps between lines and saved as an A4 PDF. */
async function planPDF(r,X){
  const f=document.createElement('iframe'),W=703,Q=2.5,MM=72/25.4,PW=595.28,PH=841.89,M=12*MM,CW=PW-2*M,CH=PH-2*M-12;
  f.setAttribute('aria-hidden','true');f.tabIndex=-1;f.style.cssText=`position:absolute;left:-9999px;top:0;width:${W}px;height:1400px;border:0`;
  try{
    await new Promise((ok,no)=>{f.onload=ok;f.onerror=no;f.srcdoc=cardDoc(r,X).replace('</style>','body{max-width:none!important;margin:0!important;padding:0!important;background:#fff}</style>');document.body.appendChild(f)});
    const d=f.contentDocument;if(d.fonts)await d.fonts.ready;
    const pb=d.querySelector('.pb'),H=Math.ceil(d.body.scrollHeight)+4,full=CH/CW*W;f.style.height=H+'px';
    const cuts=new Set(),brk=pb.getBoundingClientRect().top;
    d.querySelectorAll('body>*,tr,li,.two h2').forEach(e=>{const b=e.getBoundingClientRect();if(b.height)cuts.add(Math.ceil(e.matches('h2')?b.top-6:b.bottom+1))});
    const inside=[...d.querySelectorAll('h1,h2,p,li,tr,.box,.hd')].map(e=>e.getBoundingClientRect());
    const safe=[...cuts].filter(y=>!inside.some(b=>b.top<y-1.5&&b.bottom>y+1.5)).sort((a,b)=>a-b);
    const blk=[...d.querySelectorAll('body>*')].map(e=>Math.ceil(e.getBoundingClientRect().bottom+1)),cv=await html2canvas(d.body,{scale:Q,width:W,height:H,windowWidth:W,windowHeight:H,backgroundColor:'#ffffff',logging:false});
    const pages=[],part=(a,z)=>{let y=a;while(z-y>4){let e=z;if(z-y>full*1.2){const ok=s=>s>y+full*.45&&s<=y+full,k=blk.filter(ok),c=k.length?k:safe.filter(ok);e=c.length?c[c.length-1]:y+full}pages.push([y,e]);y=e}};
    part(0,brk);part(brk,H-4);
    const enc=new TextEncoder(),out=[],off=[];let len=0;const put=x=>{const b=typeof x==='string'?enc.encode(x):x;out.push(b);len+=b.length},obj=(n,h,b)=>{off[n]=len;put(n+' 0 obj\n'+h);if(b){put('\nstream\n');put(b);put('\nendstream')}put('\nendobj\n')};
    put('%PDF-1.4\n');put(new Uint8Array([37,226,227,207,211,10]));const N=pages.length;
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Count ${N} /Kids [${pages.map((_,i)=>4+i*3+' 0 R').join(' ')}] >>`);obj(3,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    for(let i=0;i<N;i++){const [a,z]=pages[i],c=document.createElement('canvas');c.width=cv.width;c.height=Math.round((z-a)*Q);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(cv,0,-Math.round(a*Q));
      const b64=c.toDataURL('image/jpeg',.9).split(',')[1],bin=atob(b64),jpg=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)jpg[k]=bin.charCodeAt(k);
      const k1=Math.min(1,CH/((z-a)/W*CW)),w=CW*k1,h=(z-a)/W*w,st=`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${((PW-w)/2).toFixed(2)} ${(PH-M-h).toFixed(2)} cm /I Do Q BT /F 8 Tf 0.4 g ${(PW-M-20).toFixed(2)} 24 Td (${i+1} / ${N}) Tj ET BT /F 8 Tf 0.4 g ${M.toFixed(2)} 24 Td (RAFIQ demo - fictional patient, not for clinical use) Tj ET`,o=4+i*3;
      obj(o,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /I ${o+1} 0 R >> /Font << /F 3 0 R >> >> /Contents ${o+2} 0 R >>`);
      obj(o+1,`<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>`,jpg);obj(o+2,`<< /Length ${st.length} >>`,st)}
    const x=len;put(`xref\n0 ${off.length}\n0000000000 65535 f \n`+off.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${off.length} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`);
    const all=new Uint8Array(len);let p=0;out.forEach(b=>{all.set(b,p);p+=b.length});return all;
  }finally{f.remove()}}
document.addEventListener('click',async e=>{
  const l=e.target.closest('[data-plg]');if(l){planLG=l.dataset.plg;document.querySelectorAll('[data-plg]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.plg===planLG));const fr=$('.scrim iframe');if(fr)fr.srcdoc=cardDoc(cur,planL());return}
  const b=e.target.closest('[data-pdf]');if(!b||!cur||b.disabled)return;const s=b.textContent,X=planL();b.disabled=true;b.textContent=trOne('Preparing PDF…');
  try{const bytes=await planPDF(cur,X),name=`RAFIQ_demo_plan_${({ms:'Malay',en:'English',zh:'Chinese',ta:'Tamil'})[X]}.pdf`;window.lastPDF=bytes;toast(STANDALONE&&localDownload(name,bytes,'application/pdf')?'PDF saved':'Downloads are blocked here. Open the web demo to download.')}
  catch(err){console.error(err);toast('Could not make the PDF. Try again, or use Preview.')}
  b.disabled=false;b.textContent=s});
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
setLang(LG);
