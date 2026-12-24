/* Challengers: rotating code names + character creator */
(()=>{
// Google Apps Script web app that stores the fighters
const API='https://script.google.com/macros/s/AKfycbzf4xeKRbrvzJhJTNFQfovGG77lmbzHHQz9iyvnLd4jeaIMsBU6urc1UngdUVHqYcvOJA/exec';

const PLAYERS=['Kasper','Wesley','Michelle','Leonie','Menno','Merel','Jeroen','Jesse','Charlotte'];
const NAMES=[['SWEATY','BALLS'],['ROLLS ON','FIRE'],['EXPLOSIVE','PACKAGE']];
// New choices can be added at the END of a list; saved fighters keep working
const OPTIONS={
  gender:['Man','Vrouw'],
  skin:['Licht','Warm','Getint','Donker'],
  hair:['Klassiek','Krullen','Hanenkam','Knot','Kaal'],
  color:['Bruin','Zwart','Blond','Rood','Roze','Blauw'],
  face:['Stoer','Nerveus','Gek','Huilend','Vuurspuwer','Cool'],
  outfit:['Brandweer','Chef','Superheld','Astronaut','Piraat','Gifpak','Smoking'],
  hat:['Bij outfit','Geen','Brandweerhelm','Koksmuts','Duivelshoorns','Kroon','Cowboyhoed','Sombrero','Aureool'],
  item:['Melkspuit','Blusser','Ventilator','Reuzenpeper','IJsje','Melkpak','Beker','Drietand'],
  bg:['Vuur','Lava','IJskoud','Gifgroen','Nachtclub'],
  motto:['Ik voel niks.','Breng maar op!','Mama, help.','Ik proef alleen.','Winnen of huilen.','Melk is voor watjes.','Ik ben hier voor de prijs.','Dit was niet mijn idee.']
};
const LABELS={gender:'Versie',skin:'Huid',hair:'Kapsel',color:'Haarkleur',face:'Gezicht',outfit:'Outfit',hat:'Hoofd',item:'Attribuut',bg:'Decor',motto:'Lijfspreuk'};
const BACKGROUNDS=[['#ffd000','#ff7a00','#a80d03'],['#ff7a00','#c8190f','#2a0303'],['#e8fbff','#5cc8f0','#123a78'],['#f2ff8a','#5fd12a','#0d3b12'],['#ff5fd2','#7a2bd9','#140a33']];

/* ---------- always start at the top ---------- */
if('scrollRestoration' in history)history.scrollRestoration='manual';
const toTop=()=>scrollTo(0,0);
toTop();
addEventListener('load',()=>setTimeout(toTop,0));
addEventListener('pageshow',toTop);
document.getElementById('enter')?.addEventListener('click',toTop);

/* ---------- rotating code name ---------- */
const title=document.querySelector('h1');
let current=0,size=0;
function writeName(i){
  title.innerHTML=NAMES[i].map(part=>`<span style="display:table;margin:0 auto;white-space:nowrap">${part}</span>`).join('');
}
// one font size that fits every name, so the page does not jump when the name changes
function fitNames(){
  title.style.fontSize='';
  size=parseFloat(getComputedStyle(title).fontSize);
  NAMES.forEach((_,i)=>{writeName(i);title.style.fontSize=size+'px';
    while([...title.children].some(s=>s.offsetWidth>innerWidth-40)&&size>30){size-=4;title.style.fontSize=size+'px'}});
  writeName(current);title.style.fontSize=size+'px';
}
if(title){
  fitNames();
  document.fonts&&document.fonts.ready.then(fitNames);
  addEventListener('orientationchange',()=>setTimeout(fitNames,300));
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const parts=()=>[...title.children];
  setInterval(()=>{
    current=(current+1)%NAMES.length;
    if(calm||!title.animate)return writeName(current);
    // old name flies out, new name slams in
    parts().forEach((el,i)=>el.animate([{},{transform:`translateX(${i?'':'-'}70vw) skewX(${i?'-':''}30deg)`,opacity:0,filter:'blur(8px)'}],{duration:300,delay:i*60,easing:'ease-in',fill:'forwards'}));
    setTimeout(()=>{
      writeName(current);
      parts().forEach((el,i)=>el.animate([{transform:'scale(2.6) rotate(-8deg)',opacity:0,filter:'blur(10px)'},{transform:'scale(.9) rotate(2deg)',opacity:1,filter:'blur(0)',offset:.7},{transform:'none'}],{duration:450,delay:i*110,easing:'ease-out',fill:'backwards'}));
    },370);
  },3200);
}
document.title='Geheim dossier 🌶️';

/* ---------- drawing ---------- */
const INK='#2a0d08';
const line=(w=3)=>`stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const shape=(d,fill,w)=>`<path d="${d}" fill="${fill}" ${line(w)}/>`;
const soft=(d,fill,opacity=1)=>`<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;
const stroke=(d,color,w)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const oval=(x,y,rx,ry,fill,extra='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const bar=(x,y,w,h,r,fill,extra=line(2.5))=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const flame=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">`+shape('M0 -18C10 -6 16 2 12 12C8 22 -8 22 -12 12C-15 3 -8 -2 -6 -8C-3 -2 0 -2 1 -4C2 -8 0 -12 0 -18Z','#ff7a00',2)+soft('M0 0C6 6 8 14 0 17C-8 14 -5 6 0 0Z','#ffd000')+'</g>';

const SKINS=[['#fbd3b0','#e3a782'],['#f2b98a','#d18f64'],['#c98a58','#a5683d'],['#8a5434','#663a22']];
const HAIRS=[['#5a321c','#8a5434'],['#231a1c','#4d3b42'],['#f2c14e','#ffe39a'],['#b8431c','#e0702f'],['#ef5fa7','#ff9fce'],['#2f7de0','#7ab6ff']];

function draw(f){
  const v=key=>(+f[key]||0)%OPTIONS[key].length;
  const woman=v('gender')==1, outfit=v('outfit'), face=v('face'), item=v('item');
  const [skin,shade]=SKINS[v('skin')], [hair,shine]=HAIRS[v('color')], style=v('hair');
  const hat=v('hat')?v('hat'):[2,3,0,0,9,0,0][outfit]; // "bij outfit" picks a matching hat
  let out='';

  // behind the body: cape and long hair
  if(outfit==2) out+=shape('M58 176C30 196 20 232 12 262H212C204 228 190 192 166 176Z','#d7141a')+soft('M58 184C42 208 36 234 34 262H58Z','#8f0a12');
  if(woman&&style==0) out+=shape('M112 34C62 34 46 76 50 116C53 146 38 164 46 190C58 204 82 196 88 176H138C146 198 172 202 182 186C166 170 176 142 174 112C176 68 156 34 112 34Z',hair)+stroke('M58 110C58 138 50 156 54 178',shine,5)+stroke('M168 112C166 138 174 158 172 176',shine,5);
  if(style==1) out+=[[62,70],[52,96],[56,124],[162,70],[172,96],[168,124],[80,48],[144,48]].concat(woman?[[54,150],[170,150],[68,170],[156,170]]:[]).map(([x,y])=>oval(x,y,19,19,hair,line())).join('');
  if(style==3) out+=oval(112,28,25,22,hair,line())+stroke('M98 22Q110 10 126 18',shine,5);
  if(woman&&style==3) out+=shape('M66 80C52 110 58 140 70 150L80 100ZM158 80C172 110 166 140 154 150L144 100Z',hair);

  // neck and body
  out+=shape('M94 140V178Q112 192 130 178V140Z',skin)+soft('M95.5 150Q112 172 128.5 150V163Q112 182 95.5 163Z',shade);
  const torso='M34 262C36 214 52 184 92 172Q112 190 132 172C172 184 188 214 190 262Z';
  const sides=c=>soft('M38 262C40 228 50 202 70 188C62 214 60 240 62 262Z',c)+soft('M186 262C184 228 174 202 154 188C162 214 164 240 162 262Z',c);
  const [cloth,dark]=[['#d9a441','#a8761f'],['#fdfaf4','#d8d2c8'],['#2663d9','#17429a'],['#eef2f7','#b9c4d4'],['#7a1f2b','#4e0f18'],['#ffd500','#cfa400'],['#2b2b33','#15151b']][outfit];
  out+=shape(torso,cloth)+sides(dark);
  if(outfit==0) out+=shape('M88 172L112 194L136 172L146 186L120 212L112 200L104 212L78 186Z','#7a4f12')+stroke('M112 202V262',INK,3)+shape('M40 228Q112 244 184 228L187 246Q112 262 37 246Z','#e8ff3a',2.5)+stroke('M39 237Q112 253 185 237','#dfe6ee',5);
  if(outfit==1) out+=stroke('M112 196L140 262',INK,2.5)+[[92,218],[96,240],[132,218],[140,240]].map(([x,y])=>oval(x,y,4.5,4.5,INK)).join('')+shape('M90 170Q112 186 134 170L140 182L118 196L126 218L112 206L100 220L106 196L84 182Z','#e3170a');
  if(outfit==2) out+=shape('M112 198L142 214L112 258L82 214Z','#ffd000')+flame(112,224,.9)+stroke('M70 186Q112 214 154 186','#ffd000',5);
  if(outfit==3) out+=shape('M76 172Q112 206 148 172L158 184Q112 226 66 184Z','#8d9bb0')+bar(86,218,52,34,6,'#3b4658')+oval(98,230,5,5,'#ff3b30')+oval(112,230,5,5,'#ffd000')+oval(126,230,5,5,'#5fd12a')+bar(94,240,36,6,3,'#8fdcff','')+oval(60,226,11,11,'#e3170a',line(2.5));
  if(outfit==4) out+=shape('M94 176L112 232L130 176Q112 190 94 176Z','#fdfaf4')+stroke('M94 176L112 232L130 176',INK,3)+stroke('M58 200L164 262','#2a0d08',14)+stroke('M58 200L164 262','#c99a2e',7)+bar(100,228,22,20,4,'#ffd000')+[216,236].map(y=>oval(150,y,4,4,'#ffd000',line(1.5))).join('');
  if(outfit==5) out+=stroke('M112 192V262',INK,4)+stroke('M112 192V262','#9a9aa0',2)+oval(78,226,17,17,'#2a0d08')+oval(78,226,5,5,'#ffd500')+[0,120,240].map(a=>`<path transform="rotate(${a} 78 226)" d="M78 219L70 211Q78 207 86 211Z" fill="#ffd500"/>`).join('');
  if(outfit==6) out+=shape('M90 172L112 236L134 172Q112 188 90 172Z','#fff')+shape('M90 172L112 236L76 204L86 198L76 186ZM134 172L112 236L148 204L138 198L148 186Z','#15151b',2)+shape('M112 190L92 180V200ZM112 190L132 180V200Z','#e3170a',2.5)+oval(112,190,5,6,'#e3170a',line(2))+flame(148,226,.6);

  // head
  out+=oval(62,108,9,13,skin,line())+oval(162,108,9,13,skin,line())+stroke('M60 104q7 4 3 12',shade,2.5)+stroke('M164 104q-7 4-3 12',shade,2.5);
  if(woman) out+=oval(61,126,4,4,'#ffd000',line(1.5))+oval(163,126,4,4,'#ffd000',line(1.5));
  out+=shape(woman?'M64 92C64 58 84 44 112 44S160 58 160 92C160 126 138 160 112 160S64 126 64 92Z':'M63 92C63 56 84 42 112 42S161 56 161 92L158 122C152 146 134 162 112 162S72 146 66 122Z',skin);
  out+=soft(woman?'M156 88C158 124 138 156 112 158C134 150 148 122 148 90Z':'M158 88L155 121C149 143 132 158 112 160C132 148 147 130 148 92Z',shade,.6);
  if(!woman) out+=soft('M70 122C74 146 92 160 112 160S150 146 154 122C146 134 132 130 112 130S78 134 70 122Z',hair,.28);
  if(face==1||face==2||face==3||face==4) out+=oval(78,121,11,7,'#f0403a','opacity=".5"')+oval(146,121,11,7,'#f0403a','opacity=".5"');

  // eyes, brows and mouth
  const eye=(x,y,rx,ry,p,lid)=>oval(x,y,rx,ry,'#fff',line(2.5))+oval(x+1,y+1,p,p,'#4a2a16')+oval(x+1,y+1,p*.55,p*.55,'#140404')+oval(x+p*.55+1,y-p*.45,1.8,1.8,'#fff')+(lid?shape(`M${x-rx-1} ${y-1}Q${x} ${y-ry-7} ${x+rx+1} ${y-1}Q${x} ${y-ry+3} ${x-rx-1} ${y-1}Z`,skin,2.5):'');
  const tear=(x,y)=>shape(`M${x} ${y}c8 12 10 22 2 24c-8 0-9-10-2-24Z`,'#8fdcff',2);
  const teeth=shape('M90 138Q112 126 134 138Q136 152 124 150Q112 143 100 150Q88 152 90 138Z','#fff')+stroke('M92 141H132M101 134V147M112 132V143M123 134V147',INK,1.5);
  if(face==0) out+=eye(91,101,11,9,6,true)+eye(133,101,11,9,6,true)+shape('M76 85Q92 80 106 90L104 95Q90 88 77 91Z',hair,2)+shape('M118 87Q132 73 149 79L148 85Q134 82 120 93Z',hair,2)+shape('M92 134Q114 140 136 127Q132 150 114 150Q98 149 92 134Z','#fff')+stroke('M96 139Q114 146 133 133','#c9c0b8',1.5);
  if(face==1) out+=eye(91,100,13,13,3.5)+eye(133,100,13,13,3.5)+stroke('M77 85Q90 82 103 73',hair,6)+stroke('M121 73Q134 82 147 85',hair,6)+teeth+tear(157,62)+tear(68,70);
  if(face==2) out+=eye(90,99,14,15,7)+eye(134,103,9,9,3)+stroke('M74 76Q90 68 106 79',hair,6)+stroke('M122 89Q134 86 147 91',hair,6)+shape('M87 129Q112 138 138 127Q136 159 112 159Q90 158 87 129Z','#5c0f0a')+shape('M97 146Q112 136 128 146L126 168Q112 182 99 168Z','#ff5d7d',2.5)+stroke('M112 150V166','#c93456',2.5)+tear(76,110)+tear(148,112);
  if(face==3) out+=stroke('M80 96L100 104L80 110M144 96L124 104L144 110',INK,5)+stroke('M76 88Q90 86 102 78',hair,6)+stroke('M122 78Q134 86 148 88',hair,6)+stroke('M80 112Q70 140 76 172M144 112Q154 140 148 172','#8fdcff',9)+shape('M92 152Q96 126 112 126T132 152Q112 142 92 152Z','#5c0f0a');
  if(face==4) out+=eye(91,100,12,13,4)+eye(133,100,12,13,4)+stroke('M78 78Q92 74 104 82M120 82Q132 74 146 78',hair,6)+oval(112,140,14,16,'#5c0f0a',line())+shape('M108 142C130 128 140 142 158 134C154 148 166 150 178 146C168 160 178 168 188 170C170 174 164 188 146 180C140 190 122 182 118 170C108 164 104 152 108 142Z','#ff7a00',2.5)+soft('M114 144C130 140 138 150 150 148C148 156 156 162 164 164C150 166 146 176 136 170C124 172 116 156 114 144Z','#ffd000');
  if(face==5) out+=shape('M70 90H108Q108 116 90 116T70 90ZM116 90H154Q154 116 134 116T116 90Z','#15151b',3)+stroke('M106 94Q112 90 118 94M70 92L62 98M154 92L162 98',INK,4)+stroke('M78 97L86 108M124 97L132 108','#fff',3)+stroke('M94 136Q114 148 134 132',INK,4)+stroke('M128 134L150 150',INK,7)+stroke('M128 134L150 150','#c99a2e',3)+flame(152,148,.35);
  out+=stroke('M113 106Q119 119 108 121',shade,3.5);
  if(woman&&face!=3&&face!=5) out+=stroke('M79 96l-7-5M145 96l7-5',INK,3);
  if(woman&&face==0) out+=stroke('M96 135Q114 141 133 129','#d9304f',4);

  // front hair
  const hairline=woman?'M62 98C56 56 82 34 114 36C150 38 168 62 163 100C152 90 146 76 144 64C128 80 98 88 76 82C70 86 66 92 62 98Z':'M63 96C54 64 66 40 88 36C88 28 100 22 108 26C118 14 146 18 148 32C166 36 172 62 161 96C156 82 154 70 146 62C126 72 96 70 80 62C70 70 66 82 63 96Z';
  if(style==0||style==3) out+=shape(style==3&&!woman?'M63 92C60 52 86 38 112 38S164 52 161 92C150 68 132 60 112 60S74 68 63 92Z':hairline,hair)+stroke('M84 52Q108 42 136 50',shine,6);
  if(style==1) out+=[[72,66],[88,48],[110,42],[132,46],[152,64],[96,62],[124,60]].map(([x,y])=>oval(x,y,17,16,hair,line(2.5))+stroke(`M${x-7} ${y-4}q7-8 14 0`,shine,3)).join('');
  if(style==2) out+=soft('M66 88C64 58 84 44 112 44S160 58 158 88C146 64 130 58 112 58S78 64 66 88Z',hair,.35)+shape('M92 62L84 30L100 36L100 4L114 24L130 0L130 32L148 24L134 62Q114 50 92 62Z',hair)+stroke('M104 48L106 24M120 46L126 18',shine,4);
  if(style==4) out+=stroke('M84 62Q94 50 110 48','#fff',6);

  // headgear
  if(hat==2) out+=shape('M58 70C58 28 82 10 112 10S166 28 166 70Z','#e3170a')+soft('M140 18C158 30 163 50 163 68H146C148 46 146 30 140 18Z','#9c0b06')+stroke('M74 52C76 32 88 22 102 18','#ff7a6a',7)+shape('M46 68Q112 52 178 68Q184 80 170 82Q112 68 54 82Q40 80 46 68Z','#b80f08')+shape('M112 24L128 34V50Q122 60 112 64Q102 60 96 50V34Z','#ffd000',2.5)+flame(112,45,.55);
  if(hat==3) out+=shape('M76 44C50 44 46 8 72 2C74 -20 100 -26 112 -12C124 -26 150 -20 152 2C178 8 174 44 148 44Z','#fff')+soft('M148 6C166 12 164 36 146 40L142 40C152 30 154 18 148 6Z','#d8d2c8')+shape('M74 40Q112 32 150 40V66Q112 56 74 66Z','#fff')+stroke('M94 40V55M112 38V53M130 40V55','#d8d2c8',3)+stroke('M88 8Q92 20 90 32M136 8Q132 20 134 32','#d8d2c8',3);
  if(hat==4) out+=shape('M78 58C54 50 48 24 58 6C62 28 78 36 98 42ZM146 58C170 50 176 24 166 6C162 28 146 36 126 42Z','#e3170a')+stroke('M62 24Q68 36 80 42M162 24Q156 36 144 42','#ff7a6a',4);
  if(hat==5) out+=shape('M70 58L64 14L90 34L112 6L134 34L160 14L154 58Q112 46 70 58Z','#ffd000')+oval(112,42,6,7,'#e3170a',line(2))+oval(88,46,4,5,'#2663d9',line(2))+oval(136,46,4,5,'#2663d9',line(2))+[[64,14],[112,6],[160,14]].map(([x,y])=>oval(x,y,5,5,'#fff1d0',line(2))).join('');
  if(hat==6) out+=shape('M76 60C74 22 86 8 98 16Q112 24 126 16C138 8 150 22 148 60Z','#9a5a2a')+shape('M76 50Q112 40 148 50V60Q112 50 76 60Z','#4a2410',2)+shape('M34 46C44 72 80 72 112 58C144 72 180 72 190 46C188 68 162 80 112 72C62 80 36 68 34 46Z','#b06d36');
  if(hat==7) out+=shape('M82 50C86 8 98 -8 112 -8S138 8 142 50Z','#f2b632')+stroke('M88 30l8 8 8-8 8 8 8-8 8 8 8-8','#e3170a',5)+shape('M14 54C36 78 188 78 210 54C206 40 160 46 112 46S18 40 14 54Z','#f2b632')+stroke('M24 56Q112 76 200 56','#2b8a3e',5)+[48,80,112,144,176].map(x=>oval(x,62,4,4,'#e3170a')).join('');
  if(hat==8) out+=oval(112,10,44,11,'none',`stroke="${INK}" stroke-width="11"`)+oval(112,10,44,11,'none','stroke="#ffe34d" stroke-width="6"');
  if(hat==9) out+=shape('M62 62C70 20 92 12 112 12S154 20 162 62Q112 46 62 62Z','#1d1d24')+shape('M40 56C60 34 86 48 112 46S164 34 184 56C160 70 140 58 112 60S64 70 40 56Z','#1d1d24')+oval(112,32,9,8,'#fff',line(2))+stroke('M100 44L124 34M100 34L124 44','#fff',3)+oval(109,31,2,2,INK)+oval(115,31,2,2,INK);
  if(outfit==2&&v('hat')==0&&face!=5) out+=`<path fill="#d7141a" ${line(2.5)} fill-rule="evenodd" d="M63 92Q84 78 112 94Q140 78 161 92Q158 118 136 116Q122 114 112 104Q102 114 88 116Q66 118 63 92Z M76 101a15 14 0 1 0 30 0a15 14 0 1 0-30 0Z M118 101a15 14 0 1 0 30 0a15 14 0 1 0-30 0Z"/>`;
  if(outfit==3&&v('hat')==0) out+=oval(112,96,82,88,'#bfefff',`fill-opacity=".16" stroke="#eef2f7" stroke-width="7"`)+stroke('M48 76Q58 36 96 20','#fff',7)+stroke('M168 128Q162 146 150 158','#fff',5);

  // forearm, attribute and a fist wrapped around it
  out+=shape('M146 238C160 246 176 240 188 214L220 226C212 256 190 274 150 266Z',cloth)+stroke('M187 217L218 229',dark,9);
  const grip=[30,40,18,16,26,44,18,12][item];
  if(item==0) out+=bar(188,110,30,126,6,'#e9f7ff',line())+soft('M190 140H216V232H190Z','#fff')+stroke('M190 140H216M193 154h10M193 168h10M193 182h10',INK,2)+bar(197,96,12,15,2,'#cfd8e0')+stroke('M203 96V80',INK,4)+bar(180,106,46,9,3,'#cfd8e0')+bar(196,236,14,18,2,'#cfd8e0')+bar(184,252,38,10,4,'#e3170a')+shape('M198 50c8 12 10 20 2 22c-8 0-9-9-2-22Z','#fff',2);
  if(item==1) out+=bar(183,136,40,112,16,'#e3170a',line())+soft('M208 142Q220 148 220 160V232Q218 244 208 246Z','#9c0b06')+stroke('M191 156V230','#ff8a7a',4)+bar(196,120,14,18,2,'#3b3b42')+shape('M190 122L220 108L223 116L212 124H192Z','#3b3b42')+stroke('M197 125C170 122 170 160 180 180',INK,8)+bar(190,158,28,26,3,'#fff1d0')+flame(204,171,.5);
  if(item==2) out+=bar(195,156,16,86,8,'#2663d9')+oval(203,124,35,35,'#fff1d0',line(3.5))+[20,140,260].map(a=>`<path transform="rotate(${a} 203 124)" d="M203 124C186 114 188 94 204 94C218 96 214 114 203 124Z" fill="#21b7c9" ${line(2)}/>`).join('')+oval(203,124,7,7,'#ffd000',line(2.5))+stroke('M160 104q-10 20 0 40','#fff',3);
  if(item==3) out+=shape('M198 250C186 214 168 190 176 150C180 126 214 120 228 138C240 180 222 230 198 250Z','#e3170a')+stroke('M184 148C180 172 190 196 196 214','#ff8a7a',6)+shape('M182 136Q190 118 204 122Q206 104 222 98L228 106Q216 110 216 124Q230 128 228 142Q206 130 182 136Z','#2b8a3e')+flame(176,108,.7);
  if(item==4) out+=shape('M188 172L204 250L220 172Z','#e0a456')+stroke('M193 186L212 206M214 186L197 208',"#9a5a2a",2)+oval(204,156,25,22,'#ff9fce',line())+oval(204,132,21,20,'#fff1d0',line())+oval(204,108,17,17,'#8fdcff',line())+oval(206,90,7,7,'#e3170a',line(2))+stroke('M196 126q4-8 12-8','#fff',4);
  if(item==5) out+=shape('M182 148L194 128H214L226 148V250H182Z','#fdfaf4')+soft('M214 130L225 148V248H214Z','#d8d2c8')+shape('M182 164H226V200H182Z','#2663d9',2)+`<text x="204" y="189" text-anchor="middle" font-family="Impact,sans-serif" font-size="17" fill="#fff">MELK</text>`+bar(194,120,20,9,2,'#e3170a');
  if(item==6) out+=shape('M176 120H232C232 156 220 172 204 172S176 156 176 120Z','#ffd000')+stroke('M177 130C160 130 164 156 186 156M231 130C248 130 244 156 222 156',INK,9)+stroke('M177 130C160 130 164 156 186 156M231 130C248 130 244 156 222 156','#ffd000',4)+bar(198,170,12,66,3,'#e0a800')+bar(184,234,40,16,3,'#7a4f12')+stroke('M188 130Q188 150 196 160','#fff',5)+flame(207,142,.6);
  if(item==7) out+=bar(198,96,10,164,4,'#8d1a1a')+shape('M172 62L184 80V100Q184 108 196 108V72L203 52L210 72V108Q222 108 222 100V80L234 62V104Q232 122 210 122H196Q174 122 172 104Z','#e3170a')+stroke('M203 66V108','#ff8a7a',3);
  const left=203-grip/2-6, width=grip+12;
  out+=[0,1,2,3].map(i=>bar(left+(i==3?3:0),200+i*9.5,width-(i==3?6:0),10.5,5.2,skin,line(2.2))).join('')+shape(`M${left+width-4} 204c10 2 14 14 8 24l-10 8c-6-8-8-22 2-32Z`,skin,2.2)+stroke(`M${left+6} 209.5h${width*.4}M${left+6} 219h${width*.4}`,shade,1.5);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -30 252 292" aria-hidden="true">${out}</svg>`;
}
const background=f=>BACKGROUNDS[(+f.bg||0)%BACKGROUNDS.length];
const paint=f=>{const [a,b,c]=background(f);return `repeating-conic-gradient(from 0deg at 50% 55%,#ffffff1f 0 9deg,transparent 9deg 18deg),radial-gradient(circle at 50% 55%,${a},${b} 50%,${c})`};

// "power level": just for fun, but always the same for the same fighter
const power=f=>40+Object.keys(OPTIONS).reduce((sum,key,i)=>sum+(+f[key]||0)*(i*7+3),0)%60;

/* ---------- page section ---------- */
const style=document.createElement('style');
style.textContent=`
#crew-dialog{width:min(94vw,440px);max-height:92vh;max-height:92dvh;margin:auto;padding:20px 14px;overflow-y:auto;overscroll-behavior:contain;text-align:center;background:#1d0604;color:#fff1d0;border:4px solid #ffd000;border-radius:14px;box-shadow:0 0 60px #e3170a}
#crew-dialog[open]{animation:crew-in .4s}
#crew-dialog::backdrop{background:#000c}
#crew-dialog h2,#crew-warning h2{font:400 2.4rem/1 'Bangers',Impact,sans-serif;color:#ffd000;text-shadow:3px 3px 0 #e3170a;margin:4px 0 16px}
#crew-close{position:sticky;top:0;float:right;width:42px;height:42px;border-radius:50%;border:3px solid #140404;background:#ffd000;font-size:1.2rem;cursor:pointer;z-index:1}
#crew-warning .sign{font-size:4rem;line-height:1.2}
#crew-warning ul{list-style:none;padding:0;margin:0 0 20px;text-align:left}
#crew-warning li{margin:10px 0;padding-left:34px;text-indent:-34px}
.crew-tabs{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;padding:6px 0 10px}
.crew-tabs button{flex:none;font:1.15rem 'Bangers',Impact,sans-serif;letter-spacing:.05em;padding:7px 12px;border-radius:20px;border:3px solid #ff7a00;background:#240806;color:#fff1d0;cursor:pointer}
.crew-tabs button[aria-selected=true]{background:#ff7a00;color:#140404}
.crew-actions{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:8px}
.crew-actions button,.crew-card button{font:.95rem 'Special Elite',monospace;padding:8px 12px;border-radius:8px;border:2px solid #fff1d0;background:#240806;color:#fff1d0;cursor:pointer}
.crew-card small{display:block;background:#140404;color:#fff1d0;font-size:.75rem;padding:0 6px 8px;line-height:1.35}
.crew-card button{width:100%;border-radius:0;border-width:2px 0 0}
.crew{max-width:680px;margin:0 auto;padding:60px 14px;text-align:center;position:relative;z-index:2}
.crew h2{font:400 clamp(2.4rem,10vw,4rem)/1 'Bangers',Impact,sans-serif;color:#ffd000;text-shadow:4px 4px 0 #e3170a;margin-bottom:18px}
.crew-preview{position:relative;width:200px;margin:0 auto 14px;border:4px solid #fff1d0;border-radius:12px;padding-top:8px}
.crew svg,#crew-dialog svg{display:block;width:100%}
.crew-row{margin:12px 0}
.crew-row b{display:block;font:400 1.3rem 'Bangers',Impact,sans-serif;color:#ff7a00;letter-spacing:.05em}
.crew-row button{font:1rem 'Special Elite',monospace;padding:10px 12px;margin:4px 2px;border:3px solid #fff1d0;border-radius:8px;background:#240806;color:#fff1d0;cursor:pointer}
.crew-row button[aria-pressed=true]{background:#ffd000;color:#140404;border-color:#ffd000}
#crew-dialog select,#crew-dialog input{font:1.2rem 'Special Elite',monospace;text-align:center;padding:12px;width:100%;max-width:300px;margin:10px 0 16px;border:3px solid #ffd000;background:#140404;color:#fff1d0}
.crew-message{min-height:1.6em;margin-top:14px;color:#ffd000}
.crew-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(135px,1fr));gap:12px;margin-top:20px}
.crew-card{background:linear-gradient(#ff7a00,#a80d03);border:4px solid #ffd000;border-radius:10px;overflow:hidden;box-shadow:5px 5px 0 #e3170a;animation:crew-in .5s backwards}
.crew-card p{background:#140404;color:#ffd000;font:400 1.3rem 'Bangers',Impact,sans-serif;letter-spacing:.04em;padding:6px;overflow-wrap:anywhere;margin:0}
@keyframes crew-in{from{transform:scale(.3) rotate(-12deg);opacity:0}}
`;
document.head.append(style);

const section=document.createElement('section');
section.className='crew';
section.innerHTML=`<h2>DE UITDAGERS</h2><p id="crew-count"></p><div class="crew-grid" id="crew-grid"></div>`;

const dialog=document.createElement('dialog');
dialog.id='crew-dialog';
dialog.innerHTML=`<button id="crew-close" aria-label="Sluiten">✕</button>
<div id="crew-warning"><div class="sign">⚠️</div><h2>WACHT EVEN!</h2>
<ul><li>📜 Deze registratie is <b>permanent</b>. Zelfs je oma kan je er niet meer uit praten.</li>
<li>🕵️ Je gegevens belanden bij <b>De Organisatie</b>. Die vergeet niets.</li>
<li>👀 Iedereen met de link ziet je naam en je vechter.</li></ul>
<button class="btn" id="crew-accept">IK TEKEN MIJN LOT</button></div>
<div id="crew-creator" hidden><h2>KIES JE VECHTER</h2><select id="crew-player" aria-label="Wie ben jij?"></select><div class="crew-preview" id="crew-preview"></div>
<div class="crew-actions"><button type="button" id="crew-random">🎲 Verras me</button></div>
<div class="crew-tabs" id="crew-tabs" role="tablist"></div><div id="crew-rows"></div>
<input id="crew-name" maxlength="16" placeholder="Strijdnaam (mag)" aria-label="Strijdnaam"><br>
<input id="crew-pin" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Pincode: 4 cijfers" aria-label="Pincode van 4 cijfers"><br>
<button class="btn" id="crew-save">🔥 IK DAAG UIT</button>
<p class="crew-message" id="crew-message" aria-live="polite"></p></div>`;

// the poster button only shows for the host: add ?host to the link
if(new URLSearchParams(location.search).has('host')){
  const b=document.createElement('button');b.className='btn';b.id='crew-poster';b.textContent='🖼️ Download groepsposter';b.style.marginTop='24px';
  b.onclick=async()=>{b.disabled=true;try{await downloadPoster()}catch{b.textContent='Mislukt, probeer opnieuw'}b.disabled=false};
  section.append(b);
}
const join=document.getElementById('join');
const footer=document.querySelector('footer');
const loserSection=document.getElementById('tom'); // Tom comes first, then the challengers
if(loserSection)loserSection.after(section);else if(join)join.closest('section').after(section);else if(footer)footer.before(section);else document.body.append(section);
document.body.append(dialog);
const $=id=>document.getElementById(id);
function openCreator(){
  $('crew-warning').hidden=false;$('crew-creator').hidden=true;
  dialog.showModal();dialog.scrollTop=0;
}
if(join)join.onclick=openCreator;
else{const b=document.createElement('button');b.className='btn';b.textContent='🔥 IK DOE MEE';b.onclick=openCreator;section.append(b)}
$('crew-close').onclick=()=>dialog.close();
$('crew-accept').onclick=()=>{$('crew-warning').hidden=true;$('crew-creator').hidden=false;dialog.scrollTop=0};

/* ---------- storage ---------- */
const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const fighter=Object.fromEntries(Object.keys(OPTIONS).map(k=>[k,0]));
let fighters=[];
const found=()=>fighters.find(f=>f.player==$('crew-player').value);

let tab='gender';
function render(){
  $('crew-preview').innerHTML=draw(fighter);
  $('crew-preview').style.background=paint(fighter);
  $('crew-tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab==tab));
  $('crew-rows').querySelectorAll('.crew-row').forEach(r=>r.hidden=r.dataset.row!=tab);
  $('crew-rows').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',fighter[b.dataset.key]==b.dataset.value));
}
for(const key in OPTIONS){
  const t=document.createElement('button');t.type='button';t.dataset.tab=key;t.textContent=LABELS[key];t.setAttribute('role','tab');
  t.onclick=()=>{tab=key;render()};$('crew-tabs').append(t);
  const row=document.createElement('div');row.className='crew-row';row.dataset.row=key;
  row.innerHTML=OPTIONS[key].map((o,i)=>`<button type="button" data-key="${key}" data-value="${i}">${o}</button>`).join('');
  row.onclick=e=>{const d=e.target.dataset;if(d.key){fighter[d.key]=+d.value;render()}};
  $('crew-rows').append(row);
}
$('crew-random').onclick=()=>{for(const key in OPTIONS)if(key!='gender')fighter[key]=Math.floor(Math.random()*OPTIONS[key].length);render()};
render();

// turns a fighter into a picture to save or share
async function makeCard(f){
  const c=document.createElement('canvas');c.width=720;c.height=1000;const g=c.getContext('2d');
  const [a,b,d]=background(f),fill=g.createRadialGradient(360,450,40,360,450,640);
  fill.addColorStop(0,a);fill.addColorStop(.5,b);fill.addColorStop(1,d);g.fillStyle=fill;g.fillRect(0,0,720,1000);
  const art=new Image(),ready=new Promise((done,fail)=>{art.onload=done;art.onerror=fail});art.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(draw(f).replace('<svg ','<svg width="756" height="876" '));
  await ready;g.drawImage(art,-18,70,756,876);
  g.textAlign='center';g.lineJoin='round';
  const write=(text,y,size,color)=>{g.font=`${size}px Bangers,Impact,sans-serif`;while(g.measureText(text).width>660&&size>20){size-=4;g.font=`${size}px Bangers,Impact,sans-serif`}g.lineWidth=size/6;g.strokeStyle='#140404';g.strokeText(text,360,y);g.fillStyle=color;g.fillText(text,360,y)};
  g.fillStyle='#140404';g.fillRect(0,850,720,150);
  write('GEHEIM DOSSIER · VECHTER',70,48,'#fff1d0');
  write(f.name,920,76,'#ffd000');
  write(`“${OPTIONS.motto[(+f.motto||0)%OPTIONS.motto.length]}”  ⚡${power(f)}`,972,34,'#fff1d0');
  return c;
}
function savePng(canvas,filename){
  canvas.toBlob(async blob=>{
    const file=new File([blob],filename,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})&&matchMedia('(pointer: coarse)').matches){
      try{await navigator.share({files:[file]});return}catch(e){if(e.name=='AbortError')return}
    }
    const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=filename;
    document.body.append(link);link.click();link.remove();
  });
}
const download=async f=>savePng(await makeCard(f),'vechter-'+f.player.toLowerCase()+'.png');

// group poster with every fighter, ready to print
async function downloadPoster(){
  if(!fighters.length)return;
  if(document.fonts)await document.fonts.load('80px Bangers').catch(()=>{});
  const cards=await Promise.all(fighters.map(makeCard));
  let podium=[];try{podium=((await (await fetch(API,{method:'POST',body:JSON.stringify({action:'scores'})})).json()).scores||[]).slice(0,3)}catch{} // top 3 of the dodge game
  const cols=Math.ceil(Math.sqrt(cards.length)),rows=Math.ceil(cards.length/cols);
  const w=540,h=750,gap=30,top=300;
  const c=document.createElement('canvas');c.width=cols*(w+gap)+gap;c.height=top+rows*(h+gap)+gap+60+(podium.length?420:0);
  const g=c.getContext('2d');
  g.fillStyle='#140404';g.fillRect(0,0,c.width,c.height);
  g.fillStyle='#e3170a44';
  for(let a=0;a<Math.PI*2;a+=Math.PI/12){g.beginPath();g.moveTo(c.width/2,c.height/2);g.arc(c.width/2,c.height/2,c.width+c.height,a,a+Math.PI/24);g.fill()}
  g.textAlign='center';g.lineJoin='round';
  const write=(text,y,size,color)=>{g.font=`${size}px Bangers,Impact,sans-serif`;while(g.measureText(text).width>c.width-60&&size>20){size-=4;g.font=`${size}px Bangers,Impact,sans-serif`}g.lineWidth=size/6;g.strokeStyle='#e3170a';g.strokeText(text,c.width/2,y);g.fillStyle=color;g.fillText(text,c.width/2,y)};
  write('DE UITDAGERS',170,160,'#ffd000');
  write('Wie overleeft de hitte?',260,60,'#fff1d0');
  cards.forEach((card,i)=>{
    const row=Math.floor(i/cols),inRow=Math.min(cols,cards.length-row*cols); // center the last row
    const x=(c.width-inRow*(w+gap)+gap)/2+(i%cols)*(w+gap),y=top+row*(h+gap);
    g.drawImage(card,x,y,w,h);g.strokeStyle='#ffd000';g.lineWidth=8;g.strokeRect(x,y,w,h);
  });
  if(podium.length){
    // bottom of the poster: the podium of the dodge game
    const base=top+rows*(h+gap)+gap;
    write('TOP 3 · RED TOM',base+110,110,'#ffd000');
    const colors=['#ffd000','#d6d6d6','#d98b3a'],colW=c.width/podium.length;
    podium.forEach((r,i)=>{
      const x=colW*i+colW/2,y=base+230;
      g.fillStyle=colors[i];g.strokeStyle='#140404';g.lineWidth=10;g.beginPath();g.arc(x,y,70,0,Math.PI*2);g.fill();g.stroke();
      g.fillStyle='#140404';g.font='90px Bangers,Impact,sans-serif';g.fillText(String(i+1),x,y+32);
      const writeAt=(text,y2,size,color)=>{g.font=`${size}px Bangers,Impact,sans-serif`;while(g.measureText(text).width>colW-40&&size>20){size-=4;g.font=`${size}px Bangers,Impact,sans-serif`}g.lineWidth=size/6;g.strokeStyle='#e3170a';g.strokeText(text,x,y2);g.fillStyle=color;g.fillText(text,x,y2)};
      writeAt(r.player==='Tom'?'Mr. Tom':r.player,y+150,70,'#fff1d0');
      writeAt(r.best+' ontweken',y+205,44,'#ffd000');
    });
  }
  savePng(c,'uitdagers-poster.png');
}

function showList(list){
  $('crew-grid').innerHTML='';
  $('crew-count').textContent=list.length?`${list.length} ${list.length==1?'dappere durft':'dapperen durven'} het aan.`:'Nog niemand. Wie is de eerste?';
  list.forEach((f,i)=>{
    const card=document.createElement('div');card.className='crew-card';card.style.animationDelay=i*.1+'s';
    card.innerHTML=draw(f);card.firstChild.style.background=paint(f);
    const p=document.createElement('p');p.textContent=f.name==f.player?f.player:`${f.name} (${f.player})`;
    const info=document.createElement('small');info.textContent=`“${OPTIONS.motto[(+f.motto||0)%OPTIONS.motto.length]}” ⚡ Vuurkracht ${power(f)}`;
    const save=document.createElement('button');save.type='button';save.textContent='📸 Bewaar kaart';save.onclick=()=>download(f);
    card.append(p,info,save);
$('crew-grid').append(card);
  });
}
function fillPlayers(){
  const select=$('crew-player'),chosen=select.value;
  select.innerHTML='<option value="">Wie ben jij?</option>';
  PLAYERS.forEach(p=>select.add(new Option(fighters.some(f=>f.player==p)?`🔒 ${p} (bezet)`:p,p)));
  select.value=chosen;
}
function choose(){
  const f=found();
  if(f){for(const key in OPTIONS)fighter[key]=+f[key]||0;render()}
  $('crew-name').value=f&&f.name!=f.player?f.name:'';
  $('crew-pin').value=store.get('crew-player')==$('crew-player').value?store.get('crew-pin')||'':'';
  $('crew-pin').placeholder=f?'Jouw pincode':'Kies pincode: 4 cijfers';
  $('crew-save').textContent=f?'✏️ WIJZIG MIJN VECHTER':'🔥 IK DAAG UIT';
  $('crew-message').textContent=f?`${f.player} is al aangemeld. Ben jij dat? Vul je pincode in om te wijzigen.`:'';
}
function update(list){fighters=list;showList(list);fillPlayers();window.crewList=list;dispatchEvent(new CustomEvent('crew-update',{detail:list}))}
$('crew-player').onchange=choose;

async function call(body){
  const stop=new AbortController();setTimeout(()=>stop.abort(),15000);
  const r=await fetch(API,{method:'POST',body:JSON.stringify(body),signal:stop.signal}); // text/plain: no preflight
  const d=await r.json();
  if(!Array.isArray(d.list)&&d.ok)throw 0;
  return d;
}

fillPlayers();
call({action:'list'}).then(d=>{
  update(d.list);
  const me=store.get('crew-player');
  if(me&&d.list.some(f=>f.player==me)){$('crew-player').value=me;choose()}
}).catch(()=>$('crew-count').textContent='De lijst is even niet te laden. Ververs de pagina.');

$('crew-save').onclick=async()=>{
  const player=$('crew-player').value,pin=$('crew-pin').value.trim(),say=t=>$('crew-message').textContent=t;
  if(!player)return say('Eerst even: wie ben jij?');
  if(!/^\d{4}$/.test(pin))return say('Je pincode moet uit 4 cijfers bestaan.');
  $('crew-save').disabled=true;say('Bezig…');
  try{
    const d=await call({action:'save',player,pin,fighter:{...fighter,name:$('crew-name').value.trim()}});
    if(d.list)update(d.list);
    if(d.ok){store.set('crew-player',player);store.set('crew-pin',pin);choose();say('Je staat erop! Onthoud je pincode. 😈');
      setTimeout(()=>{dialog.close();section.scrollIntoView({behavior:'smooth'})},1600)}
    else say(d.reason=='pin'?'Verkeerde pincode. Dit is niet jouw vechter! 🚨':d.reason=='wait'?'Te vaak geraden. Probeer het over 10 minuten.':'Opslaan lukte niet.');
  }catch{say('Opslaan lukte niet. Probeer het nog eens.')}
  $('crew-save').disabled=false;
};
})();
