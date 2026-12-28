// Kullanım: node araclar/sifrele.mjs <acik-veri.json> [kurulum-metni.txt]
// Kurulum metni yalnızca ilk kez veya parola yenilenince verilir. Açık veri depoya KONMAZ.
import {readFileSync,writeFileSync} from 'node:fs';
import {veriSifrele} from '../kripto.js';
const hedef=new URL('../veri.json',import.meta.url),[,,veri,kurulum]=process.argv;
let anahtar;
if(kurulum){
  const m=readFileSync(kurulum,'utf8').match(/MFA1\.([\w-]+)/);
  if(!m)throw Error('Kurulum metni bulunamadı');
  const a=JSON.parse(Buffer.from(m[1],'base64url'));
  if(Buffer.from(a.acik,'base64url').length!==65||a.tur<600000||!a.ozel||!a.tuz||!a.iv)throw Error('Kurulum metni eksik');
  anahtar={v:a.v,acik:a.acik,tuz:a.tuz,tur:a.tur,iv:a.iv,ozel:a.ozel};
}else anahtar=JSON.parse(readFileSync(hedef,'utf8')).anahtar;
const acik=JSON.stringify(JSON.parse(readFileSync(veri,'utf8')));
writeFileSync(hedef,JSON.stringify({anahtar,paket:await veriSifrele(acik,anahtar.acik)}));
console.log('veri.json yazıldı');
