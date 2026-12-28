import {b64,anahtarUret,anahtarAc,veriAc} from './kripto.js';
const $=s=>document.querySelector(s),ekran=$('#ekran'),alt=$('#alt'),sayacEl=$('#sayac');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const say=n=>String(n).replace('.',',');
const oku=s=>{const n=parseFloat(String(s).replace(',','.'));return isFinite(n)?n:null};
const ON='mfa:'; // cicekspor ile aynı kökeni paylaşır
const al=(k,y=null)=>{try{return JSON.parse(localStorage.getItem(ON+k))??y}catch{return y}};
const koy=(k,v)=>{try{localStorage.setItem(ON+k,JSON.stringify(v));return true}catch{return false}};
const AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],GUN=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'],GK=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
const tar=s=>{const[y,a,g]=s.split('-').map(Number);return new Date(y,a-1,g)};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const uzun=s=>{const d=tar(s);return`${d.getDate()} ${AY[d.getMonth()]} ${GUN[d.getDay()]}`};
const noktali=s=>s.split('-').reverse().join('.');
let zil;function bildir(t){$('#bildiri').innerHTML=`<span>${esc(t)}</span>`;clearTimeout(zil);zil=setTimeout(()=>$('#bildiri').innerHTML='',2600)}
async function kopyala(t){try{await navigator.clipboard.writeText(t);return true}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}}

/* anahtarı bu telefonda tut */
const vt=()=>new Promise((r,j)=>{const q=indexedDB.open('myfitapp',1);q.onupgradeneeded=()=>q.result.createObjectStore('k');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const vtIs=async(mod,f)=>{const d=await vt();return new Promise((r,j)=>{const q=f(d.transaction('k',mod).objectStore('k'));q.onsuccess=()=>{r(q.result);d.close()};q.onerror=()=>{j(q.error);d.close()}})};
const hatirla=(id,k)=>vtIs('readwrite',s=>s.put({id,k},'anahtar')).catch(()=>{});
const hatirlanan=()=>vtIs('readonly',s=>s.get('anahtar')).catch(()=>null);
const unut=()=>vtIs('readwrite',s=>s.delete('anahtar')).catch(()=>{});

let dosya,anahtar,V,CIZ={},sekme='bugun',secili=null,acikHar=null,kademe=null;

async function basla(){
  try{CIZ=await(await fetch('cizimler.json')).json()}catch{}
  let r;try{r=await fetch('veri.json',{cache:'no-cache'})}catch{}
  if(r?.ok){try{dosya=await r.json()}catch{}}
  else if(r?.status!==404)return ekran.innerHTML=`<div class="kapi"><header class="bas"><h1>Bağlantı yok</h1><p class="alt-yazi">Program bu telefona henüz indirilmemiş. İnternete bağlanıp yeniden dene.</p></header><button class="dugme" id="yine">Yeniden dene</button></div>`,$('#yine').onclick=basla;
  if(!dosya)return kurulum();
  const h=await hatirlanan();
  if(h&&h.id===dosya.anahtar.acik){try{return await ac(h.k)}catch{await unut()}}
  kapi();
}
async function ac(k){V=JSON.parse(await veriAc(k,dosya.paket));anahtar=k;localStorage.removeItem(ON+'kurulum');alt.hidden=false;ciz()}

function kapi(){
  alt.hidden=true;
  ekran.innerHTML=`<div class="kapi"><header class="bas"><h1>MyFitApp</h1><p class="alt-yazi">Programını görmek için parolanı yaz.</p></header>
  <form><input type="text" name="username" autocomplete="username" value="MyFitApp" hidden><label class="alan"><span>Parola</span><input type="password" id="p" autocomplete="current-password" required></label>
  <label class="sec"><input type="checkbox" id="h" checked>Bu cihazda hatırla</label><p class="hata" role="alert"></p><button class="dugme">Aç</button></form>
  <button class="bag" id="yeni">Parolamı unuttum</button></div>`;
  ekran.querySelector('form').onsubmit=async e=>{e.preventDefault();const d=e.submitter||$('.dugme');d.disabled=true;d.textContent='Açılıyor';
    let k;try{k=await anahtarAc($('#p').value,dosya.anahtar)}catch{$('.hata').textContent='Parola yanlış. Yeniden dene.';d.disabled=false;d.textContent='Aç';return}
    if($('#h').checked)await hatirla(dosya.anahtar.acik,k);
    try{await ac(k)}catch{$('.hata').textContent='Program dosyası açılamadı. Dosyanın yeniden yüklenmesi gerekiyor.';d.disabled=false;d.textContent='Aç'}};
  $('#yeni').onclick=()=>kurulum(true);
}
function kurulum(yenile){
  const eski=al('kurulum');if(eski&&!yenile)return kurulumMetni(eski);
  ekran.innerHTML=`<div class="kapi"><header class="bas"><h1>${yenile?'Yeni parola belirle':'Parolanı belirle'}</h1><p class="alt-yazi">${yenile?'Yeni parolayı belirledikten sonra program yeniden yüklenir. ':''}Parola yalnızca sende kalır. 4-5 rastgele kelime yan yana iyi bir seçimdir.</p></header>
  <form><input type="text" name="username" autocomplete="username" value="MyFitApp" hidden><label class="alan"><span>Parola, en az 16 karakter</span><input type="password" id="p" autocomplete="new-password" minlength="16" required></label>
  <label class="alan"><span>Parola, bir kez daha</span><input type="password" id="p2" autocomplete="new-password" required></label>
  <label class="sec"><input type="checkbox" id="g">Parolayı göster</label><p class="hata" role="alert"></p><button class="dugme">Parolayı kaydet</button></form>${yenile?'<button class="bag" id="don">Vazgeç</button>':''}</div>`;
  $('#g').onchange=e=>['#p','#p2'].forEach(s=>$(s).type=e.target.checked?'text':'password');
  if(yenile)$('#don').onclick=kapi;
  ekran.querySelector('form').onsubmit=async e=>{e.preventDefault();
    if($('#p').value!==$('#p2').value)return $('.hata').textContent='İki parola aynı değil.';
    const d=$('.dugme');d.disabled=true;d.textContent='Hazırlanıyor';
    const a=await anahtarUret($('#p').value),m='MFA1.'+b64(new TextEncoder().encode(JSON.stringify(a)));koy('kurulum',m);kurulumMetni(m)};
}
function kurulumMetni(m){
  ekran.innerHTML=`<div class="kapi"><header class="bas"><h1>Son adım</h1><p class="alt-yazi">Parolan hazır. Programın yüklenmesi için bu metni Claude sohbetine yapıştır. İçinde parolan yok.</p></header>
  <p class="metin">${esc(m)}</p><button class="dugme" id="k">Kurulum metnini kopyala</button><button class="dugme ikinci" id="y">Yüklendi mi, kontrol et</button><button class="bag" id="b">Baştan başla</button></div>`;
  $('#k').onclick=async()=>bildir(await kopyala(m)?'Kopyalandı':'Kopyalanamadı, metni elle seç');
  $('#y').onclick=async()=>{await basla();if(!dosya)bildir('Program henüz yüklenmedi')};
  $('#b').onclick=()=>{localStorage.removeItem(ON+'kurulum');dosya?kurulum(true):kurulum()};
}

/* ortak */
const SEK=[['bugun','Bugün'],['hafta','Hafta'],['ilerleme','İlerleme'],['hareketler','Hareketler']];
function ciz(){
  alt.innerHTML=SEK.map(([k,a])=>`<button data-s="${k}" ${k===sekme?'aria-current="page"':''}>${a}</button>`).join('');
  ({bugun,hafta,ilerleme,hareketler})[sekme]();
}
alt.onclick=e=>{const s=e.target.closest('[data-s]')?.dataset.s;if(!s)return;if(s==='bugun')secili=null,acikHar=null,kademe=null;sekme=s;ciz();scrollTo(0,0)};
const cizim=k=>{const c=CIZ[k];return c?`<div class="cizim">${c.kare.map(([y,s])=>`<figure><svg viewBox="30 ${c.top} 280 ${c.h}" aria-hidden="true">${s}</svg><figcaption>${esc(y)}</figcaption></figure>`).join('')}</div>`:''};
const seansBul=()=>{const b=iso(new Date()),l=V.seanslar;return l.find(s=>s.id===secili)||l.find(s=>s.id>=b)||l.at(-1)};

/* yüklü bar */
const PLK=[[25,'#a3121a',118,17],[20,'#1766d6',118,15],[15,'#ffc928',118,13],[10,'#17a052',118,11],[5,'#fff',74,11],[2.5,'#a3121a',58,9],[1.25,'#d9d2d0',46,8]];
const BARLAR=[9,15,20];
// Bu barla yüklenebilen en yakın kilo; tam ortadaysa hafif olan. Gerekirse tek yana 1,25 fazla takılır.
const enYakin=(kg,bar)=>kg==null?kg:bar+1.25*Math.max(0,Math.ceil((kg-bar)/1.25-.5-1e-9));
const barli=h=>h.bolum==='ana'||h.bar===true;
const baraGore=(s,bar)=>({...s,hareketler:s.hareketler.map(h=>{if(!barli(h))return h;const c=x=>({...x,kg:enYakin(x.kg,bar),plan:x.kg});return{...h,setler:h.setler.map(c),isinma:h.isinma?.map(c)}})});
function plakalar(kg,bar){let k=(kg-bar)/2;const o=[];for(const p of PLK)while(k>=p[0]-1e-6){o.push(p);k-=p[0]}return{o,artan:k>.01}}
function barHtml(kg,plan,bar){
  const tek=Math.round((kg-bar)/1.25)%2===1,{o}=plakalar(kg-(tek?1.25:0),bar);
  const yan=l=>{let p='',x=0;l.forEach(([,r,h,w])=>{p+=`<rect x="${x}" y="${75-h/2}" width="${w}" height="${h}" rx="3" fill="${r}" stroke="#fff" stroke-width="1.5"/>`;x+=w+2});
    return`<rect x="-26" y="72" width="22" height="6" fill="#4a2b28"/><rect x="-6" y="65" width="5" height="20" rx="1" fill="#4a2b28"/><rect x="${x}" y="70" width="${Math.max(70-x,14)}" height="10" rx="2" fill="#4a2b28"/>${p}`};
  return `<div class="bar" role="img" aria-label="Bar toplam ${say(kg)} kilo"><svg viewBox="0 0 390 150"><g transform="translate(306 0)">${yan(tek?[...o,PLK.at(-1)]:o)}</g><g transform="translate(84 0) scale(-1 1)">${yan(o)}</g></svg><div class="kilo ${say(kg).length>4?'uzun':''}"><span><b>${say(kg)}</b><small>kg</small></span></div></div>
  <p class="yan">${o.length?`Her yana <b>${o.map(p=>say(p[0])).join(' + ')} kg</b>${tek?', tek yana <b>1,25 kg</b> daha':''}`:tek?'Tek yana <b>1,25 kg</b>':'Boş bar'}</p>${kg!==plan?`<p class="yan">Plan ${say(plan)} kg, bu barla en yakını ${say(kg)} kg</p>`:''}`;
}

/* maç durumu: seansın mac.bugun / mac.dun bilgisine göre set azaltılır, hareket çıkar veya eklenir */
const MAC=[['','Maç yok'],['bugun','Bu akşam maç var'],['dun','Dün maç oynadım']];
function macaGore(s,d){const m=d&&s.mac?.[d];if(!m)return s;
  const kalan=s.hareketler.filter(h=>!m.cikar?.includes(h.id)).map(h=>m.set?.[h.id]?{...h,setler:h.setler.slice(0,m.set[h.id])}:h),y=kalan.findIndex(h=>h.bolum==='core');
  return{...s,hareketler:[...kalan.slice(0,y<0?kalan.length:y),...(m.ekle||[]),...(y<0?[]:kalan.slice(y))]}}

/* bugün */
const OLCEK={sn:['sn','Saniye'],m:['m','Metre']};
const birim=h=>OLCEK[h.birim]?' '+OLCEK[h.birim][0]:'',taraf=h=>h.taraf?` / ${h.taraf}`:'';
function ozet(h){const s=h.setler[0],ayni=h.setler.every(x=>x.kg===s.kg&&x.t===s.t);
  return `${h.setler.length} set, ${ayni?s.t:h.setler.map(x=>x.t).join('-')}${birim(h)||' tekrar'}${taraf(h)}${s.kg!=null?`, ${ayni?say(s.kg):h.setler.map(x=>say(x.kg)).join('-')} kg`:''}`}
function girdi(s){const g=al('g:'+s.id,{});g.h??={};return g}
const satir=(g,h,i)=>({kg:h.setler[i].kg,t:h.setler[i].t,rpe:'',ok:false,...(g.h[h.id]?.[i]||{})});
const biten=(g,h)=>h.setler.filter((_,i)=>satir(g,h,i).ok).length;
const TIK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l5 5L19 7"/></svg>';
const RPE=['',5,5.5,6,6.5,7,7.5,8,8.5,9,9.5,10];
function harHtml(g,h){
  const b=biten(g,h),t=b===h.setler.length,kgVar=h.kgAlan!==false;
  return `<details class="har ${t?'tamam':''}" data-h="${h.id}" ${acikHar===h.id?'open':''}><summary><span class="ad">${esc(h.ad)}${h.yeni?'<span class="yeni">Yeni</span>':''}</span><span class="ozet">${esc(ozet(h))}</span><span class="durum">${t?'Tamam':b?`${b}/${h.setler.length}`:''}</span></summary><div class="ic">
  ${cizim(h.cizim)}
  <table class="setler"><thead><tr><th>Set</th>${kgVar?'<th>Kilo</th>':''}<th>${OLCEK[h.birim]?.[1]||'Tekrar'}</th><th class="r">RPE</th><th></th></tr></thead><tbody>${h.setler.map((_,i)=>{const s=satir(g,h,i);return`<tr data-i="${i}"><td>${i+1}</td>${kgVar?`<td><input data-a="kg" inputmode="decimal" aria-label="${i+1}. set kilo" placeholder="kg" value="${s.kg==null?'':say(s.kg)}"></td>`:''}<td><input data-a="t" inputmode="numeric" aria-label="${i+1}. set ${(OLCEK[h.birim]?.[1]||'Tekrar').toLowerCase()}" value="${esc(s.t)}"></td><td><select data-a="rpe" aria-label="${i+1}. set RPE">${RPE.map(r=>`<option value="${r}" ${String(s.rpe)===String(r)?'selected':''}>${r===''?'–':say(r)}</option>`).join('')}</select></td><td><button class="isaret" data-ok aria-pressed="${!!s.ok}" aria-label="${i+1}. set yapıldı">${TIK}</button></td></tr>`}).join('')}</tbody></table>
  <ul class="bilgi"><li>Hedef RPE ${esc(h.rpe)}, dinlenme ${sure(h.din)}</li>${(h.not||[]).map(n=>`<li>${esc(n)}</li>`).join('')}</ul>${h.ayar?`<p class="ayar">${esc(h.ayar)}</p>`:''}</div></details>`;
}
const sure=n=>n>=60?`${Math.floor(n/60)} dk${n%60?` ${n%60} sn`:''}`:`${n} sn`;
const kisa=(ad,l)=>`<details class="har"><summary><span class="ad">${ad}</span><span class="ozet">${l.length} hareket</span></summary><div class="ic">${l.map(m=>`<p style="margin:14px 0 8px"><b>${esc(m.ad)}</b> <span class="soluk">${esc(m.doz)}</span></p>${cizim(m.cizim)}`).join('')}</div></details>`;
function bugun(){
  const asil=seansBul();if(!asil)return ekran.innerHTML='<header class="bas"><h1>Seans yok</h1><p class="alt-yazi">Yeni program yüklenince burada görünür.</p></header>';
  const g=girdi(asil),bar=g.bar||20,mac=g.mac||'',s=baraGore(macaGore(asil,mac),bar),ana=s.hareketler.find(h=>h.bolum==='ana'),b=iso(new Date());
  const kad=ana?[...(ana.isinma||[]),{...ana.setler[0],is:1}]:[];
  if(kademe==null||kademe>=kad.length)kademe=kad.length-1;
  const RENK={ana:'',yardimci:'mavi',core:'yesil'},bol=(k,ad)=>{const l=s.hareketler.filter(h=>h.bolum===k);return l.length?`<section class="pano ${RENK[k]}"><h2>${ad}</h2>${l.map(h=>harHtml(g,h)).join('')}</section>`:''};
  ekran.innerHTML=`<header class="bas"><h1>${esc(s.ad)}</h1><p class="alt-yazi">${s.id===b?'Bugün, ':''}${uzun(s.id)}. ${esc(s.blok)}</p>
  ${ana?`<div id="barKutu">${barHtml(kad[kademe].kg,kad[kademe].plan,bar)}</div><div class="barsec" role="group" aria-label="Bar ağırlığı"><span>Bar</span>${BARLAR.map(x=>`<button data-bar="${x}" aria-pressed="${x===bar}">${say(x)} kg</button>`).join('')}</div><div class="kademe" role="group" aria-label="Isınma ve çalışma kilosu">${kad.map((k,i)=>`<button data-k="${i}" aria-pressed="${i===kademe}"><b>${say(k.kg)} × ${k.t}</b><span>${k.is?`${ana.setler.length} çalışma seti`:'ısınma'}</span></button>`).join('')}</div>`:''}</header>
  ${s.amac?`<p class="amac">${esc(s.amac)}</p>`:''}
  ${asil.mac?`<section class="macsec"><h2>Maç durumu</h2><div role="group" aria-label="Maç durumu">${MAC.map(([k,a])=>`<button data-mac="${k}" aria-pressed="${k===mac}">${a}</button>`).join('')}</div>${mac&&asil.mac[mac]?.not?`<ul class="bilgi">${asil.mac[mac].not.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:''}</section>`:''}
  <section class="pano sari"><h2>Başlamadan</h2>${kisa('Mobilite',s.mobilite)}</section>
  ${bol('ana','Ana hareket')}${bol('yardimci','Yardımcı hareketler')}${bol('core','Core')}
  <section class="pano sari"><h2>Bitirirken</h2>${kisa('Esneme',s.esneme)}</section>
  <section class="bolum"><h2>Seans sonucu</h2><label class="alan"><span>Uyku, saat</span><input id="uyku" inputmode="decimal" value="${esc(g.uyku)}"></label><label class="alan"><span>Ağrı veya zorlanma</span><input id="agri" value="${esc(g.agri)}" placeholder="Yoksa boş bırak"></label><label class="alan"><span>Not</span><textarea id="not">${esc(g.not)}</textarea></label>
  <button class="dugme" id="sonuc">Sonucu kopyala</button><p class="alt-yazi">Kopyaladıktan sonra Claude sohbetine yapıştır. İşaretlemediğin setler yapılmadı sayılır.</p></section>`;
  const kaydet=()=>{if(!koy('g:'+s.id,g))bildir('Bu telefonda kayıt yapılamıyor')};
  const yaz=(el,yama)=>{const h=s.hareketler.find(x=>x.id===el.closest('.har').dataset.h),i=+el.closest('tr').dataset.i;(g.h[h.id]??={})[i]={...satir(g,h,i),...yama};kaydet();return[h,i]};
  ekran.querySelectorAll('.setler [data-a]').forEach(el=>el.onchange=()=>{const a=el.dataset.a;yaz(el,{[a]:a==='kg'?oku(el.value):el.value})});
  ekran.querySelectorAll('[data-ok]').forEach(el=>el.onclick=()=>{
    const ok=el.getAttribute('aria-pressed')!=='true',[h]=yaz(el,{ok}),d=el.closest('.har'),n=biten(g,h),t=n===h.setler.length;
    el.setAttribute('aria-pressed',ok);d.classList.toggle('tamam',t);d.querySelector('.durum').textContent=t?'Tamam':n?`${n}/${h.setler.length}`:'';
    if(!ok)return;const sira=s.hareketler,sonra=sira[sira.indexOf(h)+1];
    if(!t||sonra)sayacBasla(h.din,t?`Sırada ${sonra.ad}`:`${h.ad}, ${n+1}. set`)});
  ekran.querySelectorAll('.har[data-h]').forEach(d=>d.ontoggle=()=>{if(d.open)acikHar=d.dataset.h;else if(acikHar===d.dataset.h)acikHar=null});
  ekran.querySelectorAll('[data-k]').forEach(el=>el.onclick=()=>{kademe=+el.dataset.k;$('#barKutu').innerHTML=barHtml(kad[kademe].kg,kad[kademe].plan,bar);ekran.querySelectorAll('[data-k]').forEach(x=>x.setAttribute('aria-pressed',x===el))});
  ekran.querySelectorAll('[data-mac]').forEach(el=>el.onclick=()=>{if(el.dataset.mac===mac)return;g.mac=el.dataset.mac;kaydet();const yer=scrollY;bugun();scrollTo(0,yer);$(`[data-mac="${g.mac}"]`).focus({preventScroll:true})});
  // Bar değişince yapılmamış setlerin elle değiştirilmemiş kilosu yeni bara göre hesaplanır.
  ekran.querySelectorAll('[data-bar]').forEach(el=>el.onclick=()=>{const y=+el.dataset.bar;if(y===bar)return;
    for(const h of s.hareketler.filter(barli))h.setler.forEach((x,i)=>{const k=g.h[h.id]?.[i];if(k&&!k.ok&&k.kg===x.kg)delete k.kg});
    g.bar=y;kaydet();const yer=scrollY;bugun();scrollTo(0,yer);$(`[data-bar="${y}"]`).focus({preventScroll:true})});
  ['uyku','agri','not'].forEach(k=>$('#'+k).oninput=e=>{g[k]=e.target.value;kaydet()});
  $('#sonuc').onclick=async()=>bildir(await kopyala(sonucMetni(s,g))?'Kopyalandı, sohbete yapıştır':'Kopyalanamadı');
}
function sonucMetni(s,g){
  const l=[`MyFitApp sonucu: ${noktali(s.id)} ${s.ad}`];
  for(const h of s.hareketler){const y=h.setler.map((_,i)=>satir(g,h,i)).filter(x=>x.ok);
    l.push(`- ${h.ad}: ${y.length?y.map(x=>`${x.kg!=null?say(x.kg)+'×':''}${x.t}${birim(h)}${x.rpe!==''?` RPE ${say(x.rpe)}`:''}`).join(', ')+taraf(h)+(y.length<h.setler.length?` (${y.length}/${h.setler.length} set)`:''):'yapılmadı'}`)}
  if(g.mac)l.push(`Maç: ${g.mac==='dun'?'dün oynandı':'bu akşam var'}`);
  if(g.bar&&g.bar!==20)l.push(`Bar: ${say(g.bar)} kg`);
  l.push(`Uyku: ${g.uyku||'yazılmadı'}`,`Ağrı: ${g.agri||'yok'}`);if(g.not)l.push(`Not: ${g.not}`);for(const x of bekleyen())l.push(`Vücut ${olcumYaz(x)}`);return l.join('\n');
}

/* dinlenme sayacı */
let bitis=0,tik,ses;
function sayacBasla(sn,yazi){
  bitis=Date.now()+sn*1000;try{ses??=new AudioContext();ses.resume()}catch{}
  sayacEl.hidden=false;sayacEl.className='';
  sayacEl.innerHTML=`<div><b role="timer"></b><span>${esc(yazi)}</span><button data-e>+30 sn</button><button data-x>Kapat</button></div>`;
  sayacEl.querySelector('[data-e]').onclick=()=>{bitis=Math.max(bitis,Date.now())+30000;sayacEl.className='';clearInterval(tik);tik=setInterval(adim,250);adim()};
  sayacEl.querySelector('[data-x]').onclick=()=>{clearInterval(tik);sayacEl.hidden=true};
  clearInterval(tik);tik=setInterval(adim,250);adim();
}
function adim(){
  const k=Math.max(0,Math.ceil((bitis-Date.now())/1000));sayacEl.querySelector('b').textContent=`${Math.floor(k/60)}:${String(k%60).padStart(2,'0')}`;
  if(k)return;clearInterval(tik);sayacEl.className='bitti';navigator.vibrate?.([200,100,200]);
  try{const o=ses.createOscillator(),v=ses.createGain();o.frequency.value=880;v.gain.setValueAtTime(.2,ses.currentTime);v.gain.exponentialRampToValueAtTime(.001,ses.currentTime+.5);o.connect(v).connect(ses.destination);o.start();o.stop(ses.currentTime+.5)}catch{}
}

/* hafta */
function hafta(){
  const b=iso(new Date());
  ekran.innerHTML=`<header class="bas"><h1>Bu hafta</h1><p class="alt-yazi">${esc(V.blok)}</p></header><ul class="gunler">${V.hafta.map(g=>{const d=tar(g.tarih),v=V.seanslar.some(s=>s.id===g.tarih),e=v?'button':'div';
    return`<li><${e} class="gun ${g.tarih===b?'bugun':''}" ${v?`data-git="${g.tarih}"`:''}><span class="tar"><b>${d.getDate()}</b>${GK[d.getDay()]}</span><span><strong>${esc(g.ad)}</strong><span class="soluk">${esc(g.odak||'')}</span>${g.mac?`<span class="soluk">Maç ${esc(g.mac)}</span>`:''}</span><span class="son ${g.yapildi?'ok':''}">${g.yapildi?'Yapıldı':v?'Aç':''}</span></${e}>${g.sonuc?`<ul class="sonuc">${g.sonuc.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</li>`}).join('')}</ul>${V.haftaNot?`<p class="ayar">${esc(V.haftaNot)}</p>`:''}`;
  ekran.querySelectorAll('[data-git]').forEach(x=>x.onclick=()=>{secili=x.dataset.git;sekme='bugun';kademe=acikHar=null;ciz();scrollTo(0,0)});
}

/* vücut ölçüleri: yüklenmiş ölçümler + bu telefonda girilenler */
const ALAN=[['kilo','Kilo','kg',40,200],['yag','Yağ oranı','%',3,60],['kas','Kas kütlesi','kg',20,120],['bel','Bel','cm',50,180]];
const olcu=(k,n)=>k==='yag'?`%${say(n)}`:`${say(n)} ${k==='bel'?'cm':'kg'}`;
const ortalama=l=>l.length?Math.round(l.reduce((a,b)=>a+b,0)/l.length*10)/10:null;
const gunOnce=(t,n)=>{const d=tar(t);d.setDate(d.getDate()-n);return iso(d)};
function olcumler(){
  const m={};for(const o of V.vucut?.olcum||[])m[o.tarih]={...o};
  for(const[t,o]of Object.entries(al('vucut',{})))m[t]={...m[t],...o,tarih:t};
  return Object.values(m).sort((a,b)=>a.tarih<b.tarih?-1:1)}
const bekleyen=()=>Object.entries(al('vucut',{})).filter(([t,o])=>{const y=(V.vucut?.olcum||[]).find(x=>x.tarih===t);return!y||ALAN.some(([k])=>o[k]!=null&&o[k]!==y[k])}).sort((a,b)=>a[0]<b[0]?-1:1);
const olcumYaz=([t,o])=>`${noktali(t)}: ${ALAN.filter(([k])=>o[k]!=null).map(([k])=>(k==='kilo'?'':({yag:'yağ ',kas:'kas ',bel:'bel '})[k])+olcu(k,o[k])).join(', ')}`;
function kiloGraf(l){
  if(l.length<2)return'';
  const W=360,H=120,g=l.map(o=>+tar(o.tarih)),ort=l.map(o=>ortalama(l.filter(x=>x.tarih<=o.tarih&&x.tarih>gunOnce(o.tarih,7)).map(x=>x.kilo)));
  const kg=l.map(o=>o.kilo),mn=Math.min(...kg),mx=Math.max(...kg),X=i=>10+(W-20)*(g[i]-g[0])/(g.at(-1)-g[0]),Y=k=>H-24-(H-44)*((k-mn)/((mx-mn)||1));
  return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Kilo, ${say(kg[0])} kilodan ${say(kg.at(-1))} kiloya"><line x1="0" x2="${W}" y1="${H-14}" y2="${H-14}" stroke="var(--s)"/>${l.map((o,i)=>`<circle cx="${X(i)}" cy="${Y(o.kilo)}" r="3.5" fill="var(--c-uzak)"/>`).join('')}<polyline points="${ort.map((k,i)=>`${X(i)},${Y(k)}`).join(' ')}" fill="none" stroke="var(--k)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><text x="0" y="${H+4}">${noktali(l[0].tarih).slice(0,5)}</text><text x="${W}" y="${H+4}" text-anchor="end">${noktali(l.at(-1).tarih).slice(0,5)}</text></svg><p class="soluk">Çizgi 7 günlük ortalama, noktalar tek tek ölçümler.</p>`}
function vucutHtml(){
  const v=V.vucut;if(!v)return'';
  const b=iso(new Date()),l=olcumler(),acik=b>=v.baslangic,yeni=l.filter(o=>o.tarih>=v.baslangic&&o.kilo!=null),bek=bekleyen();
  const son=k=>l.filter(o=>o[k]!=null).at(-1),yag=son('yag'),kalan=yag?Math.round((yag.yag-v.hedefYag)*10)/10:null;
  const bu=ortalama(yeni.filter(o=>o.tarih>gunOnce(b,7)).map(o=>o.kilo)),once=ortalama(yeni.filter(o=>o.tarih<=gunOnce(b,7)&&o.tarih>gunOnce(b,14)).map(o=>o.kilo));
  const fark=bu!=null&&once!=null?Math.round((bu-once)*10)/10:null;
  return`<section class="graf pano duz" id="vucut"><h2>Vücut</h2><dl class="olcu">${ALAN.map(([k,ad])=>{const o=son(k);return`<div><dt>${ad}</dt><dd>${o?olcu(k,o[k]):'–'}</dd><dd class="soluk">${o?noktali(o.tarih):'Ölçüm yok'}</dd></div>`}).join('')}</dl>
  ${kiloGraf(yeni)}
  <ul class="bilgi">${bu!=null?`<li>Son 7 günün ortalaması ${say(bu)} kg${fark==null?'':fark?`, önceki haftadan ${say(Math.abs(fark))} kg ${fark<0?'az':'fazla'}`:', önceki haftayla aynı'}</li>`:''}${kalan==null?'':`<li>${kalan>0?`%${say(v.hedefYag)} yağ hedefine ${say(kalan)} puan var`:`%${say(v.hedefYag)} yağ hedefine ulaştın`}</li>`}<li>Boy ${v.boy} cm</li></ul>
  ${acik?`<form id="olcum" novalidate><label class="alan"><span>Ölçüm günü</span><input type="date" name="tarih" value="${b}" min="${v.baslangic}" max="${b}"></label><div class="uclu">${ALAN.map(([k,ad,br])=>`<label class="alan"><span>${{yag:'Yağ',kas:'Kas'}[k]||ad}, ${br}</span><input name="${k}" inputmode="decimal" autocomplete="off"></label>`).join('')}</div><p class="alt-yazi">Kiloyu haftada 2-3 sabah, diğerlerini 2 haftada bir, aç karnına ölç. Ölçmediğini boş bırak.</p><p class="hata" role="alert"></p><button class="dugme">Ölçümü kaydet</button></form>
  ${bek.length?`<h3>Henüz gönderilmeyenler</h3><ul class="bek">${bek.map(x=>`<li><span>${olcumYaz(x)}</span><button class="bag" data-sil="${x[0]}" aria-label="${noktali(x[0])} ölçümünü sil">Sil</button></li>`).join('')}</ul><button class="dugme ikinci" id="olcumKopya">Ölçümleri kopyala</button><p class="alt-yazi">Seans sonucunu kopyalarsan bunlar da içinde gelir.</p>`:''}`:`<p class="ayar">Takip ${uzun(v.baslangic)} günü başlıyor. O gün ölçüm girme alanı burada açılır.</p>`}</section>`}
function vucutBagla(){
  const f=$('#olcum');if(!f)return;
  const yenile=()=>{const y=scrollY;ilerleme();scrollTo(0,y)};
  f.onsubmit=e=>{e.preventDefault();const o={},t=f.tarih.value,h=$('#olcum .hata');h.textContent='';
    if(!t||t<f.tarih.min||t>f.tarih.max)return h.textContent=`Ölçüm günü ${noktali(f.tarih.min)} ile bugün arasında olmalı.`;
    for(const[k,ad,,mn,mx]of ALAN){const m=f[k].value.trim();if(!m)continue;const n=/^\d+([.,]\d+)?$/.test(m)?oku(m):null;if(n==null||n<mn||n>mx)return h.textContent=`${ad} ${mn} ile ${mx} arasında bir sayı olmalı.`;o[k]=n}
    if(!Object.keys(o).length)return h.textContent='En az bir ölçüm yaz.';
    const d=al('vucut',{});d[t]={...d[t],...o};if(!koy('vucut',d))return bildir('Bu telefonda kayıt yapılamıyor');yenile();bildir('Ölçüm kaydedildi')};
  ekran.querySelectorAll('[data-sil]').forEach(x=>x.onclick=()=>{const d=al('vucut',{});delete d[x.dataset.sil];koy('vucut',d);yenile();bildir('Ölçüm silindi')});
  if($('#olcumKopya'))$('#olcumKopya').onclick=async()=>bildir(await kopyala(['MyFitApp ölçümü',...bekleyen().map(x=>'- '+olcumYaz(x))].join('\n'))?'Kopyalandı, sohbete yapıştır':'Kopyalanamadı')}

/* ilerleme */
function ilerleme(){
  const hep=V.ilerleme.flatMap(x=>x.n.map(n=>+tar(n[0]))),x0=Math.min(...hep),x1=Math.max(...hep);
  ekran.innerHTML=`<header class="bas"><h1>İlerleme</h1><p class="alt-yazi">Vücut ölçülerin ve ana hareketlerdeki çalışma kiloların. İçi boş noktalar deload haftası.</p></header>${vucutHtml()}${V.ilerleme.map((x,i)=>graf(x,i,x0,x1)).join('')}`;
  vucutBagla();
  ekran.querySelectorAll('.nokta').forEach(c=>{const f=()=>{const x=V.ilerleme[c.dataset.g],n=x.n[c.dataset.n];c.closest('.graf').querySelector('output').textContent=`${noktali(n[0])}: ${say(n[1])} kg, ${n[2]}${n[3]?', deload':''}`};c.onclick=f;c.onfocus=f});
}
function graf(x,gi,x0,x1){
  const W=360,H=120,kg=x.n.map(n=>n[1]),mn=Math.min(...kg),mx=Math.max(...kg),X=t=>10+(W-20)*((+tar(t)-x0)/((x1-x0)||1)),Y=k=>H-24-(H-44)*((k-mn)/((mx-mn)||1));
  const calis=x.n.filter(n=>!n[3]),son=calis.at(-1);
  return`<section class="graf pano ${['','mavi','sari','yesil'][gi%4]}"><header><h2>${esc(x.ad)}</h2><b>${say(son[1])} kg</b></header><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(x.ad)}, ${say(calis[0][1])} kilodan ${say(son[1])} kiloya"><line x1="0" x2="${W}" y1="${H-14}" y2="${H-14}" stroke="var(--s)"/>
  <polyline points="${calis.map(n=>`${X(n[0])},${Y(n[1])}`).join(' ')}" fill="none" stroke="var(--k)" stroke-width="2.5" stroke-linejoin="round"/>
  ${x.n.map((n,i)=>`<g class="nokta" data-g="${gi}" data-n="${i}" tabindex="0" role="button" aria-label="${noktali(n[0])} ${say(n[1])} kilo"><circle cx="${X(n[0])}" cy="${Y(n[1])}" r="18" fill="transparent"/><circle cx="${X(n[0])}" cy="${Y(n[1])}" r="5" fill="${n[3]?'var(--t)':'var(--k)'}" stroke="${n[3]?'var(--soluk)':'var(--k)'}" stroke-width="2"/></g>`).join('')}
  <text x="0" y="${H+4}">${noktali(iso(new Date(x0))).slice(0,5)}</text><text x="${W}" y="${H+4}" text-anchor="end">${noktali(iso(new Date(x1))).slice(0,5)}</text></svg><output>Ayrıntı için noktaya dokun</output></section>`;
}

/* hareketler */
function hareketler(){
  const l=Object.entries(CIZ).sort((a,b)=>a[1].ad.localeCompare(b[1].ad,'tr'));
  ekran.innerHTML=`<header class="bas"><h1>Hareketler</h1></header><label class="alan"><span>Hareket ara</span><input type="search" id="ara"></label><div class="pano">${l.map(([k,c])=>`<details class="har" data-ad="${esc(c.ad.toLocaleLowerCase('tr'))}"><summary><span class="ad">${esc(c.ad)}</span></summary><div class="ic">${cizim(k)}</div></details>`).join('')}</div><p class="soluk" id="yok" hidden>Bu adla hareket yok.</p>
  <section class="bolum"><h2>Bu cihaz</h2><button class="dugme ikinci" id="kilit">Kilitle</button><p class="alt-yazi">Sonraki açılışta parola sorulur.</p></section>`;
  $('#ara').oninput=e=>{const q=e.target.value.toLocaleLowerCase('tr').trim();let v=0;ekran.querySelectorAll('.har').forEach(d=>{d.hidden=!d.dataset.ad.includes(q);v+=!d.hidden});$('#yok').hidden=v>0};
  $('#kilit').onclick=async()=>{await unut();V=anahtar=null;sekme='bugun';clearInterval(tik);sayacEl.hidden=true;kapi();scrollTo(0,0)};
}

/* yenile: programı ağdan alır, ekranı ve sayacı korur; uygulamanın yeni sürümü varsa sayfayı yeniden açar */
const yenileEl=$('#yenile');
yenileEl.onclick=async()=>{
  if(yenileEl.getAttribute('aria-busy')==='true')return;yenileEl.setAttribute('aria-busy','true');
  try{
    let y;try{const r=await fetch('veri.json?yenile='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(10000)});if(!r.ok)throw 0;y=await r.json()}catch{return bildir('Bağlantı yok, yenilenemedi')}
    if(!V)return;
    if(y.anahtar.acik!==dosya.anahtar.acik)return location.reload();
    const yeni=JSON.stringify(y.paket)!==JSON.stringify(dosya.paket),eski=dosya,yer=scrollY;
    dosya=y;try{await ac(anahtar)}catch{dosya=eski;return bildir('Program açılamadı, eskisi duruyor')}
    scrollTo(0,yer);bildir(yeni?'Program güncellendi':'Program zaten güncel');
    const k=await navigator.serviceWorker?.getRegistration().catch(()=>{});
    if(k){const s=k.active;await k.update().catch(()=>{});if(k.installing||k.waiting||k.active!==s)navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true})}
  }finally{yenileEl.removeAttribute('aria-busy')}
};

if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
basla();
