'use strict';
// Mis oraciones v3.1 (29): Corona de Adviento (aprobada en preview-adviento).
// Icono animado en la cabecera, junto al título, sin añadir altura. Al tocarlo se abre la corona grande
// con la lectura y la oración de la semana (ES/EN). En Nochebuena (desde las 18:00) y hasta el Bautismo
// del Señor, vela de Cristo y fresco de la Natividad de Giotto. Después desaparece sola y vuelve el próximo Adviento.
// advientoVisto = {y:año de Adviento,n:etapa}: 1–4 Adviento, 5 Navidad, 6–8 triduo de fin de año, 9 Año Nuevo.
// No renombra ni borra ninguna clave existente. Las llamas son decorativas (CSS), no van ligadas a la lectura.
(()=>{
if(document.getElementById('advOv'))return;
const $=id=>document.getElementById(id);
const AN=!!window.Android;
const st={lang:window.MO_LANG==='en'?'en':'es',seen:{y:0,n:0},open:false};
const ix=()=>st.lang==='en'?1:0;
const REDUCED=matchMedia('(prefers-reduced-motion:reduce)').matches;
try{const v=JSON.parse(localStorage.getItem('advientoVisto')||'null');if(v&&typeof v.y==='number'&&typeof v.n==='number')st.seen={y:v.y,n:v.n}}catch(e){}
const saveSeen=()=>{try{localStorage.setItem('advientoVisto',JSON.stringify({y:st.seen.y,n:st.seen.n}))}catch(e){}};

/* ---------- fechas (genéricas para cualquier año) ---------- */
const day0=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x};
function advStart(Y){const d=new Date(Y,11,24,12);d.setDate(d.getDate()-d.getDay());d.setDate(d.getDate()-21);d.setHours(0,0,0,0);return d}   // 4.º domingo antes del 25 = domingo igual o anterior al 24, menos 3 semanas
function baptism(Y){for(let i=7;i<=13;i++){const x=new Date(Y,0,i,12);if(x.getDay()===0)return x}}                                           // domingo siguiente al 6 de enero (España)
function info(now){const Y=now.getFullYear();
 const b=baptism(Y),bEnd=new Date(Y,0,b.getDate()+1);
 // El Año Nuevo civil no sustituye al tiempo litúrgico de Navidad.
 if(now>=new Date(Y,11,29)){const day=now.getDate()-28;return{mode:'newyear',Y,n:5+day,year:Y+1,day};}
 if(now<new Date(Y,0,3))return{mode:'newyear',Y:Y-1,n:9,year:Y,day:4};
 if(now<bEnd)return{mode:'xmas',Y:Y-1,n:5};
 if(now>=new Date(Y,11,24,18,0))return{mode:'xmas',Y,n:5};
 const a1=advStart(Y);if(now>=a1){const w=1+Math.min(3,Math.floor(Math.round((day0(now)-a1)/864e5)/7));return{mode:'advent',Y,n:w}}
 return{mode:'none',Y,n:0}}
const now=()=>{try{if(window.MO&&MO._advNow)return new Date(MO._advNow)}catch(e){}return new Date()};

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
// Texto devocional original; Te Deum: traducción propia del himno latino antiguo (dominio público), no versión litúrgica oficial.
const NY={
 es:{kick:'Triduo de fin de año',newKick:'Tiempo de Navidad · Año Nuevo',open:'Rezar',label:'Triduo de fin de año',newLabel:'Oración de Año Nuevo',
  days:[
   {title:'Gracias, Señor',intro:'Día 1 de 3 · Acción de gracias',sections:[
    {h:'Reconocer tus bendiciones',p:'Señor, hoy hago memoria de este año. Gracias por cada día, por las personas que me han acompañado, por las alegrías y por la fuerza que me diste en los momentos difíciles. Gracias por las oportunidades que reconocí y por aquellas que no supe ver.'},
    {h:'Oración',p:'Padre bueno, enséñame a mirar mi vida con gratitud. Que no olvide tu presencia cuando todo va bien ni pierda la confianza cuando las cosas se complican. Ayúdame a ser agradecido con quienes me rodean y generoso con quienes necesitan de mí. Amén.'}]},
   {title:'Perdón, Señor',intro:'Día 2 de 3 · Perdón y reconciliación',sections:[
    {h:'Poner el corazón en paz',p:'Señor Jesús, reconozco aquello que he hecho mal, las ocasiones en las que no amé como debía y las palabras que pudieron herir. Te pido perdón por mis faltas. Dame humildad para reconocerlas y valor para reparar el daño que esté en mis manos reparar.'},
    {h:'Oración',p:'Dame un corazón capaz de perdonar, sin olvidar la justicia ni dejar de cuidar a los demás y a mí mismo. Sana mis heridas y ayúdame a buscar la reconciliación cuando sea posible. Que no lleve al nuevo año el peso del rencor. En tus manos dejo lo que no puedo cambiar. Amén.'}]},
   {title:'Te Deum',intro:'Día 3 de 3 · Alabanza y acción de gracias',sections:[
    {h:'Al terminar el año',p:'Dios nuestro, al concluir este año te alabamos por tu presencia y por todos tus dones. Recibe nuestra acción de gracias, nuestra esperanza y las preocupaciones que llevamos en el corazón.'},
    {h:'Te Deum · Himno de alabanza',p:'Te alabamos, Dios; te confesamos como Señor. Toda la tierra te venera, Padre eterno. A ti claman todos los ángeles, los cielos y todas las potestades; los querubines y serafines te aclaman sin cesar: Santo, santo, santo es el Señor, Dios de los ejércitos. Los cielos y la tierra están llenos de la majestad de tu gloria.\n\nTe alaba el glorioso coro de los apóstoles, la admirable compañía de los profetas y el ejército de los mártires vestido de blanco. Por toda la tierra te confiesa la santa Iglesia: Padre de inmensa majestad, a tu verdadero y único Hijo, digno de adoración, y al Espíritu Santo, Consolador.\n\nTú eres el Rey de la gloria, Cristo; tú eres el Hijo eterno del Padre. Para liberar al ser humano no despreciaste el seno de la Virgen. Vencido el aguijón de la muerte, abriste a los creyentes el reino de los cielos. Estás sentado a la derecha de Dios, en la gloria del Padre. Creemos que volverás como juez.\n\nTe suplicamos, pues: socorre a tus siervos, a quienes redimiste con tu sangre preciosa. Haz que sean contados con tus santos en la gloria eterna.\n\nSalva a tu pueblo, Señor, y bendice tu heredad. Guíanos y elévanos para siempre. Día tras día te bendecimos y alabamos tu nombre por los siglos. Dígnate, Señor, guardarnos hoy sin pecado. Ten misericordia de nosotros, Señor, ten misericordia. Venga sobre nosotros tu misericordia, como hemos esperado en ti. En ti, Señor, he puesto mi esperanza: no quede yo defraudado jamás.'}]},
   {title:'¡Feliz Año Nuevo!',intro:'Santa María, Madre de Dios · Oración por la paz',sections:[
    {h:'Bendición del año que comienza',p:'Padre bueno, ponemos en tus manos el año que comienza. Danos fe para caminar contigo, esperanza en los momentos difíciles y caridad para servir a los demás. Bendice a nuestras familias, a quienes están enfermos, solos o necesitan consuelo. Que nuestras decisiones, palabras y obras sean semillas de tu paz.'},
    {h:'María, Madre de Dios',p:'Santa María, Madre de Dios, acompáñanos en este nuevo año. Enséñanos a decir sí al Señor y a guardar su Palabra en nuestro corazón. Ruega por nosotros. Amén.'}]}
  ],note:'Oraciones originales de Mis Oraciones. El triduo es una devoción propuesta para estos días, no una celebración litúrgica obligatoria.',
  source:'Te Deum: himno latino tradicional de dominio público; traducción devocional propia, no versión litúrgica oficial.'},
 en:{kick:'Three days of prayer for the year’s end',newKick:'Christmas season · New Year',open:'Pray',label:'End-of-year triduum',newLabel:'New Year prayer',
  days:[
   {title:'Thank you, Lord',intro:'Day 1 of 3 · Thanksgiving',sections:[
    {h:'Recognising your blessings',p:'Lord, today I remember this past year. Thank you for every day, for the people who walked with me, for joyful moments and for the strength you gave me in hardship. Thank you for the opportunities I recognised and the ones I failed to see.'},
    {h:'Prayer',p:'Loving Father, teach me to look on my life with gratitude. May I not forget your presence when things go well or lose confidence when they become difficult. Help me to be thankful to those around me and generous to those in need. Amen.'}]},
   {title:'Forgive me, Lord',intro:'Day 2 of 3 · Forgiveness and reconciliation',sections:[
    {h:'Making peace in our hearts',p:'Lord Jesus, I acknowledge what I have done wrong, the times I failed to love as I should, and the words that may have hurt others. Forgive my failings. Give me humility to recognise them and courage to make amends where I can.'},
    {h:'Prayer',p:'Give me a heart able to forgive, without forgetting justice or neglecting to care for others and myself. Heal my wounds and help me seek reconciliation where possible. May I not carry resentment into the new year. In your hands I leave what I cannot change. Amen.'}]},
   {title:'Te Deum',intro:'Day 3 of 3 · Praise and thanksgiving',sections:[
    {h:'At the close of the year',p:'Our God, as this year draws to a close we praise you for your presence and all your gifts. Receive our thanksgiving, our hope and the concerns we carry in our hearts.'},
    {h:'Te Deum · Hymn of praise',p:'We praise you, God; we confess you as Lord. All the earth venerates you, eternal Father. All angels, the heavens and all the powers cry out to you; cherubim and seraphim acclaim you without cease: Holy, holy, holy is the Lord, God of hosts. Heaven and earth are filled with the majesty of your glory.\n\nThe glorious choir of apostles praises you, the admirable company of prophets and the white-robed army of martyrs. Throughout the world the holy Church confesses you: Father of boundless majesty, your true and only Son, worthy of worship, and the Holy Spirit, the Comforter.\n\nYou are the King of glory, Christ; you are the eternal Son of the Father. To set humanity free, you did not disdain the Virgin’s womb. Overcoming the sting of death, you opened the kingdom of heaven to believers. You sit at God’s right hand in the glory of the Father. We believe you will return as judge.\n\nWe therefore beg you: help your servants, whom you redeemed with your precious blood. Grant that they may be numbered with your saints in everlasting glory.\n\nSave your people, Lord, and bless your inheritance. Guide and lift us up for ever. Day by day we bless you and praise your name for all ages. Deign, Lord, to keep us this day free from sin. Have mercy on us, Lord, have mercy. May your mercy rest upon us, as we have hoped in you. In you, Lord, I have placed my hope; let me never be put to shame.'}]},
   {title:'Happy New Year!',intro:'Mary, Mother of God · Prayer for peace',sections:[
    {h:'Blessing for the year ahead',p:'Loving Father, we place the coming year in your hands. Give us faith to walk with you, hope in times of difficulty and charity to serve others. Bless our families and all who are ill, alone or in need of comfort. May our decisions, words and works be seeds of your peace.'},
    {h:'Mary, Mother of God',p:'Holy Mary, Mother of God, accompany us in this new year. Teach us to say yes to the Lord and to keep his Word in our hearts. Pray for us. Amen.'}]}
  ],note:'Original Mis Oraciones prayers. The triduum is a proposed devotion for these days, not an obligatory liturgical celebration.',
  source:'Te Deum: traditional Latin hymn in the public domain; original devotional translation, not an official liturgical text.'}
};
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
function wreathSVG(inf,newN){
 if(inf.mode!=='advent')return `<svg class="advWreath advChrist" viewBox="0 0 360 224" role="img" aria-label="${L().xmasLabel}">${stars()}<ellipse cx="180" cy="199" rx="51" ry="10" fill="#d9b45e" opacity=".8"/><ellipse cx="180" cy="197" rx="45" ry="5" fill="#f3ddb0"/>${candle(5,180,196,118,'w',true,newN?'pre':'')}</svg>`;
 const lv=leaves(),n=inf.n,xm=inf.mode==='xmas';
 const st_=k=>k===newN?'pre':'';const kind=[ 'p','p','r','p'];
 const C=[[1,40,213],[2,99,166],[3,261,166],[4,320,213]];
 const back=C.filter(c=>c[2]<200).map(c=>candle(c[0],c[1],c[2],78,kind[c[0]-1],c[0]<=n||xm,st_(c[0]))).join('');
 const front=C.filter(c=>c[2]>=200).map(c=>candle(c[0],c[1],c[2],78,kind[c[0]-1],c[0]<=n||xm,st_(c[0]))).join('');
 const mid=xm?candle(5,180,226,118,'w',true,st_(5)):'';
 return `<svg class="advWreath" viewBox="0 0 360 290" role="img" aria-label="${xm?L().xmasLabel:L().kick}">
 <ellipse cx="180" cy="205" rx="142" ry="48" fill="none" stroke="#1d4630" stroke-width="24"/>
 ${xm?stars():''}${lv.back}${back}${mid}${front}${lv.front}${lv.bow}</svg>`}
/* icono pequeño de la cabecera */
function iconSVG(inf){
 if(inf.mode!=='advent')return `<svg viewBox="0 0 38 38" aria-hidden="true"><circle class="advHalo" cx="19" cy="10" r="13" fill="url(#advHaloG)"/><ellipse cx="19" cy="32" rx="9" ry="2.1" fill="#d9b45e"/><rect x="15.5" y="13.5" width="7" height="18" rx="1.2" fill="#fbf3dc" stroke="#a8864b" stroke-width=".7"/><g transform="translate(19 13.5) scale(.3)"><g class="advFl f5"><use href="#advFlame"/></g></g><path d="M7 7v5m-2.5-2.5h5m21 0v5m-2.5-2.5h5" stroke="#d9b45e" stroke-width="1.1" stroke-linecap="round"/></svg>`;
 const n=inf.n,xm=inf.mode==='xmas',pos=[[6.5,29.5,'#7a46a3'],[13,24.5,'#7a46a3'],[25,24.5,'#e08aae'],[31.5,29.5,'#7a46a3']];
 let c='';pos.forEach(([x,b,col],i)=>{const lit=i<n||xm,top=b-11;c+=`<rect x="${x-1.8}" y="${top}" width="3.6" height="11" rx=".8" fill="${col}"/>${lit?`<circle class="advGl g${i%3+1}" cx="${x}" cy="${top-3}" r="6" fill="url(#advGlow)"/><g transform="translate(${x} ${top}) scale(.2)"><g class="advFl f${i+1}"><use href="#advFlame"/></g></g>`:''}`});
 if(xm)c+=`<g><circle class="advHalo" cx="19" cy="9" r="9" fill="url(#advHaloG)"/><rect x="17" y="14" width="4" height="15" rx=".8" fill="#fbf3dc" stroke="#d8c9a2" stroke-width=".3"/><circle class="advGl g2" cx="19" cy="10" r="6.5" fill="url(#advGlow)"/><g transform="translate(19 14) scale(.24)"><g class="advFl f5"><use href="#advFlame"/></g></g></g>`;
 return `<svg viewBox="0 0 38 38" aria-hidden="true"><ellipse cx="19" cy="30" rx="15" ry="5.6" fill="none" stroke="#3a7450" stroke-width="4.4"/>${c}<path d="M4 30A15 5.6 0 0 0 34 30" fill="none" stroke="#3f8a5c" stroke-width="4.4"/><circle cx="10" cy="34" r="1.2" fill="#b8362c"/><circle cx="19" cy="35.6" r="1.2" fill="#b8362c"/><circle cx="28" cy="34" r="1.2" fill="#b8362c"/></svg>`}


/* ---------- DOM ---------- */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const unlink=h=>AN?h.replace(/<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g,(m,u,t)=>`${t} <span class="advUrl">(${esc(u.replace(/^https?:\/\//,''))})</span>`):h;

const dfs=document.createElementNS('http://www.w3.org/2000/svg','svg');
dfs.id='advDefs';dfs.setAttribute('width','0');dfs.setAttribute('height','0');dfs.setAttribute('aria-hidden','true');
dfs.style.cssText='position:absolute;width:0;height:0;overflow:hidden';dfs.innerHTML=DEFS;document.body.append(dfs);

const o=document.createElement('div');o.id='advOv';o.className='advOv';o.hidden=true;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.dataset.noi18n='1';
o.innerHTML='<div class="advIn" id="advIn"></div>';document.body.append(o);

function mkBtn(){const b=document.createElement('button');b.type='button';b.className='advBtn';b.hidden=true;b.dataset.noi18n='1';
 b.innerHTML='<span class="advIc" aria-hidden="true"></span><span class="advDot" hidden></span>';b.onclick=openOv;return b}

const brand=document.querySelector('#home header .brand, #home header .centerBrand');
let btn=null,btnDesk=null;
if(brand){brand.classList.add('centerBrand');brand.style.position=brand.style.position||'relative';btn=mkBtn();btn.id='advBtn';brand.append(btn)}
const sn=document.querySelector('.snBrand');
if(sn&&sn.parentNode){btnDesk=mkBtn();btnDesk.id='advBtnDesk';sn.after(btnDesk)}

/* ---------- acceso temporal en el inicio ---------- */
const home=$('home'),nyCard=document.createElement('section');
nyCard.id='nyCard';nyCard.className='nyCard';nyCard.hidden=true;nyCard.dataset.noi18n='1';
nyCard.innerHTML='<div class="nyText"><span class="eyebrow" id="nyKick"></span><h2 id="nyTitle"></h2><p id="nyIntro"></p></div><button type="button" class="secondary" id="nyOpen"></button>';
if(home){const anchor=$('todayCards')||home.querySelector('.collection');if(anchor&&anchor.parentNode===home)home.insertBefore(nyCard,anchor);else home.append(nyCard)}
const nyOpen=nyCard.querySelector('#nyOpen');nyOpen.onclick=openOv;
function paintNewYear(inf){nyCard.hidden=inf.mode!=='newyear';if(nyCard.hidden)return;
 const n=NY[st.lang],d=n.days[inf.day-1];nyCard.querySelector('#nyKick').textContent=inf.day===4?n.newKick:n.kick;
 nyCard.querySelector('#nyTitle').textContent=d.title+(inf.day===4?' · '+inf.year:'');
 nyCard.querySelector('#nyIntro').textContent=d.intro;
 nyOpen.textContent=n.open+' ›';
}

/* ---------- pintar ---------- */
let tm=null,lastFocus=null;
const seenNow=inf=>st.seen.y===inf.Y&&st.seen.n>=inf.n;
function paintIcon(b,inf){if(!b)return;b.hidden=inf.mode==='none';if(inf.mode==='none')return;
 const ic=b.querySelector('.advIc');if(ic)ic.innerHTML=iconSVG(inf);
 const lab=inf.mode==='newyear'?(inf.day===4?NY[st.lang].newLabel:NY[st.lang].label):inf.mode==='xmas'?L().openX:L().open;b.setAttribute('aria-label',lab);b.title=lab;
 const d=b.querySelector('.advDot');if(d)d.hidden=seenNow(inf)}
function ensureDesk(){if(btnDesk||!document.querySelector('.snBrand'))return;const sn=document.querySelector('.snBrand');btnDesk=mkBtn();btnDesk.id='advBtnDesk';sn.after(btnDesk)}
function icon(){ensureDesk();const inf=info(now());paintIcon(btn,inf);paintIcon(btnDesk,inf);paintNewYear(inf)}
function overlay(){const inf=info(now());if(inf.mode==='none')return;const xm=inf.mode==='xmas',ny=inf.mode==='newyear',l=L(),i=ix();
 const newN=seenNow(inf)?0:inf.n;
  let head,body,note=l.src;
  if(ny){const N=NY[st.lang],D=N.days[inf.day-1];note=N.note+(inf.day===3?' '+N.source:'');
   head=`<p class="advKick">${inf.day===4?N.newKick:N.kick}</p><h2 class="advFeliz" id="advT">${D.title}</h2><p class="advSub">${D.intro}${inf.day===4?' · '+inf.year:''}</p>`;
   body=`${wreathSVG(inf,newN)}<div class="advCard">${D.sections.map(x=>'<h3>'+esc(x.h)+'</h3>'+x.p.split(/\n\n/).map(y=>'<p class="advPr">'+esc(y)+'</p>').join('')).join('')}</div>`}
  else if(xm){const nd=now(),m=nd.getMonth(),d=nd.getDate(),kk=(m===11&&d===24)?0:(m===11&&d===25)?1:2,X=XM[st.lang];
  head=`<p class="advKick">${l.xKick[kk]}</p><h2 class="advFeliz" id="advT">${X.name}</h2>`;
  const cred=unlink(`<a class="advCred" href="${FR_URL}" target="_blank" rel="noopener">${l.credFr}</a>`);
  body=`${wreathSVG(inf,newN)}<span class="advFr"><img src="santoral/img/12-25.webp" alt="${st.lang==='en'?'Nativity':'Natividad'}" width="400" height="500"></span>${cred}
  <div class="advCard"><h3>${l.read}</h3><p class="advRead">${X.read}</p><span class="advRef">${X.ref}</span><h3>${l.pray}</h3><p class="advPr">${X.pr}</p><p class="advAnte">${X.ante}</p><span class="advRef" style="margin:0">${X.anteRef}</span><p class="advPr" style="margin-top:10px">${AMEN[i]}</p></div>`}
 else{const w=W[inf.n-1][st.lang];
  head=`<p class="advKick">${l.kick}</p><h2 class="advH" id="advT">${w.name}</h2><p class="advSub">${w.theme}</p>`;
  body=`${wreathSVG(inf,newN)}<div class="advCard"><h3>${l.lit}${l.light(inf.n)}${l.candle}</h3><span class="advRef" style="margin:0 0 8px">${l.read} · ${w.ref}</span><p class="advRead">${w.read}</p><h3 style="margin-top:12px">${l.pray}</h3><p class="advPr">${w.pr}</p><p class="advAnte">${ANTE[i]}</p><p class="advPr" style="margin:0">${AMEN[i]}</p></div>`}
 $('advIn').innerHTML=`<div class="advTop"><button type="button" class="advX" id="advX" aria-label="${l.close}">✕</button></div>${head}${body}<p class="advNote">${note}</p><button type="button" class="advClose" id="advClose">${l.close}</button>`;
 o.classList.toggle('xmasBg',xm||ny);o.setAttribute('aria-labelledby','advT');
 $('advX').onclick=$('advClose').onclick=close;
 clearTimeout(tm);
 if(newN&&!REDUCED)tm=setTimeout(()=>{o.querySelectorAll('.advCandle.pre').forEach(c=>{c.classList.remove('pre');c.classList.add('ign')})},750);
 else o.querySelectorAll('.advCandle.pre').forEach(c=>c.classList.remove('pre'));
 st.seen={y:inf.Y,n:inf.n};saveSeen()}
function closeDrawer(){try{const d=$('drawer');if(d){d.classList.remove('open');d.setAttribute('aria-hidden','true')}$('drawerShade')&&($('drawerShade').hidden=true);$('menuButton')&&$('menuButton').setAttribute('aria-expanded','false')}catch(e){}}
function openOv(){const inf=info(now());if(inf.mode==='none')return;closeDrawer();lastFocus=document.activeElement;st.open=true;overlay();o.hidden=false;void o.offsetWidth;o.classList.add('on');o.scrollTop=0;document.body.style.overflow='hidden';document.body.classList.add('advientoOn');setTimeout(()=>{const x=$('advX');x&&x.focus({preventScroll:true})},50);icon()}
function close(){if(!st.open)return;st.open=false;clearTimeout(tm);o.classList.remove('on');document.body.style.overflow='';document.body.classList.remove('advientoOn');setTimeout(()=>{if(!st.open)o.hidden=true},REDUCED?0:360);try{lastFocus&&lastFocus.focus({preventScroll:true})}catch(e){}icon()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&st.open)close()});
function AdvientoClose(){if(!st.open)return false;close();return true}
window.AdvientoClose=AdvientoClose;
const baseHome=window.goHome;
if(typeof baseHome==='function')window.goHome=function(){if(AdvientoClose())return;return baseHome.apply(this,arguments)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)icon()});
window.addEventListener('focus',icon);
let lastSeason=JSON.stringify(info(now()));
setInterval(()=>{const season=JSON.stringify(info(now()));if(season!==lastSeason){lastSeason=season;icon();if(st.open){if(info(now()).mode==='none')close();else overlay()}}},60000);

/* ---------- Ajustes › Créditos ---------- */
const cr=document.querySelector('.v8credits');
if(cr&&!$('advCredits')){const d=document.createElement('div');d.className='raCredits advCredits';d.id='advCredits';d.dataset.noi18n='1';
 const es=st.lang==='es';
 const fr=unlink(es
  ?`<a href="${FR_URL}" target="_blank" rel="noopener">Natividad</a> de Giotto (Capilla de los Scrovegni, Padua, 1304–1306), dominio público, vía Wikimedia Commons.`
  :`<a href="${FR_URL}" target="_blank" rel="noopener">Nativity</a> by Giotto (Scrovegni Chapel, Padua, 1304–1306), public domain, via Wikimedia Commons.`);
 d.innerHTML=es
  ?`<h4>Corona de Adviento</h4><p>Lecturas: Sagrada Biblia, traducción católica de Félix Torres Amat (1823-1825), dominio público (es el mismo texto de la Biblia de esta app). En inglés: Douay-Rheims, revisión de Challoner (1899), dominio público.</p><p>Oraciones para encender cada vela: fórmula tradicional de la corona de Adviento (devoción popular / tradición oral).</p><p>Fresco de Navidad: ${fr}</p>`
  :`<h4>Advent wreath</h4><p>Readings: Douay-Rheims Bible, Challoner revision (1899), public domain (the same text as the Bible in this app). In Spanish: Félix Torres Amat Catholic translation (1823-1825), public domain.</p><p>Prayers for lighting each candle: traditional Advent wreath formula (popular devotion / oral tradition).</p><p>Christmas fresco: ${fr}</p>`;
 cr.append(d)}

window.MO=Object.assign(window.MO||{},{openAdviento:openOv,closeAdviento:close,advientoInfo:()=>info(now())});
icon();
})();
