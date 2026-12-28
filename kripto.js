// Parola hiçbir yere gönderilmez. Özel anahtar parolayla sarılır (PBKDF2 + AES-GCM);
// veri açık anahtarla şifrelenir (ECDH P-256 + HKDF + AES-GCM).
const S=crypto.subtle,TUR=600000,te=new TextEncoder(),td=new TextDecoder();
export const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const EG={name:'ECDH',namedCurve:'P-256'};
async function sarma(parola,tuz,tur){
  const k=await S.importKey('raw',te.encode(parola.normalize('NFC')),'PBKDF2',false,['deriveKey']);
  return S.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:tuz,iterations:tur},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function anahtarUret(parola){
  const c=await S.generateKey(EG,true,['deriveBits']);
  const tuz=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const oz=await S.encrypt({name:'AES-GCM',iv},await sarma(parola,tuz,TUR),await S.exportKey('pkcs8',c.privateKey));
  return {v:1,acik:b64(await S.exportKey('raw',c.publicKey)),tuz:b64(tuz),tur:TUR,iv:b64(iv),ozel:b64(oz)};
}
export async function anahtarAc(parola,a){
  const ham=await S.decrypt({name:'AES-GCM',iv:un64(a.iv)},await sarma(parola,un64(a.tuz),a.tur),un64(a.ozel));
  return S.importKey('pkcs8',ham,EG,false,['deriveBits']);
}
async function ortak(ozel,acik){
  const bit=await S.deriveBits({name:'ECDH',public:acik},ozel,256);
  const k=await S.importKey('raw',bit,'HKDF',false,['deriveKey']);
  return S.deriveKey({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(32),info:te.encode('myfitapp-veri-1')},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function veriSifrele(metin,acik64){
  const g=await S.generateKey(EG,true,['deriveBits']),iv=crypto.getRandomValues(new Uint8Array(12));
  const k=await ortak(g.privateKey,await S.importKey('raw',un64(acik64),EG,false,[]));
  return {g:b64(await S.exportKey('raw',g.publicKey)),iv:b64(iv),s:Buffer.from(await S.encrypt({name:'AES-GCM',iv},k,te.encode(metin))).toString('base64url')};
}
export async function veriAc(ozel,p){
  const k=await ortak(ozel,await S.importKey('raw',un64(p.g),EG,false,[]));
  return td.decode(await S.decrypt({name:'AES-GCM',iv:un64(p.iv)},k,un64(p.s)));
}
