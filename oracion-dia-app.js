'use strict';
// Mis oraciones v3.1 (30): Oración para empezar el día (aprobada en preview-oracion-dia).
// Banner fino de 6:00 a 12:00 (hora local), bajo la cabecera: la corona de Adviento no comparte sitio.
// Toque abre la oración; ✕ o un desliz hacia arriba la cierra; si se ignora, se recoge sola.
// Como mucho una vez al día. Clave nueva y solo aditiva: diaBannerVisto = "AAAA-MM-DD".
// No renombra ni borra ninguna clave existente. El atajo del menú ☰ lo añade v3.js.
// La ficha usa el lector habitual de la app (atrás del móvil = goHome, como el resto).
(()=>{
if(document.getElementById('odBan'))return;
const $=id=>document.getElementById(id);
const T=(es,en)=> (window.moT?moT(es,en):(window.MO_LANG==='en'?en:es));
const REDUCED=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ID='oracion-empezar-dia';
const MORNING_START=6, MORNING_END=12, BANNER_MS=5500;
const FR={
 src:'frescos/gloriosos-1.webp',
 url:'https://commons.wikimedia.org/wiki/File:Piero_della_Francesca_-_Resurrection_-_WGA17609.jpg',
 es:'Resurrección · Piero della Francesca, h. 1463–1465 · Museo Civico, Sansepolcro · Dominio público',
 en:'The Resurrection · Piero della Francesca, c. 1463–1465 · Museo Civico, Sansepolcro · Public domain'
};
const LAB={es:['Padre nuestro','Ave María','Gloria'],en:['Our Father','Hail Mary','Glory Be']};

const pad=n=>String(n).padStart(2,'0');
const now=()=>{try{if(window.__MO_DIA_NOW)return new Date(window.__MO_DIA_NOW);if(window.MO&&MO._diaNow)return new Date(MO._diaNow)}catch(e){}return new Date()};
const todayKey=(d)=>{d=d||now();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const isMorning=()=>{const d=now(),t=d.getHours()+d.getMinutes()/60;return t>=MORNING_START&&t<MORNING_END};

let seen=null;
try{const v=localStorage.getItem('diaBannerVisto');if(typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v))seen=v}catch(e){}
const saveSeen=()=>{seen=todayKey();try{localStorage.setItem('diaBannerVisto',seen)}catch(e){}};

/* ---------- banner ---------- */
const home=$('home');
const header=home&&home.querySelector(':scope > header, header');
const host=document.createElement('div');
host.className='odBanHost';host.id='odBanHost';
host.innerHTML=`<div class="odBan" id="odBan" role="dialog" aria-hidden="true" aria-labelledby="odBanTx" data-noi18n="1">
  <button type="button" class="odBanOpen" id="odBanOpen">
    <span class="odSun" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <g class="odSunRays"><path d="M12 2v2.4M12 19.6V22M4.93 4.93l1.7 1.7M17.37 17.37l1.7 1.7M2 12h2.4M19.6 12H22M4.93 19.07l1.7-1.7M17.37 6.63l1.7-1.7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></g>
        <circle class="odSunCore" cx="12" cy="12" r="4.1" fill="currentColor"/>
      </svg>
    </span>
    <span class="odBanTx" id="odBanTx"></span>
  </button>
  <button type="button" class="odBanX" id="odBanX">✕</button>
</div>`;
if(header&&header.parentNode)header.after(host);
else if(home)home.insertBefore(host,home.firstChild);

function paintBanText(){
  const tx=$('odBanTx'),op=$('odBanOpen'),x=$('odBanX');
  if(tx)tx.textContent=T('Empieza tu día aquí','Start your day here');
  if(op)op.setAttribute('aria-label',T('Abrir la oración para empezar el día','Open the prayer to begin the day'));
  if(x)x.setAttribute('aria-label',T('Cerrar','Close'));
}
paintBanText();

function bannerOn(){const el=$('odBan');return !!(el&&el.classList.contains('on'))}
function homeVisible(){return !!(home&&!home.hidden)}
let banTimer=null,banTok=0;

function hideBanner(mark){
  const el=$('odBan');if(!el)return;
  el.classList.remove('on');
  el.setAttribute('aria-hidden','true');
  if(mark)saveSeen();
  clearTimeout(banTimer);banTimer=null;
}
function showBanner(){
  if(!homeVisible())return;
  const el=$('odBan');if(!el)return;
  paintBanText();
  el.setAttribute('aria-hidden','false');
  if(REDUCED)el.classList.add('on');
  else{el.classList.remove('on');void el.offsetWidth;el.classList.add('on')}
  clearTimeout(banTimer);
  const tok=++banTok;
  banTimer=setTimeout(()=>{if(tok===banTok)hideBanner(true)},BANNER_MS);
}
function maybeBanner(){
  if(!homeVisible()||!isMorning()||seen===todayKey()){if(bannerOn())hideBanner(false);return}
  if(!bannerOn())showBanner();
}

(function swipe(){
  const el=$('odBan');if(!el)return;
  let y0=null,t0=0;
  el.addEventListener('touchstart',e=>{const t=e.changedTouches[0];y0=t.clientY;t0=Date.now()},{passive:true});
  el.addEventListener('touchend',e=>{
    if(y0==null)return;const t=e.changedTouches[0],dy=t.clientY-y0,dt=Date.now()-t0;y0=null;
    if(dy<-36&&dt<800){e.preventDefault();hideBanner(true)}
  },{passive:false});
})();

function openPrayerDia(){
  hideBanner(true);
  try{if(window.MO&&typeof MO.openPrayer==='function')MO.openPrayer(ID)}
  catch(e){}
}
$('odBanOpen').onclick=openPrayerDia;
$('odBanX').onclick=e=>{e.stopPropagation();hideBanner(true)};

/* ---------- fresco en el lector habitual ---------- */
let savedEyebrow=null;
function clearFresco(){
  const fr=$('odFr'),cr=$('odCred');
  if(fr)fr.remove();if(cr)cr.remove();
  if(savedEyebrow){const eb=document.querySelector('#reader > .eyebrow');if(eb)eb.textContent=savedEyebrow;savedEyebrow=null}
  document.querySelectorAll('#passages p .odLab').forEach(n=>n.remove());
}
function decorateReader(p){
  clearFresco();
  if(!p||p.id!==ID)return;
  const title=$('readerTitle'),meta=$('readerMeta');
  if(!title)return;
  const eb=document.querySelector('#reader > .eyebrow');
  if(eb){if(!savedEyebrow)savedEyebrow=eb.textContent;eb.textContent=T('Oración de la mañana','Morning prayer')}
  const fr=document.createElement('span');fr.className='odFr';fr.id='odFr';
  fr.innerHTML='<img src="'+FR.src+'" alt="" width="800" height="600">';
  fr.querySelector('img').alt=T('Resurrección, Piero della Francesca','The Resurrection, Piero della Francesca');
  const cred=document.createElement('a');
  cred.className='odCred';cred.id='odCred';cred.target='_blank';cred.rel='noopener';
  cred.href=FR.url;cred.textContent=T(FR.es,FR.en);
  const anchor=meta||title;
  anchor.after(fr);fr.after(cred);
  const labs=T(LAB.es,LAB.en);
  const ps=[...document.querySelectorAll('#passages p')];
  // las tres últimas frases antes del Amén son Padre nuestro, Ave María y Gloria
  if(ps.length>=4){
    [ps[ps.length-4],ps[ps.length-3],ps[ps.length-2]].forEach((el,i)=>{
      if(!el||el.querySelector('.odLab'))return;
      const s=document.createElement('span');s.className='odLab';s.textContent=labs[i];
      el.insertBefore(s,el.firstChild);
    });
  }
}

const baseOpen=window.openPrayer;
if(typeof baseOpen==='function')window.openPrayer=openPrayer=function(p){
  const r=baseOpen.apply(this,arguments);
  const cur=(p&&p.id)?p:(typeof current!=='undefined'?current:null);
  if(bannerOn())hideBanner(true);
  if(cur&&cur.id===ID)decorateReader(cur);
  else clearFresco();
  return r;
};

function DiaClose(){
  if(bannerOn()){hideBanner(true);return true}
  return false;
}
window.DiaClose=DiaClose;
const baseHome=window.goHome;
if(typeof baseHome==='function')window.goHome=function(){
  if(DiaClose())return; /* atrás cierra el banner primero, sin salir del inicio */
  clearFresco();
  const r=baseHome.apply(this,arguments);
  maybeBanner();
  return r;
};

document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bannerOn()){hideBanner(true)}});

window.MO=Object.assign(window.MO||{},{
  openOracionDia:openPrayerDia,
  refreshDiaBanner:maybeBanner,
  diaBannerInfo:()=>({morning:isMorning(),seen,today:todayKey(),visible:bannerOn()})
});

setTimeout(maybeBanner,REDUCED?0:280);
})();
