/* Prueba · Oración para empezar el día · página sin enlazar.
   No toca la app, ni el SW, ni localStorage (solo LEE theme/moLang para empezar con tus ajustes). */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const Q=new URLSearchParams(location.search);
let LS={};try{LS={theme:localStorage.getItem('theme'),lang:localStorage.getItem('moLang')}}catch(e){}
const st={lang:Q.get('lang')||(LS.lang==='en'?'en':'es'),
  theme:Q.get('theme')||LS.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'),
  place:Q.get('place')||'menu', /* menu | chip | list */
  i:0, playing:false, mode:'voice'};
const REDUCED=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ix=()=>st.lang==='en'?1:0;

/* Textos: las cuatro oraciones, en español tal cual (con el punto de la nº 3).
   El inglés es una traducción fiel, marcada como tal. Nunca se atribuyen al usuario.
   Padre nuestro, Ave María y Gloria: los mismos textos que ya usa la app (prayer-text.js / library-en). */
const ES4=[
 'Querido Dios, haz de mí una mejor persona. Quita de mi mente y de mi cuerpo la pereza y la costumbre de dejar todo para después. Cambia mi actitud, mis acciones, mis pensamientos y mi forma de reaccionar.',
 'Señor, si estoy persiguiendo las cosas equivocadas, guíame de nuevo por el buen camino.',
 'Dios, por favor, acércame a lo que has preparado para mi vida. Si algo no es para mí, apártalo. Si alguien no es para mí, házmelo saber.',
 'Dios, llena mis días de propósito, mis noches de paz y mi hogar de tu presencia. Acerca mi corazón al tuyo.'
];
const EN4=[
 'Dear God, make me a better person. Take from my mind and from my body laziness and the habit of leaving everything for later. Change my attitude, my actions, my thoughts and the way I react.',
 'Lord, if I am chasing the wrong things, guide me back onto the right path.',
 'God, please draw me closer to what you have prepared for my life. If something is not for me, take it away. If someone is not for me, let me know.',
 'God, fill my days with purpose, my nights with peace and my home with your presence. Draw my heart closer to yours.'
];
const PN={es:'Padre nuestro, que estás en los cielos, santificado sea tu nombre; venga a nosotros tu reino; hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén.',
 en:'Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.'};
const AM={es:'Dios te salve, María, llena eres de gracia, el Señor es contigo; bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús. Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén.',
 en:'Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.'};
const GL={es:'Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.',
 en:'Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.'};

const FR={
 src:'frescos/gloriosos-1.webp',
 url:'https://commons.wikimedia.org/wiki/File:Piero_della_Francesca_-_Resurrection_-_WGA17609.jpg',
 es:'Resurrección · Piero della Francesca, h. 1463–1465 · Museo Civico, Sansepolcro · Dominio público',
 en:'The Resurrection · Piero della Francesca, c. 1463–1465 · Museo Civico, Sansepolcro · Public domain'
};

const T={
es:{title:'Prueba · Oración para empezar el día',sub:'Página sin enlazar: no cambia la app ni tus datos.',
 rec:'Recomendación: que esté en la biblioteca (en «☀ Día») y en el menú ☰. Así no se alarga la pantalla de inicio. El icono de la cabecera es una alternativa, pero ahora mismo esa esquina la ocupa la corona de Adviento.',
 how:'Elige cómo te gustaría encontrarla, y ábrela desde ahí:',
 place:{menu:'☰ En el menú',chip:'Icono en la cabecera',list:'Solo en la lista'},
 ctx:{menu:'Así se vería el inicio. El atajo está en el menú ☰, junto a las demás oraciones. La lista de abajo también la incluye.',
      chip:'Así se vería un icono ☀ en la cabecera, a la izquierda de la corona de Adviento, sin añadir altura. En Adviento las dos cosas coinciden en esa esquina.',
      list:'Así se vería solo en la biblioteca, etiquetada como oración del día. No aparece en la cabecera ni en el menú.'},
 name:'Oración para empezar el día',eyebrow:'Oración de la mañana',open:'Abrir la oración',
 listSub:'Oración de la mañana · unos 2 min',day:'☀ Día',
 menuItems:[['✠','Evangelio del día'],['☀','Oración para empezar el día'],['✿','Rosario del día'],['❀','Rosario completo'],['♱','Coronilla de la Divina Misericordia'],['☀','Ángelus']],
 back:'‹  Inicio',listen:'Escuchar',manual:'Leer yo',prev:'Anterior',next:'Siguiente',play:'Reproducir',pause:'Pausar',
 status:(i,n)=>`Paso ${i} de ${n}`,done:'Has terminado. Amén.',
 noVoice:'En este dispositivo no hay voz; puedes leerla tú, pulsando cada frase o ‹ ›.',
 lab:['','','','','Padre nuestro','Ave María','Gloria',''],
 tr:'',credSum:'Créditos y fuentes',
 cred:'Las cuatro oraciones son devoción popular / tradición oral (circulan en un anuncio anónimo de Instagram). No son de nadie en concreto. El Padre nuestro, el Ave María y el Gloria son los mismos textos que ya tiene la app. El fresco de cabecera es la Resurrección de Piero della Francesca (h. 1463–1465), dominio público, vía Wikimedia Commons; es el que ya usa la app en el misterio glorioso de la Resurrección.'},
en:{title:'Preview · Prayer to begin the day',sub:'Unlinked page: it does not change the app or your data.',
 rec:'Recommendation: keep it in the library (under “☀ Day”) and in the ☰ menu. That way the home screen does not grow taller. A header icon is an alternative, but that corner is already taken by the Advent wreath.',
 how:'Choose how you would like to find it, and open it from there:',
 place:{menu:'☰ In the menu',chip:'Icon in the header',list:'In the list only'},
 ctx:{menu:'This is how the home would look. The shortcut is in the ☰ menu, with the other prayers. The list below also includes it.',
      chip:'This is how a ☀ icon would look in the header, to the left of the Advent wreath, with no extra height. In Advent both would share that corner.',
      list:'This is how it would look only in the library, tagged as a daytime prayer. It does not appear in the header or the menu.'},
 name:'Prayer to begin the day',eyebrow:'Morning prayer',open:'Open the prayer',
 listSub:'Morning prayer · about 2 min',day:'☀ Day',
 menuItems:[['✠','Gospel of the day'],['☀','Prayer to begin the day'],['✿','Rosary of the day'],['❀','Complete rosary'],['♱','Chaplet of Divine Mercy'],['☀','The Angelus']],
 back:'‹  Home',listen:'Listen',manual:'Read myself',prev:'Previous',next:'Next',play:'Play',pause:'Pause',
 status:(i,n)=>`Step ${i} of ${n}`,done:'You have finished. Amen.',
 noVoice:'There is no voice on this device; you can read it yourself by tapping a line or ‹ ›.',
 lab:['','','','','Our Father','Hail Mary','Glory Be',''],
 tr:'English translation of the four prayers. The Our Father, Hail Mary and Glory Be are the app’s usual English texts.',
 credSum:'Credits and sources',
 cred:'The four prayers are popular devotion / oral tradition (they circulate in an anonymous Instagram post). They are not anyone’s own composition. The Our Father, Hail Mary and Glory Be are the same texts the app already uses. The header fresco is The Resurrection by Piero della Francesca (c. 1463–1465), public domain, via Wikimedia Commons; it is the one the app already uses for the glorious mystery of the Resurrection.'}
};
const L=()=>T[st.lang];
const parts=()=>{
 const four=st.lang==='en'?EN4:ES4, lang=st.lang;
 return [
  {text:four[0],speech:four[0]},{text:four[1],speech:four[1]},{text:four[2],speech:four[2]},{text:four[3],speech:four[3]},
  {text:PN[lang],speech:PN[lang],lab:L().lab[4]},
  {text:AM[lang],speech:AM[lang],lab:L().lab[5]},
  {text:GL[lang],speech:GL[lang],lab:L().lab[6]},
  {text:st.lang==='en'?'Amen.':'Amén.',speech:st.lang==='en'?'Amen.':'Amén.',amen:true}
 ];
};

/* ---------- speech: only advances when a line actually ends (no timers) ---------- */
const canSpeak=()=>typeof speechSynthesis!=='undefined';
function cancelVoice(){try{speechSynthesis.cancel()}catch(e){}}
function speakCurrent(){
 if(!st.playing||st.mode!=='voice'||!canSpeak())return;
 cancelVoice();
 const P=parts()[st.i];if(!P)return;
 const u=new SpeechSynthesisUtterance(P.speech);
 u.lang=st.lang==='en'?'en-GB':'es-ES';u.rate=.9;
 const tok=++speakCurrent.tok;
 u.onend=()=>{if(tok!==speakCurrent.tok||!st.playing)return;if(st.i<parts().length-1){st.i++;paintReader();speakCurrent()}else{st.playing=false;paintReader()}};
 u.onerror=()=>{if(tok!==speakCurrent.tok)return;st.playing=false;paintReader()};
 try{speechSynthesis.speak(u)}catch(e){st.playing=false;paintReader()}
}
speakCurrent.tok=0;

/* ---------- reader ---------- */
function paintReader(scroll){
 const l=L(),P=parts(),n=P.length,cur=P[st.i]||P[0];
 $('odT').textContent=l.name;
 $('odKick').textContent=l.eyebrow;
 $('odTr').hidden=!l.tr;$('odTr').textContent=l.tr||'';
 $('odFrImg').alt=st.lang==='en'?'The Resurrection, Piero della Francesca':'Resurrección, Piero della Francesca';
 const cred=$('odCred');cred.textContent=FR[st.lang];cred.href=FR.url;
 $('odPassages').innerHTML=P.map((p,i)=>`<p class="${i===st.i?'active':''}${p.amen?' odAmen':''}" data-i="${i}" tabindex="0">${p.lab?`<span class="odLab">${p.lab}</span>`:''}${p.text.replace(/</g,'')}</p>`).join('');
 $('odPassages').querySelectorAll('p').forEach(el=>{
  el.onclick=()=>{st.i=+el.dataset.i;if(st.playing&&st.mode==='voice')speakCurrent();paintReader(true)};
 });
 if(scroll){const act=$('odPassages').querySelector('p.active');if(act)act.scrollIntoView({block:'center',behavior:REDUCED?'auto':'smooth'})}
 $('odProg').style.width=((st.i+1)/n*100)+'%';
 $('odStatus').textContent=st.playing?l.status(st.i+1,n):(st.i===n-1&&!st.playing?l.done:l.status(st.i+1,n));
 $('odPlay').textContent=st.playing?'⏸':'▶';
 $('odPlay').setAttribute('aria-label',st.playing?l.pause:l.play);
 $('odListen').textContent=l.listen;$('odManual').textContent=l.manual;
 $('odListen').setAttribute('aria-pressed',st.mode==='voice');
 $('odManual').setAttribute('aria-pressed',st.mode==='manual');
 const vo=canSpeak()&&(speechSynthesis.getVoices()||[]).length>=0;
 $('odWarn').textContent=(!canSpeak()||st.mode==='voice'&&!window.speechSynthesis)?'':(st.mode==='voice'&&!canSpeak()?l.noVoice:'');
 if(st.mode==='voice'&&!canSpeak())$('odWarn').textContent=l.noVoice;
}
function openOd(from){
 st.i=0;st.playing=false;cancelVoice();
 const v=$('odView');v.hidden=false;document.body.style.overflow='hidden';v.scrollTop=0;
 paintReader(false);$('odBack').focus({preventScroll:true});
}
function closeOd(){
 st.playing=false;cancelVoice();$('odView').hidden=true;document.body.style.overflow='';
}
$('odBack').onclick=closeOd;
$('odPlay').onclick=()=>{
 if(st.mode==='manual'){if(st.i<parts().length-1){st.i++;paintReader(true)}return}
 if(!canSpeak()){st.mode='manual';$('odWarn').textContent=L().noVoice;paintReader();return}
 st.playing=!st.playing;if(st.playing)speakCurrent();else cancelVoice();paintReader(true);
};
$('odPrev').onclick=()=>{if(st.i>0){st.i--;if(st.playing)speakCurrent();paintReader(true)}};
$('odNext').onclick=()=>{if(st.i<parts().length-1){st.i++;if(st.playing)speakCurrent();paintReader(true)}};
$('odListen').onclick=()=>{st.mode='voice';if(!canSpeak()){$('odWarn').textContent=L().noVoice}paintReader()};
$('odManual').onclick=()=>{st.mode='manual';st.playing=false;cancelVoice();paintReader()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('odView').hidden)closeOd()});

/* ---------- drawer (maqueta) ---------- */
function fillMenu(){
 const ul=$('drawerUl');ul.innerHTML='';
 L().menuItems.forEach((it,k)=>{
  const li=document.createElement('li'),b=document.createElement('button');
  b.type='button';b.innerHTML='<span class="dIcon" aria-hidden="true"></span><span></span>';
  b.firstChild.textContent=it[0];b.lastChild.textContent=it[1];
  if(k===1){b.className='odMenu';b.onclick=()=>{closeDrawer();openOd('menu')}}
  else b.tabIndex=-1;
  li.append(b);ul.append(li);
 });
}
function openDrawer(){if(st.place!=='menu'&&st.place!=='list'){/* chip can still open menu? keep working */}
 $('drawer').classList.add('open');$('drawer').setAttribute('aria-hidden','false');$('drawerShade').hidden=false}
function closeDrawer(){$('drawer').classList.remove('open');$('drawer').setAttribute('aria-hidden','true');$('drawerShade').hidden=true}
$('menuButton').onclick=()=>{fillMenu();openDrawer()};
$('drawerShade').onclick=closeDrawer;

/* ---------- home mock ---------- */
function paintHome(){
 const l=L();
 $('odChip').hidden=st.place!=='chip';
 $('odRow').onclick=()=>openOd('list');
 $('odRow').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openOd('list')}};
}
function paint(){
 const h=document.documentElement,l=L();
 h.lang=st.lang;h.dataset.theme=st.theme;
 document.querySelector('meta[name=theme-color]').content=st.theme==='dark'?'#16130f':'#f8f5ed';
 $('themeToggle').textContent=st.theme==='dark'?'☀':'☾';
 document.querySelectorAll('.langToggle button').forEach(b=>b.setAttribute('aria-pressed',b.lang===st.lang));
 $('pvTitle').textContent=l.title;$('pvSub').textContent=l.sub;
 $('pvRec').innerHTML=l.rec.replace(/^([^:]+:)/,'<b>$1</b>');
 $('pvHow').textContent=l.how;
 $('pvSim').innerHTML=['menu','chip','list'].map(k=>`<button type="button" data-p="${k}" aria-pressed="${st.place===k}">${l.place[k]}</button>`).join('');
 $('pvSim').querySelectorAll('button').forEach(b=>b.onclick=()=>{st.place=b.dataset.p;closeOd();closeDrawer();paint()});
 $('ctxNote').textContent=l.ctx[st.place];
 $('odName').textContent=l.name;$('odSub').textContent=l.listSub;
 $('odRow').setAttribute('aria-label',l.name);
 if(!$('odView').hidden)paintReader(false);
 $('odBack').textContent=l.back;
 $('credSum').textContent=l.credSum;
 const lib=$('odLib');if(lib)lib.textContent=st.lang==='en'?'Your library':'Tu biblioteca';
 fillMenu();paintHome();
}
document.querySelectorAll('.langToggle button').forEach(b=>b.onclick=()=>{st.lang=b.lang;st.playing=false;cancelVoice();st.i=0;paint()});
$('themeToggle').onclick=()=>{st.theme=st.theme==='dark'?'light':'dark';paint()};
$('odChip').onclick=()=>openOd('chip');
paint();
})();
