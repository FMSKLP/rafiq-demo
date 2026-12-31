/* ================= icons (line, 24px) ================= */
const svgI=p=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICO={plus:svgI('<path d="M12 5v14M5 12h14"/>'),tick:svgI('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),moon:svgI('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z"/>'),
  sunset:svgI('<path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 4v4M4.5 9.5l2 2M19.5 9.5l-2 2M7 21.5h10"/>'),plate:svgI('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/>'),
  walk:svgI('<circle cx="13" cy="4.5" r="1.8"/><path d="M12.5 8.5l-3 4.5 3.5 2.5 1 5M9.5 13l-3 7M12.5 8.5l3 3 3 .5M12.5 8.5L9 9.5l-1.5 3"/>'),
  stop:svgI('<path d="M8.2 3h7.6L21 8.2v7.6L15.8 21H8.2L3 15.8V8.2z"/><path d="M12 7.5v5.5M12 16.3v.2"/>'),drop:svgI('<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.500 10 12 3 12 3z"/><path d="M9 14.500h6"/>'),
  meter:svgI('<rect x="6" y="2.500" width="12" height="19" rx="3"/><rect x="8.700" y="5.500" width="6.600" height="5" rx="1"/><path d="M10 14.500h4M12 21.500v-3"/>'),
  bed:svgI('<path d="M10 14.200V5a2 2 0 1 1 4 0v9.200a4 4 0 1 1-4 0z"/><path d="M12 9v8"/><path d="M17 6h3M17 9h2"/>'),
  shake:svgI('<path d="M8 12V6.500a1.500 1.500 0 0 1 3 0V11M11 10V5a1.500 1.500 0 0 1 3 0v6M14 11V7a1.500 1.500 0 0 1 3 0v7a6 6 0 0 1-6 6c-3 0-4-1.500-6-5l-.500-1a1.400 1.400 0 0 1 2.300-1.500L8 14M2.500 5.500v4M21.500 5.500v4"/>'),
  sweat:svgI('<path d="M12 3s5 5.500 5 9a5 5 0 0 1-10 0c0-3.500 5-9 5-9zM4 15.500s1.700 2 1.700 3.200a1.700 1.700 0 0 1-3.400 0C2.300 17.500 4 15.500 4 15.500z"/>'),
  heart:svgI('<path d="M12 20S3.500 15 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 6-8.500 11-8.500 11z"/><path d="M6.500 11.500h3l1.500-2.500 2 5 1.500-2.500h3"/>'),
  dizzy:svgI('<circle cx="12" cy="12" r="8.500"/><path d="M8 9l2 2M10 9l-2 2M14 9l2 2M16 9l-2 2M9 16c1-1 2-1 3 0s2 1 3 0"/>'),
  hungry:svgI('<path d="M6 3v7a2.500 2.500 0 0 0 5 0V3M8.500 3v18M17 21v-7h-2.500V7c0-2.500 1.200-4 2.500-4z"/>'),ill:svgI('<circle cx="12" cy="12" r="8.500"/><path d="M8.500 16c1-1.500 2.200-2 3.500-2s2.500.500 3.500 2M8.500 9.800h.200M15.300 9.800h.200"/>'),
  glass:svgI('<path d="M6 3h12l-1.500 18h-9zM6.700 10h10.600"/>'),spoon:svgI('<path d="M14.500 9.500L4 20"/><ellipse cx="17" cy="7" rx="3" ry="4.200" transform="rotate(45 17 7)"/>'),clock:svgI('<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>'),
  book:svgI('<path d="M5 4.500A1.500 1.500 0 0 1 6.500 3H19v15H6.500A1.500 1.500 0 0 0 5 19.500zM5 19.500A1.500 1.500 0 0 0 6.500 21H19M9 7.500h6"/>'),pill:svgI('<rect x="2.500" y="8" width="19" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M9.200 9.200l5.600 5.600"/>'),
  phone:svgI('<path d="M5 4h4l1.500 4.500L8 10.500a11 11 0 0 0 5.500 5.500l2-2.500L20 15v4a1.500 1.500 0 0 1-1.700 1.500C10.500 20 4 13.500 3.500 5.700A1.500 1.500 0 0 1 5 4z"/>')};
/* ================= education: six interactive mini tabs ================= */
const ETABS=[['nutri','plate','Nutrition','Pemakanan'],['act','walk','Physical activity','Aktiviti fizikal'],['bf','stop','When to break the fast','Bila perlu berbuka'],['hypo','drop','Hypoglycaemia','Gula rendah'],['smbg','meter','Glucose monitoring','Pemantauan gula'],['sick','bed','Sick days and follow-up','Hari sakit dan susulan']];
let eduTab='nutri',eduLang='en',EU;
function eduReset(){eduTab='nutri';EU={plate:'veg',meal:2,water:0,time:17.5,g:6.0,sym:[],step:0,sm:{},sick:[]}}eduReset();
const L2=(en,bm)=>eduLang==='bm'?bm:en;
const tips=a=>`<ul class="tips">${a[eduLang].map(x=>`<li>${ICO.tick}<span>${x}</span></li>`).join('')}</ul>`;
const ebtn=(a,l,on,ic)=>`<button type="button" class="echip" ${a} aria-pressed="${!!on}">${ic||''}<span>${l}</span></button>`;
const res=(c,t,s)=>`<div class="eres ${c}"><b>${t}</b>${s?`<span>${s}</span>`:''}</div>`;
let EUfor='';
function eduHTML(r){const key=r.id+r.createdAt;if(EUfor!==key){EUfor=key;eduReset()}const i=ETABS.findIndex(x=>x[0]===eduTab),T=ETABS[i],done=ETABS.filter(x=>r.edu[x[0]]).length,nx=ETABS[i+1];
  return `<div class="etop"><div class="ebar" aria-hidden="true"><i style="width:${done/6*100}%"></i></div><span class="hint">${L2(done+' of 6 explained',done+' daripada 6 diterangkan')}</span></div>
  <div class="etabs" role="tablist">${ETABS.map(([k,ic,en,bm])=>`<button type="button" class="etab" role="tab" data-etab="${k}" aria-selected="${k===eduTab}">${ICO[ic]}<span>${L2(en,bm)}</span>${r.edu[k]?`<em>${ICO.tick}</em>`:''}</button>`).join('')}</div>
  <section class="sec epanel" role="tabpanel"><header><h2>${L2(T[2],T[3])}</h2></header><div class="pad">${({nutri:eNutri,act:eAct,bf:eBf,hypo:eHypo,smbg:eSmbg,sick:eSick})[eduTab](r)}</div>
   <div class="efoot"><button type="button" class="btn ${r.edu[eduTab]?'':'pri'}" data-edone="${eduTab}">${r.edu[eduTab]?ICO.tick+L2('Explained','Sudah diterangkan'):L2('Mark as explained','Tanda sudah diterangkan')}</button>${nx?`<button type="button" class="btn" data-etab="${nx[0]}">${L2('Next: '+nx[2],'Seterusnya: '+nx[3])} ›</button>`:''}</div></section>`}
/* --- nutrition --- */
const PLATE={veg:['½','Vegetables','Sayur-sayuran','Fill half the plate. Plenty of vegetables slows the glucose rise after iftar.','Penuhkan separuh pinggan. Banyak sayur melambatkan kenaikan gula selepas berbuka.'],
  carb:['¼','Rice or other carbohydrate','Nasi atau karbohidrat lain','Choose wholegrain or low-GI: brown rice, oats, wholemeal bread.','Pilih bijirin penuh atau IG rendah: nasi perang, oat, roti mil penuh.'],
  prot:['¼','Protein','Protein','Fish, chicken, eggs or legumes. Limit fried food.','Ikan, ayam, telur atau kekacang. Hadkan makanan bergoreng.']};
function plateSVG(){const o=k=>EU.plate===k?1:.42,leaf=(x,y,a,s=1)=>`<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0C10-16 30-16 40 0 30 16 10 16 0 0zM4 0h32" fill="#3E9A5B" stroke="#2A7443" stroke-width="1.500"/>`;
  const grain=[...Array(46)].map((_,i)=>{const a=i*2.4,q=Math.sqrt(i)*5.300;return `<ellipse cx="${(166+Math.cos(a)*q).toFixed(1)}" cy="${(80+Math.sin(a)*q*.85).toFixed(1)}" rx="4.200" ry="1.900" transform="rotate(${(i*47)%180} ${(166+Math.cos(a)*q).toFixed(1)} ${(80+Math.sin(a)*q*.85).toFixed(1)})" fill="${i%3?'#C79A5B':'#E0BE86'}"/>`}).join('');
  return `<svg class="plate" viewBox="0 0 240 240" role="img" aria-label="${L2('Healthy plate: half vegetables, a quarter carbohydrate, a quarter protein','Pinggan sihat: separuh sayur, suku karbohidrat, suku protein')}">
  <defs><radialGradient id="pg"><stop offset=".78" stop-color="#fff"/><stop offset=".86" stop-color="#E9EEEC"/><stop offset="1" stop-color="#fff"/></radialGradient></defs>
  <ellipse cx="120" cy="126" rx="114" ry="112" fill="#0F2A4A" opacity=".1"/><circle cx="120" cy="120" r="113" fill="url(#pg)" stroke="#D5DEDA"/>
  <g data-eplate="veg" opacity="${o('veg')}"><path d="M117 32a88 88 0 0 0 0 176z" fill="#DDF0E2"/>${leaf(44,96,-32)}${leaf(60,140,18)}${leaf(72,70,-58,.9)}${leaf(46,122,-4,.95)}${leaf(74,172,-20,.85)}
   ${[[98,96],[92,118],[101,146]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="10" fill="#EE8B3A" stroke="#CF6E20" stroke-width="1.500"/><circle cx="${x}" cy="${y}" r="4" fill="#F6AE6E"/>`).join('')}
   ${[[60,108],[84,152],[78,104]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#C9403A"/><path d="M${x-3} ${y-2}q3-3 6 0" stroke="#EE8A84" stroke-width="1.500" fill="none"/>`).join('')}</g>
  <g data-eplate="carb" opacity="${o('carb')}"><path d="M123 32a88 88 0 0 1 85 85h-85z" fill="#F7EBD3"/>${grain}</g>
  <g data-eplate="prot" opacity="${o('prot')}"><path d="M123 123h85a88 88 0 0 1-85 85z" fill="#E3EAF4"/><path d="M134 158c14-20 38-20 50-3l12-9c-1 9-1 15 2 23l-14-7c-12 16-36 16-50-4z" fill="#6E93B8" stroke="#48698C" stroke-width="1.800"/><circle cx="146" cy="155" r="2.300" fill="#14273C"/><path d="M155 147c4 6 4 14 0 21M165 150l5 5-5 5M174 151l4 4-4 4" stroke="#48698C" stroke-width="1.600" fill="none"/></g></svg>`}
function eNutri(r){const K=kcalTarget(r),p=PLATE[EU.plate],s=SPLIT[EU.meal],col=['#24477A','#C9A23A','#13603F','#6FA88A'];
  return `<div class="e2"><div>${plateSVG()}<div class="seg ectr">${Object.entries(PLATE).map(([k,v])=>`<button type="button" class="opt" data-eplate="${k}" aria-pressed="${EU.plate===k}">${v[0]} ${L2(v[1].split(' or ')[0],v[2].split(' atau ')[0])}</button>`).join('')}</div></div>
   <div>${res('ok',`${p[0]} ${L2(p[1],p[2])}`,L2(p[3],p[4]))}
    <h3>${L2('Calories across the night','Kalori sepanjang malam')}</h3><div class="ekc"><b class="mono">${K.k}</b> kcal ${L2('a day','sehari')}<div class="seg">${[['maintain',L2('Maintain weight','Kekal berat')],['reduce',L2('Lose weight','Turun berat')]].map(([k,l])=>`<button type="button" class="opt" data-setk="goal|${k}" aria-pressed="${K.goal===k}">${l}</button>`).join('')}</div></div>
    <div class="ebars">${SPLIT.map((x,i)=>`<button type="button" data-emeal="${i}" aria-pressed="${EU.meal===i}" style="flex:${x[2]*100};--c:${col[i]}" aria-label="${x[0]} ${Math.round(x[2]*100)}%">${Math.round(x[2]*100)}%</button>`).join('')}</div>
    ${res('info',`${L2(s[0],s[1])}: ${Math.round(K.k*s[2]/10)*10} kcal`,`${s[3]} ${L2('carbohydrate exchanges (15 g each)','pertukaran karbohidrat (15 g setiap satu)')}`)}
    <h3>${L2('Water between iftar and sahur','Air antara berbuka dan sahur')}</h3><div class="ewater">${[...Array(8)].map((_,i)=>`<button type="button" data-ewater="${i+1}" class="${i<EU.water?'on':''}" aria-label="${i+1} ${L2('glasses','gelas')}"><svg viewBox="0 0 24 30" aria-hidden="true"><path class="w" d="M4.800 10h14.400L18 27H6z"/><path d="M3.500 2h17L18.500 28h-13z" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/></svg></button>`).join('')}<span>${EU.water} / 8</span></div></div></div>
   <h3>${L2('Key messages','Pesanan utama')}</h3>${tips(NUTRI)}`}
/* --- activity --- */
const hhmm=h=>{h=((h%24)+24)%24;const m=Math.round(h*60);return pad(Math.floor(m/60)%24)+':'+pad(m%60)};
// slider runs 04:00 to 28:00 (04:00 next day); fast about 06:15 to 19:30 in Kuala Lumpur
function actAdvice(h){return h<6.25?['info',L2('Sahur time','Waktu sahur'),L2('Eat sahur as late as possible.','Bersahur selewat mungkin.')]:h<16.5?['ok',L2('Light to moderate activity','Aktiviti ringan hingga sederhana'),L2('Keep your usual routine. Check your glucose if you feel unwell.','Teruskan rutin biasa. Periksa gula jika rasa tidak sihat.')]
  :h<19.5?['danger',L2('Avoid strenuous exercise','Elakkan senaman berat'),L2('Low sugar is more likely in the last hours before iftar.','Gula rendah lebih mudah berlaku beberapa jam sebelum berbuka.')]:h<20.5?['info',L2('Iftar and rest','Berbuka dan rehat'),L2('Break the fast and let the meal settle.','Berbuka dan rehat selepas makan.')]
  :h<=21.5?['ok',L2('Best time to exercise','Masa terbaik bersenam'),L2('1–2 hours after iftar. Tarawih counts as exercise.','1–2 jam selepas berbuka. Solat tarawih dikira sebagai senaman.')]:['info',L2('Light activity, then sleep','Aktiviti ringan, kemudian tidur'),L2('Drink water and rest before sahur.','Minum air dan rehat sebelum sahur.')]}
function actScene(){const x=h=>20+(h-4)/24*560,sx=x(EU.time),t=(EU.time-6.25)/13.25,day=t>0&&t<1,sy=day?120-Math.sin(t*Math.PI)*88:52,a=[];
  const seg=(f,b,c)=>`<rect x="${x(f)}" y="132" width="${x(b)-x(f)}" height="16" fill="${c}"/>`;
  return `<defs><linearGradient id="sky" x2="1"><stop offset="0" stop-color="#14305A"/><stop offset=".1" stop-color="#F0B878"/><stop offset=".25" stop-color="#BFE0F2"/><stop offset=".5" stop-color="#CFE9F6"/><stop offset=".62" stop-color="#F2B06E"/><stop offset=".72" stop-color="#1B3564"/><stop offset="1" stop-color="#0E2344"/></linearGradient></defs>
  <rect x="20" y="8" width="560" height="124" rx="10" fill="url(#sky)"/><path d="M${x(6.25)} 128Q${x(12.9)} -48 ${x(19.5)} 128" fill="none" stroke="#fff" stroke-opacity=".55" stroke-dasharray="3 5"/>
  <path d="M20 132v-20q50-18 110-4t120-2 130 0 110-4 90 8v22z" fill="#13603F" opacity=".85"/><path d="M300 132v-24h6v-6q14-18 28 0v6h6v24zM290 132V92l3-7 3 7v40zM344 132V92l3-7 3 7v40z" fill="#0F2A4A" opacity=".85"/>
  ${seg(4,6.25,'#24477A')}${seg(6.25,16.5,'#2E8B57')}${seg(16.5,19.5,'#B3362E')}${seg(19.5,20.5,'#C9A23A')}${seg(20.5,21.5,'#1E7A46')}${seg(21.5,28,'#24477A')}
  ${day?`<circle cx="${sx}" cy="${sy}" r="15" fill="#F7C948" stroke="#fff" stroke-width="2"/>`:`<g transform="translate(${sx-11} ${sy-14}) scale(1.200)"><path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a6.800 6.800 0 0 0 10.500 10.500z" fill="#F4E7B5"/></g>`}
  <path d="M${sx} 126v28" stroke="var(--ink)" stroke-width="2.500"/>${[[6.25,'06:15'],[12.5,'12:30'],[19.5,'19:30']].map(([h,l])=>`<text x="${x(h)}" y="168" text-anchor="middle">${l}</text>`).join('')}`}
function eAct(r){const w=darPts(r,'labour')>=2,[c,t,s]=actAdvice(EU.time);
  return `${w?`<div class="callout warn" style="margin-bottom:12px"><span>${L2('Moderate or high physical labour: discuss work hours, extra glucose checks at midday and before iftar, and breaking the fast if symptomatic.','Kerja fizikal sederhana atau berat: bincang waktu kerja, periksa gula tengah hari dan sebelum berbuka, dan berbuka jika ada simptom.')}</span></div>`:''}
   <svg class="ascene" id="ascene" viewBox="0 0 600 174" role="img" aria-label="${L2('Day timeline showing safe times for activity','Garis masa hari menunjukkan masa selamat untuk aktiviti')}">${actScene()}</svg>
   <label class="erange"><span>${L2('Slide to a time of day','Gerakkan ke waktu dalam sehari')}: <b class="mono" id="atime">${hhmm(EU.time)}</b></span><input type="range" id="arange" min="4" max="28" step="0.25" value="${EU.time}"></label>
   <div id="ares" aria-live="polite">${res(c,t,s)}</div><p class="hint">${L2('Approximate Kuala Lumpur fasting times. Follow the official timetable.','Anggaran waktu berpuasa Kuala Lumpur. Ikut jadual rasmi.')}</p>
   <h3>${L2('Key messages','Pesanan utama')}</h3>${tips(ACT)}`}
/* --- break the fast --- */
const SYM=[['shake','Shaking','Menggeletar'],['sweat','Sweating','Berpeluh'],['heart','Palpitations','Berdebar'],['dizzy','Confusion','Keliru'],['ill','Feeling unwell','Rasa tidak sihat']];
function bfAdvice(){const g=EU.g;if(EU.sym.length)return ['danger',L2('Break the fast now','Berbuka sekarang'),L2('Symptoms count, whatever the reading. Check your glucose.','Ada simptom perlu berbuka, walau apa pun bacaan. Periksa gula.')];
  return g<3.9?['danger',L2('Break the fast now','Berbuka sekarang'),L2('Low glucose. Take 15 g of fast sugar.','Gula rendah. Ambil 15 g gula ringkas.')]:g<=5?['warn',L2('Recheck within 1 hour','Periksa semula dalam 1 jam'),L2('Break the fast if it falls below 3.9 or you feel unwell.','Berbuka jika bawah 3.9 atau rasa tidak sihat.')]:g>16.6?['danger',L2('Break the fast','Berbuka'),L2('High glucose. Drink water and contact the clinic.','Gula tinggi. Minum air dan hubungi klinik.')]:['ok',L2('Continue fasting','Teruskan berpuasa'),L2('Keep to your plan and your next glucose check.','Ikut pelan dan pemeriksaan gula seterusnya.')]}
function gaugeSVG(){const A=v=>Math.PI*(1-(Math.min(20,Math.max(2,v))-2)/18),P=(v,q)=>[150+Math.cos(A(v))*q,146-Math.sin(A(v))*q].map(n=>n.toFixed(1)).join(' '),arc=(a,b,c)=>`<path d="M${P(a,112)}A112 112 0 0 1 ${P(b,112)}" fill="none" stroke="${c}" stroke-width="24"/>`;
  return `${arc(2,3.9,'#B3362E')}${arc(3.9,5,'#D08A1E')}${arc(5,16.6,'#2E8B57')}${arc(16.6,20,'#B3362E')}${[[3.9,'3.9'],[5,'5.0'],[16.6,'16.6']].map(([v,l])=>`<text x="${P(v,136).split(' ')[0]}" y="${P(v,136).split(' ')[1]}" text-anchor="middle" dominant-baseline="middle">${l}</text>`).join('')}
  <path d="M150 146L${P(EU.g,92)}" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><circle cx="150" cy="146" r="9" fill="var(--ink)"/>`}
function eBf(){const [c,t,s]=bfAdvice();return `<div class="e2"><div><svg class="gauge" id="gauge" viewBox="0 0 300 164" role="img" aria-label="${L2('Glucose gauge','Tolok gula')}">${gaugeSVG()}</svg><div class="egval"><b class="mono" id="gval">${EU.g.toFixed(1)}</b> mmol/L</div>
    <label class="erange"><span>${L2('Slide to a glucose reading','Gerakkan ke bacaan gula')}</span><input type="range" id="grange" min="2" max="20" step="0.1" value="${EU.g}"></label></div>
   <div><h3 style="margin-top:0">${L2('Any symptoms? Tap them','Ada simptom? Tekan')}</h3><div class="echips">${SYM.map(([k,en,bm])=>ebtn(`data-esym="${k}"`,L2(en,bm),EU.sym.includes(k),ICO[k])).join('')}</div><div id="bfres" aria-live="polite">${res(c,t,s)}</div></div></div>
   <h3>${L2('Remember','Ingat')}</h3>${tips(BF)}`}
/* --- hypoglycaemia: rule of 15 --- */
let hypT=null;
function eHypo(){const S4=[[L2('Recognise','Kenal pasti'),'shake'],[L2('Take 15 g sugar','Ambil 15 g gula'),'spoon'],[L2('Wait 15 minutes','Tunggu 15 minit'),'clock'],[L2('Recheck','Periksa semula'),'meter']],n=EU.step;
  const body=[`<div class="echips">${[...SYM.slice(0,4),['hungry','Hunger','Lapar'],['ill','Dizziness','Pening']].map(([k,en,bm])=>`<div class="esign">${ICO[k]}<span>${L2(en,bm)}</span></div>`).join('')}</div>${res('warn',L2('Any of these? Check your glucose','Ada tanda ini? Periksa gula'),L2('Treat as low sugar if you cannot check.','Rawat sebagai gula rendah jika tidak dapat periksa.'))}`,
   `<div class="ecards"><div>${ICO.spoon}<b>${L2('3 teaspoons of sugar','3 sudu teh gula')}</b><span>${L2('stirred into water','dibancuh dalam air')}</span></div><div>${ICO.glass}<b>${L2('½ glass (150 mL)','½ gelas (150 mL)')}</b><span>${L2('juice or regular soft drink','jus atau minuman bergas biasa')}</span></div></div>${res('danger',L2('Break the fast now','Berbuka sekarang'),L2('Do not continue fasting that day.','Jangan teruskan puasa hari itu.'))}`,
   `<div class="etimer"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--line)" stroke-width="9"/><circle id="hring" cx="60" cy="60" r="52" fill="none" stroke="var(--accent)" stroke-width="9" stroke-linecap="round" stroke-dasharray="327" stroke-dashoffset="0" transform="rotate(-90 60 60)"/><text x="60" y="60" id="hmin" text-anchor="middle" dominant-baseline="middle">15</text><text x="60" y="80" text-anchor="middle" class="s">${L2('minutes','minit')}</text></svg><button type="button" class="btn pri" data-ehyp="timer">${L2('Start demo timer','Mula pemasa demo')}</button><span class="hint">${L2('1 second stands for 1 minute','1 saat mewakili 1 minit')}</span></div>`,
   `<p style="margin:0 0 10px">${L2('What is the reading now?','Berapakah bacaan sekarang?')}</p><div class="seg">${ebtn('data-ehyp="low"',L2('Still below 4.0','Masih bawah 4.0'),EU.re==='low')}${ebtn('data-ehyp="ok"',L2('4.0 or above','4.0 atau lebih'),EU.re==='ok')}</div>${EU.re==='low'?res('danger',L2('Repeat: 15 g sugar, wait 15 minutes','Ulang: 15 g gula, tunggu 15 minit'),''):EU.re==='ok'?res('ok',L2('Now eat a meal or snack','Kemudian makan hidangan atau snek'),L2('Do not continue fasting today. Tell the clinic.','Jangan teruskan puasa hari ini. Maklumkan klinik.')):''}`][n];
  return `<div class="esteps">${S4.map((x,i)=>`<button type="button" data-estep="${i}" aria-current="${i===n}" class="${i<n?'past':''}"><i>${ICO[x[1]]}</i><span>${i+1}. ${x[0]}</span></button>`).join('')}</div><div class="estepb">${body}</div>
   <div class="acts" style="justify-content:space-between"><span>${n?`<button type="button" class="btn" data-estep="${n-1}">‹ ${L2('Back','Kembali')}</button>`:''}</span>${n<3?`<button type="button" class="btn pri" data-estep="${n+1}">${L2('Next step','Langkah seterusnya')} ›</button>`:''}</div>
   <div class="e999">${ICO.phone}<div><b>${L2('Unconscious or cannot swallow: call 999','Tidak sedar atau tidak boleh telan: hubungi 999')}</b><span>${L2('Family should not give food or drink by mouth.','Keluarga jangan beri makanan atau minuman melalui mulut.')}</span></div></div>`}
/* --- monitoring --- */
const SMP=[['s','Before sahur','Sebelum sahur','moon'],['d','Midday','Tengah hari','clock'],['i','Before iftar','Sebelum berbuka','sunset'],['p','2 h after iftar','2 jam selepas berbuka','plate']];
const smNeed=r=>onHypoDrug(r)||darScore(r).cat!=='low';
const smCls=v=>v==null?'':v<3.9||v>16.6?'danger':v<=5?'warn':'ok';
function smChart(r){const P=SMP.filter(x=>smNeed(r)||'si'.includes(x[0])),n=P.length,x=i=>70+(n>1?i*(470/(n-1)):0),y=v=>150-(Math.min(20,Math.max(2,v))-2)/18*134,pts=P.map((p,i)=>[x(i),num(EU.sm[p[0]])]).filter(a=>a[1]!=null);
  return `<rect x="40" y="${y(16.6)}" width="530" height="${y(5)-y(16.6)}" fill="var(--ok-soft)"/><rect x="40" y="${y(5)}" width="530" height="${y(3.9)-y(5)}" fill="var(--warn-soft)"/><rect x="40" y="${y(3.9)}" width="530" height="${y(2)-y(3.9)}" fill="var(--danger-soft)"/><rect x="40" y="${y(20)}" width="530" height="${y(16.6)-y(20)}" fill="var(--danger-soft)"/>
  ${[[3.9,'3.9'],[16.6,'16.6']].map(([v,l])=>`<text x="34" y="${y(v)+4}" text-anchor="end">${l}</text>`).join('')}${pts.length>1?`<polyline points="${pts.map(a=>a[0]+','+y(a[1])).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="3"/>`:''}${pts.map(a=>`<circle cx="${a[0]}" cy="${y(a[1])}" r="7" fill="var(--${smCls(a[1])})" stroke="#fff" stroke-width="2"/><text class="v" x="${a[0]}" y="${y(a[1])<34?y(a[1])+24:y(a[1])-13}" text-anchor="middle">${a[1]}</text>`).join('')}${P.map((p,i)=>`<text x="${x(i)}" y="172" text-anchor="middle">${L2(p[1],p[2])}</text>`).join('')}`}
function smRes(){const v=Object.values(EU.sm).map(num).filter(x=>x!=null);if(!v.length)return res('info',L2('Enter readings to see the day','Masukkan bacaan untuk melihat corak hari ini'),'');
  return v.some(x=>x<3.9)?res('danger',L2('A reading is below 3.9: break the fast','Ada bacaan bawah 3.9: berbuka'),L2('With the digital diary, the clinic team is alerted.','Dengan diari digital, pasukan klinik dimaklumkan.')):v.some(x=>x>16.6)?res('danger',L2('A reading is above 16.6: break the fast','Ada bacaan melebihi 16.6: berbuka'),L2('With the digital diary, the clinic team is alerted.','Dengan diari digital, pasukan klinik dimaklumkan.')):v.some(x=>x<=5)?res('warn',L2('A reading is 3.9–5.0: recheck within 1 hour','Ada bacaan 3.9–5.0: periksa semula dalam 1 jam'),''):res('ok',L2('No alert today','Tiada amaran hari ini'),L2('Keep following the plan.','Teruskan mengikut pelan.'))}
function eSmbg(r){const need=smNeed(r),P=SMP.filter(x=>need||'si'.includes(x[0]));
  return `${res('info',need?L2('This patient: check 4 times a day','Pesakit ini: periksa 4 kali sehari'):L2('This patient: check a few days a week','Pesakit ini: periksa beberapa hari seminggu'),onHypoDrug(r)?L2('On insulin or a sulphonylurea. Also check whenever unwell.','Mengambil insulin atau sulfonilurea. Periksa juga bila tidak sihat.'):L2('Also check whenever unwell.','Periksa juga bila tidak sihat.'))}
   <div class="esm">${P.map(([k,en,bm,ic])=>`<label>${ICO[ic]}<span>${L2(en,bm)}</span><input class="mono" type="number" inputmode="decimal" step="0.1" min="1" max="35" data-esm="${k}" id="sm_${k}" value="${esc(EU.sm[k]??'')}" placeholder="–"></label>`).join('')}</div>
   <button type="button" class="btn sm" data-esmx="1">${Object.values(EU.sm).some(x=>x!=='')?L2('Clear','Kosongkan'):L2('Fill in an example day','Isi contoh sehari')}</button>
   <div class="echart"><svg id="smc" viewBox="0 0 600 182" role="img" aria-label="${L2('Glucose readings through the fasting day','Bacaan gula sepanjang hari berpuasa')}">${smChart(r)}</svg></div><div id="smres" aria-live="polite">${smRes()}</div>
   <p class="hint">${L2('Practice readings only; they are not saved. Checking glucose with a finger prick does not break the fast.','Bacaan latihan sahaja; tidak disimpan. Memeriksa gula dengan cucuk jari tidak membatalkan puasa.')}</p>`}
/* --- sick days --- */
const SK=[['v','Vomiting or diarrhoea','Muntah atau cirit-birit','drop'],['f','Fever','Demam','bed'],['w','Unable to drink','Tidak boleh minum','glass']];
function eSick(r){const on=EU.sick.length,sg=onCls(r,'sglt2'),insu=onInsulin(r),card=(ic,c,t,s,tag)=>`<div class="${c}">${ICO[ic]}<b>${t}</b><span>${s}</span>${tag?`<em>${L2('This patient','Pesakit ini')}</em>`:''}</div>`;
  return `<h3 style="margin-top:0">${L2('Unwell today? Tap what applies','Tidak sihat hari ini? Tekan yang berkaitan')}</h3><div class="echips">${SK.map(([k,en,bm,ic])=>ebtn(`data-esick="${k}"`,L2(en,bm),EU.sick.includes(k),ICO[ic])).join('')}</div>
   ${on?res('danger',L2('Break the fast and drink fluids','Berbuka dan minum air'),L2('Seek care if it does not settle or you cannot keep fluids down.','Dapatkan rawatan jika tidak reda atau tidak dapat minum.')):res('ok',L2('Well today: follow the plan','Sihat hari ini: ikut pelan'),'')}
   <h3>${L2('Medicines when unwell','Ubat semasa tidak sihat')}</h3><div class="ecards">${card('pill',sg?'hl':'',L2('Dapagliflozin or empagliflozin','Dapagliflozin atau empagliflozin'),L2('Stop while dehydrated or unwell; seek care.','Hentikan semasa kekurangan air atau tidak sihat; dapatkan rawatan.'),sg)}${card('meter',insu?'hl':'',L2('Insulin','Insulin'),L2('Keep taking insulin; check glucose more often.','Teruskan insulin; periksa gula lebih kerap.'),insu)}</div>
   <h3>${L2('Follow-up','Susulan')}</h3><ol class="etl"><li><i>${ICO.book}</i><b>${L2('Before Ramadan','Sebelum Ramadan')}</b><span>${L2('Risk assessment, dose plan and education','Penilaian risiko, pelan dos dan pendidikan')}</span></li><li><i>${ICO.moon}</i><b>${L2('During Ramadan','Semasa Ramadan')}</b><span>${L2('Fill in the glucose diary; the clinic follows up alerts','Isi diari gula; klinik menyusuli amaran')}</span></li><li><i>${ICO.heart}</i><b>${L2('After Ramadan','Selepas Ramadan')}</b><span>${L2('Ask the clinic how to return to your usual doses. Bring your diary to the post-Ramadan visit.','Tanya klinik cara kembali ke dos biasa. Bawa diari ke lawatan selepas Ramadan.')}</span></li></ol>`}
document.addEventListener('click',e=>{const t=e.target.closest('[data-etab],[data-elang],[data-edone],[data-eplate],[data-emeal],[data-ewater],[data-esym],[data-estep],[data-ehyp],[data-esmx],[data-esick]');if(!t||!cur)return;const d=t.dataset,tg=(a,v)=>{const i=a.indexOf(v);i<0?a.push(v):a.splice(i,1)};
  if(d.etab){eduTab=d.etab;keep();const b=document.querySelector('.etab[aria-selected="true"]'),w=b.parentElement;w.scrollLeft=b.offsetLeft-w.offsetLeft-(w.clientWidth-b.offsetWidth)/2;if(w.getBoundingClientRect().top<0)document.querySelector('.etop').scrollIntoView({block:'start'});return}
  if(d.elang)eduLang=d.elang;else if(d.edone){cur.edu[d.edone]=!cur.edu[d.edone];markDirty()}else if(d.eplate)EU.plate=d.eplate;else if(d.emeal)EU.meal=+d.emeal;else if(d.ewater)EU.water=EU.water===+d.ewater?+d.ewater-1:+d.ewater;
  else if(d.esym)tg(EU.sym,d.esym);else if(d.estep!=null){EU.step=+d.estep;EU.re=null;clearInterval(hypT)}else if(d.esick)tg(EU.sick,d.esick);
  else if(d.esmx){EU.sm=Object.values(EU.sm).some(x=>x!=='')?{}:smNeed(cur)?{s:'6.2',d:'5.6',i:'3.6',p:'9.8'}:{s:'6.2',i:'5.6'}}
  else if(d.ehyp==='timer'){clearInterval(hypT);let n=15;t.disabled=true;hypT=setInterval(()=>{const h=$('#hring');if(!h){clearInterval(hypT);return}n--;h.setAttribute('stroke-dashoffset',327*(1-n/15));$('#hmin').textContent=n;if(!n){clearInterval(hypT);EU.step=3;EU.re=null;keep()}},1000);return}
  else if(d.ehyp)EU.re=d.ehyp;
  const sl=document.querySelector('.etabs')?.scrollLeft;keep();const w=document.querySelector('.etabs');if(w&&sl!=null)w.scrollLeft=sl});
document.addEventListener('input',e=>{const t=e.target;
  if(t.id==='arange'){EU.time=+t.value;$('#ascene').innerHTML=actScene();$('#atime').textContent=hhmm(EU.time);$('#ares').innerHTML=res(...actAdvice(EU.time))}
  else if(t.id==='grange'){EU.g=+t.value;$('#gauge').innerHTML=gaugeSVG();$('#gval').textContent=EU.g.toFixed(1);$('#bfres').innerHTML=res(...bfAdvice())}
  else if(t.dataset.esm){const v=num(t.value);EU.sm[t.dataset.esm]=v!=null&&v>=1&&v<=35?t.value:'';$('#smc').innerHTML=smChart(cur);$('#smres').innerHTML=smRes()}});

/* ================= medicines: one-tap entry ================= */
// d = common doses offered as buttons, s = usual slot when once daily, f = frequencies offered, x = example starting doses
const MEDUI={
  metIR:{n:'Metformin',d:[500,850,1000],s:'e',f:[1,2,3],x:{m:500,e:500}}, metXR:{n:'Metformin XR',d:[500,750,1000,1500,2000],s:'e',f:[1,2],x:{e:1000}},
  glic:{n:'Gliclazide MR',d:[30,60,90,120],s:'m',f:[1,2],x:{m:60}}, dapa:{n:'Dapagliflozin',d:[5,10],s:'m',f:[1],x:{m:10}},
  empa:{n:'Empagliflozin',d:[10,25],s:'m',f:[1],x:{m:10}}, vilda:{n:'Vildagliptin',d:[50],s:'m',f:[1,2],x:{m:50,e:50}},
  insN:{n:'Insugen N',t:'NPH, basal',s:'b',f:[1,2],x:{b:10}}, levemir:{n:'Levemir',t:'detemir, basal',s:'b',f:[1,2],x:{b:10}},
  lantus:{n:'Lantus',t:'glargine, basal',s:'b',f:[1,2],x:{b:10}}, toujeo:{n:'Toujeo',t:'glargine 300, basal',s:'b',f:[1],x:{b:10}},
  insR:{n:'Insugen R',t:'mealtime',s:'e',f:[1,2,3],x:{m:6,l:6,e:6}}, novorapid:{n:'NovoRapid',t:'mealtime',s:'e',f:[1,2,3],x:{m:6,l:6,e:6}},
  mixtard:{n:'Mixtard 30',t:'premixed',s:'e',f:[1,2,3],x:{m:20,e:10}}, novomix:{n:'NovoMix 30',t:'premixed',s:'e',f:[1,2,3],x:{m:20,e:10}}};
const SLOTN={m:'Morning',l:'Midday',e:'Evening',b:'Bedtime'},FREQN={1:'Once a day',2:'Twice a day',3:'3 times a day'};
let medSplit={};
const EXAMPLE_DOSE=true; // the demo pre-fills example doses; the clinic tool never does
const insGroup=k=>INS_BASAL.includes(k)?INS_BASAL:INS_BOLUS.includes(k)?INS_BOLUS:INS_PREMIX.includes(k)?INS_PREMIX:null;
const medKeys=(r,k)=>SLOTS.map(x=>x[0]).filter(s=>r.meds[k]&&s in r.meds[k]);
const isBasal=k=>INS_BASAL.includes(k);
function freqSlots(k,n){return n===1?[MEDUI[k].s]:n===2?(isBasal(k)?['m','b']:['m','e']):['m','l','e']}
const TXC={met:'met',su:'glic',sglt2:'sglt2',dpp4:'dpp4'};
// keep the Risk calculator's treatment answer in step with the medicines entered here
function txSync(gone){const p0=cur.dar.txp;if(!p0||!p0.mode)return;cur.dar.txp=null;const f=txpFromMeds(cur)||{ogld:[],ins:null};cur.dar.txp=p0;const p=clone(p0);
  if(gone){const c=TXC[DRUG[gone].cls];if(c)p.ogld=(p.ogld||[]).filter(x=>x!==c);else if(!['pump','aid'].includes(p.ins))p.ins=null}
  if(f.ogld.includes('glic'))p.ogld=(p.ogld||[]).filter(x=>x!=='glib');
  p.ogld=[...new Set([...(p.ogld||[]),...f.ogld])];if(f.ins&&!['pump','aid'].includes(p.ins)){p.ins=f.ins;p.basalType=f.basalType}
  p.mode=p.ogld.length&&p.ins?'both':p.ins?'ins':p.ogld.length?'ogld':null;cur.dar.ovr=cur.dar.ovr||{};
  if(!p.mode){delete cur.dar.txp;delete cur.dar.ovr.tx;return}cur.dar.txp=p;cur.dar.ovr.tx=txFromP(p)}
function medTouched(k,gone){delete cur.planEdit[k];cur.ins=null;cur.dietOnly=false;txSync(gone);markDirty();keep()}
function medDrop(k){delete cur.meds[k];delete cur.planEdit[k];delete medSplit[k]}
function medToggle(k){
  if(cur.meds[k]&&medKeys(cur,k).length){document.getElementById('mc_'+k)?.scrollIntoView({block:'center',behavior:'smooth'});return}
  const g=insGroup(k);let carry=null;
  if(g){const old=g.find(x=>x!==k&&cur.meds[x]);if(old){carry=cur.meds[old];medDrop(old);toast(`${MEDUI[k].n} replaces ${MEDUI[old].n}`)}
    const clash=(INS_PREMIX.includes(k)?[...INS_BASAL,...INS_BOLUS]:INS_PREMIX).filter(x=>cur.meds[x]);
    if(clash.length){clash.forEach(medDrop);toast(`${MEDUI[k].n} replaces ${clash.map(x=>MEDUI[x].n).join(' and ')}`)}}
  cur.meds[k]=carry||Object.fromEntries(Object.entries(MEDUI[k].x).map(([s,v])=>[s,EXAMPLE_DOSE?String(v):'']));medTouched(k)}
function medFreq(k,n){const m=cur.meds[k]||{},first=medKeys(cur,k).map(s=>m[s]).find(v=>num(v)>0)??'';const o={};freqSlots(k,n).forEach(s=>o[s]=num(m[s])>0?m[s]:first);cur.meds[k]=o;medTouched(k)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-madd],[data-mf],[data-mt],[data-md],[data-msplit],[data-mstep],[data-mdiet],[data-mrem]');if(!t||!cur)return;const d=t.dataset;
  if(d.madd){medToggle(d.madd);return}
  if(d.mrem){medDrop(d.mrem);medTouched(d.mrem,d.mrem);return}
  if(d.mdiet){cur.dietOnly=!cur.dietOnly;markDirty();keep();return}
  if(d.mf){const [k,n]=d.mf.split('|');medFreq(k,+n);return}
  if(d.mt){const [k,s]=d.mt.split('|');const v=Object.values(cur.meds[k])[0];cur.meds[k]={[s]:v};medTouched(k);return}
  if(d.md){const [k,v]=d.md.split('|');medKeys(cur,k).forEach(s=>cur.meds[k][s]=v);medTouched(k);return}
  if(d.msplit){medSplit[d.msplit]=!medSplit[d.msplit];if(!medSplit[d.msplit]){const ks=medKeys(cur,d.msplit),v=cur.meds[d.msplit][ks[0]];ks.forEach(s=>cur.meds[d.msplit][s]=v)}medTouched(d.msplit);return}
  if(d.mstep){const [k,s,x]=d.mstep.split('|');cur.meds[k][s]=String(Math.max(0,(num(cur.meds[k][s])||0)+ +x));medTouched(k)}});
document.addEventListener('change',e=>{const t=e.target;if(cur&&t.dataset&&t.dataset.med){delete cur.planEdit[t.dataset.med.split('|')[0]];cur.dietOnly=false;txSync()}},true);
function medCard(r,k){const U=MEDUI[k],D=DRUG[k],ins=D.g==='Insulin',ks=medKeys(r,k),m=r.meds[k],vals=ks.map(s=>num(m[s])||0),same=vals.every(v=>v===vals[0]),split=ins||medSplit[k]||!same,tot=vals.reduce((a,b)=>a+b,0),unit=ins?'units':'mg',miss=vals.some(v=>!v);
  const sum=same&&ks.length>1?`${vals[0]} ${unit} ${FREQN[ks.length].toLowerCase()}`:ks.map((s,i)=>`${vals[i]} ${unit} ${SLOTN[s].toLowerCase()}`).join(', ');
  const chip=(a,l,on)=>`<button type="button" class="opt" ${a} aria-pressed="${on}">${l}</button>`;
  return `<div class="mcard" id="mc_${k}"><div class="mhead"><div><b>${esc(U.n)}</b>${miss?'<span class="need">Choose the dose</span>':`<span>${esc(sum)}${ks.length>1?` · ${tot} ${unit} a day`:''}</span>`}</div><button type="button" class="btn sm" data-mrem="${k}" aria-label="Remove ${esc(U.n)}">Remove</button></div>
   ${U.f.length>1?`<div class="mrow"><span class="lbl">How often</span><div class="seg">${U.f.map(n=>chip(`data-mf="${k}|${n}"`,FREQN[n],ks.length===n)).join('')}</div></div>`:''}
   ${ks.length===1?`<div class="mrow"><span class="lbl">When</span><div class="seg">${SLOTS.filter(([s])=>D.slots.includes(s)).map(([s])=>chip(`data-mt="${k}|${s}"`,SLOTN[s],ks[0]===s)).join('')}</div></div>`:''}
   ${split?`<div class="mrow"><span class="lbl">Dose</span><div class="seg">${ks.map(s=>`<div class="stepr"><span>${SLOTN[s]}</span><div>${ins?`<button type="button" data-mstep="${k}|${s}|-2" aria-label="${SLOTN[s]} 2 units less">−</button>`:''}<input class="mono" data-med="${k}|${s}" inputmode="decimal" value="${esc(m[s]??'')}" aria-label="${esc(U.n)} ${SLOTN[s]} dose"><i>${unit}</i>${ins?`<button type="button" data-mstep="${k}|${s}|2" aria-label="${SLOTN[s]} 2 units more">+</button>`:''}</div></div>`).join('')}</div></div>`
     :`<div class="mrow"><span class="lbl">Dose each time</span><div class="seg">${U.d.map(v=>chip(`data-md="${k}|${v}"`,v+' mg',vals[0]===v)).join('')}</div></div>`}
   ${!ins&&ks.length>1?`<button type="button" class="inline-link" data-msplit="${k}">${split?'Same dose each time':'Different dose at each time'}</button>`:''}</div>`}
function planCard(p){const u=p.u==='u'?'units':p.u;const box=(f,l,ic)=>`<label class="pbox ${p[f]?'':'nil'}"><span>${ic}${l}</span><div><input class="mono" data-plan="${p.k}|${f}" inputmode="decimal" value="${p[f]||0}" aria-label="${esc(p.drug)} ${l} dose"><i>${u}</i></div></label>`;
  return `<div class="pcard"><div class="pinfo"><b>${esc(p.drug)}</b>${p.edited?' <span class="pill warn">Edited</span>':''}<span>Before: ${esc(p.before)} ${u}</span></div><div class="pflow">${box('sahur','Sahur',ICO.moon)}${box('iftar','Iftar',ICO.sunset)}</div><p>${esc(p.note)} <span class="hint">${esc(p.src)}</span></p></div>`}
function medsHTML(r){
  const P=plan(r),L=txLock(r),on=k=>medKeys(r,k).length>0,sel=DRUGS.map(d=>d.k).filter(on);
  const chip=k=>`<button type="button" class="mchip" data-madd="${k}" aria-pressed="${on(k)}"><i>${on(k)?ICO.tick:ICO.plus}</i><span>${esc(MEDUI[k].n)}${MEDUI[k].t?`<small>${esc(MEDUI[k].t)}</small>`:''}</span></button>`;
  const flags=P.flatMap(p=>p.flags.map(f=>({c:f[0],t:f[1],drug:p.drug})));
  const risk=L?`<div class="callout info" style="margin-bottom:14px;align-items:center"><span style="flex:1">Treatment chosen in the Risk calculator: <b>${esc(txDesc(r))}</b>.</span><button class="btn sm" data-act="edittx">Change</button></div>`:'';
  const nf=L&&L.noForm.length?`<div class="callout warn" style="margin-bottom:14px"><span>${L.noForm.map(c=>TX_OGLD.find(x=>x[0]===c)[1]).join(', ')}: not in this list. Adjust by hand (IDF: avoid glibenclamide in Ramadan; switch to gliclazide MR).</span></div>`:'';
  const pump=L&&L.pumpy?`<div class="callout warn" style="margin-bottom:14px"><span>${esc(TX_INS.find(x=>x[0]===L.p.ins)[1])}: outside these dose rules. Adjust with the managing specialist.</span></div>`:'';
  return `${risk}${nf}${pump}<section class="sec"><header><h2>What does the patient take now?</h2><div class="r"><span class="hint">Tap to add</span></div></header><div class="pad">
    <div class="lbl mgl">Tablets</div><div class="mchips">${DRUGS.filter(d=>d.g==='OGLD').map(d=>chip(d.k)).join('')}</div>
    <div class="lbl mgl" style="margin-top:14px">Insulin</div><div class="mchips">${INS_ALL.map(chip).join('')}</div>
    ${sel.length?'':`<label class="check" style="margin-top:14px"><input type="checkbox" data-tog="dietOnly" ${r.dietOnly?'checked':''}> No medicines: diet only</label>`}</div></section>
   ${sel.length?`<section class="sec"><header><h2>Usual doses before Ramadan</h2><div class="r"><span class="hint">${EXAMPLE_DOSE?'Added with an example dose; tap to change':'Enter the dose the patient takes now'}</span></div></header><div class="mlist">${sel.map(k=>medCard(r,k)).join('')}</div></section>`:''}
   ${isCtl(r)?'<div class="callout info"><span>Control arm: baseline regimen only, used for the treatment item of the risk score and the analysis. No Ramadan suggestion is shown.</span></div>':P.length?`<section class="sec"><header><h2>Suggested Ramadan doses</h2><div class="r"><span class="hint">Edit any number to override</span></div></header><div class="mlist">${P.map(planCard).join('')}</div>${Object.keys(r.planEdit||{}).length?'<div class="pad" style="border-top:1px solid var(--line)"><button class="btn sm" data-act="resetplan">Reset to suggestions</button></div>':''}</section>
    ${flags.length?`<section class="sec"><header><h2>Checks</h2></header><div class="pad" style="display:flex;flex-direction:column;gap:8px">${flags.map(f=>`<div class="callout ${f.c==='danger'?'danger':f.c==='warn'?'warn':'info'}"><b>${esc(f.drug)}</b><span>${esc(f.t)}</span></div>`).join('')}</div></section>`:''}${onInsulin(r)?titrationHTML():''}`
    :r.dietOnly?'<div class="empty">Diet only: no medicine adjustment needed. Go on to Nutrition &amp; activity.</div>':`<div class="empty">${sel.length?'Choose the dose to see the Ramadan suggestion.':'Tap a medicine above to see its Ramadan doses.'}</div>`}
  <p class="note">Rules: IDF-DAR 2021 ch 10 Figs 2–5; CPG T2DM 2020 Table 6-5. Defaults: basal −20% (−30% if recent hypoglycaemia or HbA1c &lt;7%, −15% if HbA1c &gt;9%); premixed sahur dose −30% (−50% hypoglycaemia, −20% HbA1c &gt;9%); short-acting sahur −25% (−50% if hypoglycaemia or HbA1c &lt;7.5%). Insulin rounded down to whole units.</p>`}

function ctlHTML(r){return `<section class="sec"><header><h2>Usual-care advice given (control)</h2></header>
  <div class="pad"><p class="hint" style="margin-top:0">Record what the treating doctor advised without the tool: any medication changes and general advice. This lets you compare regimen changes between arms.</p>
  <div class="grid" style="padding:0">${fld('Medication changes advised','ctlPlan',{ta:1,full:1,ph:'e.g. Gliclazide MR 60 mg moved to iftar; Mixtard 30 u pagi→berbuka, 20 u malam→sahur 14 u'})}
  ${fld('Any regimen change made?','ctlChange',{seg:['Yes','No']})}${fld('General Ramadan advice given?','ctlAdvice',{seg:['Yes','No']})}${fld('Glucose diary given?','ctlDiary',{seg:['Yes','No'],hint:'Per protocol both arms receive the same diary for outcome recording.'})}</div></div></section>`}

function cardHTML(r){
  const P=plan(r),d=darScore(r),C=CAT[d.cat];
  return `<section class="sec"><header><h2>Patient plan and glucose diary</h2></header>
    <div class="pad acts" style="border-top:1px solid var(--line)"><div style="flex:1 1 100%"><div class="lbl" style="margin-bottom:6px">Language of the plan</div><div class="lgs" style="margin:0" role="group" aria-label="Language of the plan">${plgHTML()}</div><p class="hint" style="margin:8px 0 0">Malay, Chinese and Tamil plans also show the English beside it.</p></div>
  <button class="btn pri" data-pdf>Download PDF</button><button class="btn" data-act="viewcard">Preview</button>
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

