/* Prueba · Corona de Adviento (página sin enlazar).
   No toca la app, ni el SW, ni ninguna clave de localStorage: aquí el «ya visto» vive solo en memoria.
   En la app iría en una clave nueva, `advientoVisto` = {y:año,n:vela} (n = 1-4 semanas, 5 = vela de Cristo), solo aditiva. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const Q=new URLSearchParams(location.search);
let LS={};try{LS={theme:localStorage.getItem('theme'),lang:localStorage.getItem('moLang')}}catch(e){}   // solo lectura
const st={lang:Q.get('lang')||(LS.lang==='en'?'en':'es'),theme:Q.get('theme')||LS.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'),sim:null,seen:{y:0,n:0},open:false};
const ix=()=>st.lang==='en'?1:0;
const REDUCED=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- fechas (genéricas para cualquier año) ---------- */
const day0=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x};
function advStart(Y){const d=new Date(Y,11,24,12);d.setDate(d.getDate()-d.getDay());d.setDate(d.getDate()-21);d.setHours(0,0,0,0);return d}   // 4.º domingo antes del 25 = domingo igual o anterior al 24, menos 3 semanas
function baptism(Y){for(let i=7;i<=13;i++){const x=new Date(Y,0,i,12);if(x.getDay()===0)return x}}                                           // domingo siguiente al 6 de enero (España)
function info(now){const Y=now.getFullYear();
 const b=baptism(Y),bEnd=new Date(Y,0,b.getDate(),23,59,59);
 if(now>=new Date(Y-1,11,24,18,0)&&now<=bEnd)return{mode:'xmas',Y:Y-1,n:5};
 if(now>=new Date(Y,11,24,18,0))return{mode:'xmas',Y,n:5};
 const a1=advStart(Y);if(now>=a1){const w=1+Math.min(3,Math.floor(Math.round((day0(now)-a1)/864e5)/7));return{mode:'advent',Y,n:w}}
 return{mode:'none',Y,n:0}}
const now=()=>st.sim||new Date();

/* ---------- textos ---------- */
const AMEN=['Amén.','Amen.'];
const W=[
{es:{name:'Primera semana',theme:'La esperanza',read:'El pueblo que andaba entre tinieblas vio una gran luz: amaneció el día a los que moraban en la sombría región de la muerte.',ref:'Isaías 9, 2',
  pr:'Señor Jesús, al encender esta primera vela queremos esperarte con esperanza. Despierta nuestro corazón y ayúdanos a reconocer tu luz en medio de la noche.'},
 en:{name:'First week',theme:'Hope',read:'The people that walked in darkness, have seen a great light: to them that dwelt in the region of the shadow of death, light is risen.',ref:'Isaiah 9:2',
  pr:'Lord Jesus, as we light this first candle we want to await you in hope. Awaken our hearts and help us recognize your light in the midst of the night.'}},
{es:{name:'Segunda semana',theme:'La paz',read:'Ya oigo la voz del que clama en el desierto: Aparejad el camino del Señor: enderezad en la soledad las sendas de nuestro Dios.',ref:'Isaías 40, 3',
  pr:'Señor Jesús, al encender esta segunda vela te pedimos que prepares nuestro corazón. Endereza nuestros caminos, perdona lo que nos separa de ti y de los demás, y danos tu paz.'},
 en:{name:'Second week',theme:'Peace',read:'The voice of one crying in the desert: Prepare ye the way of the Lord, make straight in the wilderness the paths of our God.',ref:'Isaiah 40:3',
  pr:'Lord Jesus, as we light this second candle we ask you to prepare our hearts. Make our paths straight, forgive whatever separates us from you and from one another, and give us your peace.'}},
{es:{name:'Tercera semana',theme:'La alegría · Domingo «Gaudete»',read:'Vivid siempre alegres en el Señor: vivid alegres repito. Sea vuestra modestia patente a todos los hombres: el Señor está cerca.',ref:'Filipenses 4, 4-5',
  pr:'Señor Jesús, al encender esta tercera vela, la de la alegría, nos alegramos porque estás cerca. Llena nuestro corazón de tu alegría y haz que la llevemos a quien está triste o solo.'},
 en:{name:'Third week',theme:'Joy · «Gaudete» Sunday',read:'Rejoice in the Lord always; again, I say, rejoice. Let your modesty be known to all men. The Lord is nigh.',ref:'Philippians 4:4-5',
  pr:'Lord Jesus, as we light this third candle, the candle of joy, we rejoice because you are near. Fill our hearts with your joy and let us bring it to those who are sad or alone.'}},
{es:{name:'Cuarta semana',theme:'El amor',read:'Entonces dijo María: He aquí la esclava del Señor, hágase en mí según tu palabra.',ref:'Lucas 1, 38',
  pr:'Señor Jesús, al encender esta cuarta vela, la del amor, queremos decir «sí» como María, tu Madre: hágase en nosotros según tu palabra. Prepara nuestro hogar y nuestro corazón para recibirte.'},
 en:{name:'Fourth week',theme:'Love',read:'And Mary said: Behold the handmaid of the Lord; be it done to me according to thy word.',ref:'Luke 1:38',
  pr:'Lord Jesus, as we light this fourth candle, the candle of love, we want to say “yes” as Mary your Mother did: let it be done to us according to your word. Prepare our home and our hearts to receive you.'}}];
const ANTE=['Ven, Señor Jesús.','Come, Lord Jesus.'];
const XM={es:{name:'¡Feliz Navidad!',read:'Díjoles entonces el ángel: No tenéis que temer; pues vengo a daros una nueva de grandísimo gozo para todo el pueblo; y es, que hoy os ha nacido en la ciudad de David el Salvador, que es el Cristo o Mesías, el Señor nuestro.',ref:'Lucas 2, 10-11',
  pr:'Señor Jesús, luz que brilla en la noche, hoy has nacido para nosotros. Te damos gracias porque Dios está con nosotros. Enciende en nuestro corazón la paz y el amor, y haz que seamos luz para los demás.',
  ante:'Gloria a Dios en lo más alto de los cielos, y paz en la tierra a los hombres de buena voluntad.',anteRef:'Lucas 2, 14'},
 en:{name:'Merry Christmas!',read:'And the angel said to them: Fear not; for, behold, I bring you good tidings of great joy, that shall be to all the people: For, this day, is born to you a Saviour, who is Christ the Lord, in the city of David.',ref:'Luke 2:10-11',
  pr:'Lord Jesus, light shining in the night, today you are born for us. We thank you because God is with us. Kindle peace and love in our hearts, and make us a light for others.',
  ante:'Glory to God in the highest; and on earth peace to men of good will.',anteRef:'Luke 2:14'}};
const T={es:{kick:'Corona de Adviento',xKick:['Nochebuena','Navidad · Natividad del Señor','Tiempo de Navidad'],light:n=>['primera','segunda','tercera','cuarta'][n-1],lit:'Enciende la ',candle:' vela',pray:'Oración',read:'Lectura',
  close:'Cerrar',open:'Corona de Adviento',openX:'Navidad',credFr:'Natividad · Giotto · Capilla de los Scrovegni, Padua, 1304–1306 · Dominio público',
  src:'Lecturas: Sagrada Biblia, traducción de Torres Amat (dominio público). Oración: fórmula tradicional de la corona de Adviento (devoción popular / tradición oral).',
  again:'↻ Ver otra vez el encendido (solo en la prueba)',xmasLabel:'Vela de Cristo',
  mon:['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']},
 en:{kick:'Advent wreath',xKick:['Christmas Eve','Christmas · Nativity of the Lord','Christmas season'],light:n=>['first','second','third','fourth'][n-1],lit:'Light the ',candle:' candle',pray:'Prayer',read:'Reading',
  close:'Close',open:'Advent wreath',openX:'Christmas',credFr:'Nativity · Giotto · Scrovegni Chapel, Padua, 1304–1306 · Public domain',
  src:'Readings: Douay-Rheims Bible, Challoner revision (public domain). Prayer: traditional Advent wreath formula (popular devotion / oral tradition).',
  again:'↻ Watch the lighting again (preview only)',xmasLabel:'Christ candle',
  mon:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']}};
const L=()=>T[st.lang];
const FR_URL='https://commons.wikimedia.org/wiki/File:Giotto_di_Bondone_-_No._17_Scenes_from_the_Life_of_Christ_-_1._Nativity_-_Birth_of_Jesus_-_WGA09193_adj.jpg';

/* ---------- dibujo ---------- */
const DEFS=`<defs>
<linearGradient id="advFlO" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff9d1c"/><stop offset=".55" stop-color="#ffc83a"/><stop offset="1" stop-color="#fff0a8"/></linearGradient>
<linearGradient id="advFlI" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#fffdf2"/></linearGradient>
<radialGradient id="advGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd56a" stop-opacity=".75"/><stop offset=".45" stop-color="#ffb23a" stop-opacity=".28"/><stop offset="1" stop-color="#ff9a1c" stop-opacity="0"/></radialGradient>
<radialGradient id="advHaloG" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset=".3" stop-color="#ffd877" stop-opacity=".5"/><stop offset="1" stop-color="#ffc24a" stop-opacity="0"/></radialGradient>
<linearGradient id="advC-p" x1="0" x2="1"><stop offset="0" stop-color="#9567bd"/><stop offset=".45" stop-color="#6e3f99"/><stop offset="1" stop-color="#4a2670"/></linearGradient>
<linearGradient id="advC-r" x1="0" x2="1"><stop offset="0" stop-color="#f3a8c4"/><stop offset=".45" stop-color="#e07aa4"/><stop offset="1" stop-color="#b9507d"/></linearGradient>
<linearGradient id="advC-w" x1="0" x2="1"><stop offset="0" stop-color="#fffdf4"/><stop offset=".5" stop-color="#f6ecd2"/><stop offset="1" stop-color="#d8c9a2"/></linearGradient>
<linearGradient id="advCt-p" x1="0" x2="1"><stop offset="0" stop-color="#b793d6"/><stop offset="1" stop-color="#6e3f99"/></linearGradient>
<linearGradient id="advCt-r" x1="0" x2="1"><stop offset="0" stop-color="#f9c4d8"/><stop offset="1" stop-color="#d0668f"/></linearGradient>
<linearGradient id="advCt-w" x1="0" x2="1"><stop offset="0" stop-color="#fffefa"/><stop offset="1" stop-color="#e6d9b6"/></linearGradient>
<g id="advFlame"><path d="M0 0C-8 -7 -8 -19 0 -34C8 -19 8 -7 0 0Z" fill="url(#advFlO)"/><path d="M0 -1C-4 -4 -4 -11 0 -20C4 -11 4 -4 0 -1Z" fill="url(#advFlI)"/></g>
</defs>`;
function rng(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
let LEAVES=null;
function leaves(){if(LEAVES)return LEAVES;const r=rng(11),G=['#2f6b46','#3f7f55','#25563a','#4f8f5f','#336e4a','#1f4a33'];let back='',front='',ber='';
 for(let k=0;k<170;k++){const t=k/170*2*Math.PI+r()*.04,off=(r()-.5)*24,rx=142+off,ry=48+off*.34,x=180+rx*Math.cos(t),y=205+ry*Math.sin(t);
  const ang=Math.atan2(ry*Math.cos(t),-rx*Math.sin(t))*180/Math.PI+(r()-.5)*80+(r()<.5?0:180),s=(.85+r()*.6).toFixed(2);
  const g=`<path d="M0 0C5 -6 14 -6 21 0C14 6 5 6 0 0Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(0)}) scale(${s})" fill="${G[Math.floor(r()*G.length)]}"/>`;
  if(Math.sin(t)<0)back+=g;else front+=g}
 for(let k=0;k<17;k++){const t=r()*2*Math.PI,off=(r()-.5)*16,x=180+(142+off)*Math.cos(t),y=205+(48+off*.34)*Math.sin(t);ber+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.8" fill="#b8362c"/><circle cx="${(x-.8).toFixed(1)}" cy="${(y-.9).toFixed(1)}" r=".9" fill="#ff9a8a"/>`}
 const bow=`<g transform="translate(180 252)"><path d="M0 0C-26 -16 -34 6 -22 12C-14 16 -6 8 0 0Z" fill="#9b2230"/><path d="M0 0C26 -16 34 6 22 12C14 16 6 8 0 0Z" fill="#9b2230"/><path d="M-2 4L-14 26L-6 22L-2 30ZM2 4L14 26L6 22L2 30Z" fill="#7d1823"/><circle r="5.5" fill="#d9b45e"/><circle cx="-1.5" cy="-1.5" r="1.8" fill="#fff0b0"/></g>`;
 return LEAVES={back,front:front+ber,bow}}
function candle(num,x,base,h,kind,lit,state,extra){const w=kind==='w'?20:18,top=base-h;
 return `<g class="advCandle ${state||''}${kind==='w'?' xmas':''}" data-n="${num}">
 ${kind==='w'&&lit?`<g transform="translate(${x} ${top-18})"><circle class="advHalo" r="110" fill="url(#advHaloG)"/></g>`:''}
 <rect x="${x-w/2}" y="${top}" width="${w}" height="${h}" rx="2.5" fill="url(#advC-${kind})"/>
 <ellipse cx="${x}" cy="${top}" rx="${w/2}" ry="3.3" fill="url(#advCt-${kind})"/>
 <path d="M${x-w/2+2} ${top+1}q1 9 3 9q2 0 2-8" fill="${kind==='w'?'#fffdf4':kind==='r'?'#f6b9d0':'#a37bc8'}" opacity=".8"/>
 <rect x="${x-.7}" y="${top-8}" width="1.4" height="8" rx=".7" fill="#2b2118"/>
 ${lit?`<circle class="advGl g${num%3+1}" cx="${x}" cy="${top-20}" r="${kind==='w'?46:36}" fill="url(#advGlow)"/><g transform="translate(${x} ${top-6}) scale(${kind==='w'?1.25:1.08})"><g class="advFl f${num}"><use href="#advFlame"/></g></g>`:''}
 ${state&&lit?`<g transform="translate(${x} ${top-30})"><path class="advSmoke" d="M0 0C-5 -9 5 -15 0 -24C-4 -31 3 -35 0 -42"/></g><g transform="translate(${x+4} ${top-26})"><path class="advSmoke s2" d="M0 0C4 -8 -4 -14 1 -22C4 -28 -2 -33 1 -38"/></g>`:''}
 ${extra||''}</g>`}
function stars(){return [[88,60,t=>1],[272,72,t=>2],[40,128,t=>3],[322,134,t=>4],[180,28,t=>2]].map(([x,y],i)=>`<path class="advTw t${i%4+1}" d="M${x} ${y-6}L${x+1.6} ${y-1.6}L${x+6} ${y}L${x+1.6} ${y+1.6}L${x} ${y+6}L${x-1.6} ${y+1.6}L${x-6} ${y}L${x-1.6} ${y-1.6}Z" fill="#ffe9a8"/>`).join('')}
function wreathSVG(inf,newN){const lv=leaves(),n=inf.n,xm=inf.mode==='xmas';
 const st_=k=>k===newN?'pre':'';const kind=[ 'p','p','r','p'];
 const C=[[1,40,213],[2,99,166],[3,261,166],[4,320,213]];
 const back=C.filter(c=>c[2]<200).map(c=>candle(c[0],c[1],c[2],78,kind[c[0]-1],c[0]<=n||xm,st_(c[0]))).join('');
 const front=C.filter(c=>c[2]>=200).map(c=>candle(c[0],c[1],c[2],78,kind[c[0]-1],c[0]<=n||xm,st_(c[0]))).join('');
 const mid=xm?candle(5,180,226,118,'w',true,st_(5)):'';
 return `<svg class="advWreath" viewBox="0 0 360 290" role="img" aria-label="${xm?L().xmasLabel:L().kick}">
 <ellipse cx="180" cy="205" rx="142" ry="48" fill="none" stroke="#1d4630" stroke-width="24"/>
 ${xm?stars():''}${lv.back}${back}${mid}${front}${lv.front}${lv.bow}</svg>`}
/* icono pequeño de la cabecera */
function iconSVG(inf){const n=inf.n,xm=inf.mode==='xmas',pos=[[6.5,29.5,'#7a46a3'],[13,24.5,'#7a46a3'],[25,24.5,'#e08aae'],[31.5,29.5,'#7a46a3']];
 let c='';pos.forEach(([x,b,col],i)=>{const lit=i<n||xm,top=b-11;c+=`<rect x="${x-1.8}" y="${top}" width="3.6" height="11" rx=".8" fill="${col}"/>${lit?`<circle class="advGl g${i%3+1}" cx="${x}" cy="${top-3}" r="6" fill="url(#advGlow)"/><g transform="translate(${x} ${top}) scale(.2)"><g class="advFl f${i+1}"><use href="#advFlame"/></g></g>`:''}`});
 if(xm)c+=`<g><circle class="advHalo" cx="19" cy="9" r="9" fill="url(#advHaloG)"/><rect x="17" y="14" width="4" height="15" rx=".8" fill="#fbf3dc" stroke="#d8c9a2" stroke-width=".3"/><circle class="advGl g2" cx="19" cy="10" r="6.5" fill="url(#advGlow)"/><g transform="translate(19 14) scale(.24)"><g class="advFl f5"><use href="#advFlame"/></g></g></g>`;
 return `<svg viewBox="0 0 38 38" aria-hidden="true"><ellipse cx="19" cy="30" rx="15" ry="5.6" fill="none" stroke="#3a7450" stroke-width="4.4"/>${c}<path d="M4 30A15 5.6 0 0 0 34 30" fill="none" stroke="#3f8a5c" stroke-width="4.4"/><circle cx="10" cy="34" r="1.2" fill="#b8362c"/><circle cx="19" cy="35.6" r="1.2" fill="#b8362c"/><circle cx="28" cy="34" r="1.2" fill="#b8362c"/></svg>`}

/* ---------- pintar ---------- */
let tm=null,lastFocus=null;
const seenNow=inf=>st.seen.y===inf.Y&&st.seen.n>=inf.n;
function icon(){const inf=info(now()),b=$('advBtn');if(!b)return;
 b.hidden=inf.mode==='none';if(inf.mode==='none')return;
 b.querySelector('.advIc').innerHTML=iconSVG(inf);
 b.setAttribute('aria-label',inf.mode==='xmas'?L().openX:L().open);b.title=inf.mode==='xmas'?L().openX:L().open;
 b.querySelector('.advDot').hidden=seenNow(inf)}
function overlay(){const inf=info(now()),o=$('advOv'),xm=inf.mode==='xmas',l=L(),i=ix();if(inf.mode==='none')return;
 const newN=seenNow(inf)?0:inf.n;
 let head,body;
 if(xm){const nd=now(),m=nd.getMonth(),d=nd.getDate(),kk=(m===11&&d===24)?0:(m===11&&d===25)?1:2,X=XM[st.lang];
  head=`<p class="advKick">${l.xKick[kk]}</p><h2 class="advFeliz" id="advT">${X.name}</h2>`;
  body=`${wreathSVG(inf,newN)}<span class="advFr"><img src="../santoral/img/12-25.webp" alt="${st.lang==='en'?'Nativity':'Natividad'}" width="400" height="500"></span><a class="advCred" href="${FR_URL}" target="_blank" rel="noopener">${l.credFr}</a>
  <div class="advCard"><h3>${l.read}</h3><p class="advRead">${X.read}</p><span class="advRef">${X.ref}</span><h3>${l.pray}</h3><p class="advPr">${X.pr}</p><p class="advAnte">${X.ante}</p><span class="advRef" style="margin:0">${X.anteRef}</span><p class="advPr" style="margin-top:10px">${AMEN[i]}</p></div>`}
 else{const w=W[inf.n-1][st.lang];
  head=`<p class="advKick">${l.kick}</p><h2 class="advH" id="advT">${w.name}</h2><p class="advSub">${w.theme}</p>`;
  body=`${wreathSVG(inf,newN)}<div class="advCard"><h3>${l.lit}${l.light(inf.n)}${l.candle}</h3><span class="advRef" style="margin:0 0 8px">${l.read} · ${w.ref}</span><p class="advRead">${w.read}</p><h3 style="margin-top:12px">${l.pray}</h3><p class="advPr">${w.pr}</p><p class="advAnte">${ANTE[i]}</p><p class="advPr" style="margin:0">${AMEN[i]}</p></div>`}
 $('advIn').innerHTML=`<div class="advTop"><button type="button" class="advX" id="advX" aria-label="${l.close}">✕</button></div>${head}${body}<p class="advNote">${l.src}</p><button type="button" class="advClose" id="advClose">${l.close}</button><button type="button" class="advAgain" id="advAgain">${l.again}</button>`;
 o.classList.toggle('xmasBg',xm);o.setAttribute('aria-labelledby','advT');
 $('advX').onclick=$('advClose').onclick=close;
 $('advAgain').onclick=()=>{st.seen={y:0,n:0};overlay();icon()};
 clearTimeout(tm);
 if(newN&&!REDUCED)tm=setTimeout(()=>{o.querySelectorAll('.advCandle.pre').forEach(c=>{c.classList.remove('pre');c.classList.add('ign')})},750);
 else o.querySelectorAll('.advCandle.pre').forEach(c=>c.classList.remove('pre'));
 st.seen={y:inf.Y,n:inf.n};   // en la app: localStorage.advientoVisto
 }
function openOv(){const inf=info(now());if(inf.mode==='none')return;lastFocus=document.activeElement;st.open=true;const o=$('advOv');overlay();o.hidden=false;void o.offsetWidth;o.classList.add('on');o.scrollTop=0;document.body.style.overflow='hidden';setTimeout(()=>{const x=$('advX');x&&x.focus({preventScroll:true})},50);icon()}
function close(){if(!st.open)return;st.open=false;clearTimeout(tm);const o=$('advOv');o.classList.remove('on');document.body.style.overflow='';setTimeout(()=>{if(!st.open)o.hidden=true},REDUCED?0:360);try{lastFocus&&lastFocus.focus({preventScroll:true})}catch(e){}icon()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&st.open)close()});
window.AdvientoClose=()=>{if(!st.open)return false;close();return true};   // para engancharlo al botón atrás de Android (goHome) al integrar

/* ---------- maqueta del inicio + simulador de fecha ---------- */
const fmt=d=>`${d.getDate()} ${L().mon[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
const PRE=[['Antes de Adviento','Before Advent',new Date(2026,10,20,10,0)],['Semana 1','Week 1',new Date(2026,10,29,10,0)],['Semana 2','Week 2',new Date(2026,11,6,10,0)],['Semana 3','Week 3',new Date(2026,11,13,10,0)],['Semana 4','Week 4',new Date(2026,11,20,10,0)],
 ['24 dic, 12:00','Dec 24, noon',new Date(2026,11,24,12,0)],['Nochebuena 18:00','Christmas Eve 18:00',new Date(2026,11,24,18,0)],['Navidad','Christmas Day',new Date(2026,11,25,10,0)],['26 dic','Dec 26',new Date(2026,11,26,10,0)],
 ['Bautismo del Señor','Baptism of the Lord',new Date(2027,0,10,10,0)],['Después (11 ene)','After (Jan 11)',new Date(2027,0,11,10,0)],['Hoy (real)','Today (real)',null]];
function sim(){const bx=$('pvSim');bx.innerHTML=PRE.map((p,k)=>`<button type="button" data-k="${k}" aria-pressed="${(p[2]&&st.sim&&+p[2]===+st.sim)||(!p[2]&&!st.sim)}">${p[ix()]}</button>`).join('');
 bx.querySelectorAll('button').forEach(b=>b.onclick=()=>{close();st.sim=PRE[+b.dataset.k][2];st.seen={y:0,n:0};paint()});
 const d=now(),inf=info(d),es=st.lang==='es';
 const state=inf.mode==='none'?(es?'fuera de Adviento y Navidad: el icono no se ve':'outside Advent and Christmas: no icon'):inf.mode==='advent'?(es?`Adviento · semana ${inf.n} (${inf.n} vela${inf.n>1?'s':''} encendida${inf.n>1?'s':''})`:`Advent · week ${inf.n} (${inf.n} candle${inf.n>1?'s':''} lit)`):(es?'Navidad: 4 velas + vela de Cristo':'Christmas: 4 candles + Christ candle');
 $('pvInfo').innerHTML=`${es?'Fecha simulada':'Simulated date'}: <b>${fmt(d)}</b> · ${es?'Estado':'State'}: <b>${state}</b> · ${es?'1.er domingo de Adviento':'1st Sunday of Advent'} ${inf.Y}: <b>${advStart(inf.Y).getDate()} ${L().mon[advStart(inf.Y).getMonth()]}</b>`;
 const di=$('pvDt');const p=n=>String(n).padStart(2,'0');di.value=`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`}
function paint(){const h=document.documentElement;h.lang=st.lang;h.dataset.theme=st.theme;
 document.querySelector('meta[name=theme-color]').content=st.theme==='dark'?'#16130f':'#f8f5ed';
 $('themeToggle').textContent=st.theme==='dark'?'☀':'☾';
 document.querySelectorAll('.langToggle button').forEach(b=>b.setAttribute('aria-pressed',b.lang===st.lang));
 const es=st.lang==='es';
 $('pvTitle').textContent=es?'Prueba · Corona de Adviento':'Preview · Advent wreath';
 $('pvSub').textContent=es?'Página sin enlazar: no cambia la app ni tus datos (no guarda nada).':'Unlinked page: it does not change the app or your data (it saves nothing).';
 $('pvHow').textContent=es?'Mira el icono de la llama junto al título «Mis Oraciones» (no añade altura). Tócalo para abrir la corona grande. Elige una fecha para ver cada estado:':'Look at the flame icon next to the “Mis Oraciones” title (it adds no height). Tap it to open the big wreath. Pick a date to see each state:';
 $('pvDtL').textContent=es?'Otra fecha y hora':'Other date and time';
 $('ctxNote').textContent=es?'Así se vería el inicio de la app, con el icono en la cabecera.':'This is how the app home would look, with the icon in the header.';
 if(st.open)overlay();icon();sim()}
document.querySelectorAll('.langToggle button').forEach(b=>b.onclick=()=>{st.lang=b.lang;paint()});
$('themeToggle').onclick=()=>{st.theme=st.theme==='dark'?'light':'dark';paint()};
$('advBtn').onclick=openOv;
$('pvDt').onchange=e=>{const d=new Date(e.target.value);if(!isNaN(d)){close();st.sim=d;st.seen={y:0,n:0};paint()}};
$('advDefs').innerHTML=DEFS;
paint();
})();
