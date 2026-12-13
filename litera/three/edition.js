'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const icons={
  books:'<path d="M3 4h4v16H3zM9.5 4h3.2v16H9.5zM15 5l3.4-1 3.5 15-3.5 1z"/>',
  save:'<path d="M5 20.7V5a2 2 0 012-2h10a2 2 0 012 2v15.7L12 16z"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  tune:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  sparkle:'<path d="M10 3q.8 8.2 8 9-7.2.8-8 9-.8-8.2-8-9 7.2-.8 8-9ZM19 2v6m-3-3h6M19 16v4m-2-2h4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l3.5 2"/>',
  down:'<path d="m6 9 6 6 6-6"/>',close:'<path d="m5 5 14 14M5 19 19 5"/>',
  sound:'<path d="M3 10v4m4.5-8v12M12 3v18m4.5-14v10m4.5-8v6"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
  eye:'<path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3"/>',
  list:'<rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/>',
  prev:'<path d="M5 5v14m14-14L9 12l10 7z" fill="currentColor"/>',
  next:'<path d="M19 5v14M5 5l10 7-10 7z" fill="currentColor"/>',
  play:'<path d="M7 4.8L19 12 7 19.2z" fill="currentColor"/>',pause:'<path d="M7 5h3v14H7zm7 0h3v14h-3z" fill="currentColor"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
  check:'<path d="m5 12 4 4L19 6"/>'
};
const icon=i=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${icons[i]}</svg>`;
$$('[data-i]').forEach(x=>x.innerHTML=icon(x.dataset.i));

const bind=(id,fn)=>$('#'+id).onclick=fn;
const frame=$('.frame'),cover=$('#cover'),sheet=$('#sheet'),touch=$('#touch'),finish=$('#final'),line=$('#line');
const bookURL='https://www.litres.ru/book/erih-mariya-remark/tri-tovarischa-32544665/';
const key='litera.three.v1';
const pref={pos:0,done:false,marks:[],sound:true,volume:.55,size:1,speed:1};
try{Object.assign(pref,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(pref))}catch{}}
const start=[],pages=[];
episodes.forEach((ep,ch)=>{
 start.push(pages.length);
 ep.frames.forEach((texts,j)=>texts.forEach(t=>pages.push({ch,q:ep.order?.[j]??j,t})))
});
const count=pages.length;
let index=0,story=null,ending=false,automatic=false,autoTimer=0,toastTimer=0,artKey='',ticket=0;
const part=()=>pages[index].ch;
const pad=n=>String(n).padStart(2,'0');
const file=ch=>'./p'+(ch+1)+'.jpg';
const link='<a class="booklink" target="_blank" rel="noopener noreferrer" href="'+bookURL+'">Издание романа на Литресе ↗</a>';
function toast(str){let el=$('#toast');clearTimeout(toastTimer);el.textContent=str;el.hidden=false;toastTimer=setTimeout(()=>el.hidden=true,1900)}

function titlePage(){
  story=null;ending=false;automatic=false;clearTimeout(autoTimer);score.stop();artKey='';ticket++;
  if(sheet.open)sheet.close();
  frame.className='frame ready';finish.hidden=true;cover.hidden=false;
  $('#painting').replaceChildren();$('#hint').hidden=true;$('#retry').hidden=true;$('#toast').hidden=true;
  const progress=pref.pos>0&&!pref.done;
  $('#go').disabled=false;$('#go').innerHTML=icon('book')+(progress?'Продолжить':pref.done?'Перечитать':'Читать');
  $('#progress').textContent=progress?'Эпизод '+(pages[pref.pos].ch+1)+' из '+episodes.length+' · '+Math.round(pref.pos*100/count)+'%':pref.done?'Прочитано':'Рассказ от лица Робби';
  $('#bookName').textContent='Три товарища';
  document.title='Три товарища · Литера';ambiance();
  let pre=new Image();pre.src=file(progress?pages[pref.pos].ch:0)
}
function launch(n,remember=true){
 if(!Number.isInteger(n)||!pages[n])return;
 if(sheet.open)sheet.close();
 if(remember&&!story&&!history.state?.reading)history.pushState({reading:true},'','#read');
 story={id:12,track:'Пока едет Карл'};ending=false;index=n;pref.done=false;
 frame.className='frame';cover.hidden=true;finish.hidden=true;automatic=false;
 $('#hint').hidden=!!pref.hinted;pref.hinted=true;
 $('#toast').hidden=true;drawStory()
}
function leave(){
 if(history.state?.reading)history.back();
 else{history.replaceState(null,'',location.pathname+location.search);titlePage()}
}
window.addEventListener('popstate',()=>{if(history.state?.reading)launch(pref.done?0:pref.pos,false);else titlePage()});
function mark(){
 let v=pref.marks.includes(index),el=$('#favorite');el.innerHTML=icon('save');el.classList.toggle('on',v);el.setAttribute('aria-pressed',v);el.setAttribute('aria-label',v?'Снять закладку':'Отметить страницу')
}
function bookmark(){
 const i=pref.marks.indexOf(index);if(i===-1)pref.marks.push(index);else pref.marks.splice(i,1);
 save();mark();toast(i===-1?'Закладка в оглавлении':'Закладка снята')
}
function ambiance(){
 for(const el of [$('#sound'),$('#coverMusic')]){
 el.innerHTML=icon(pref.sound?'sound':'mute');el.classList.toggle('live',pref.sound);
 el.setAttribute('aria-pressed',pref.sound);el.setAttribute('aria-label',pref.sound?'Выключить музыку':'Включить музыку')}
 if(!story||ending||!pref.sound||document.hidden||index===count-1){score.stop();return}
 try{score.play(12,part(),pref.volume)}catch{score.stop();pref.sound=false;ambiance();toast('Не удалось включить звук')}
}
function sound(){
 pref.sound=!pref.sound;if(pref.sound&&!pref.volume)pref.volume=.55;save();ambiance();
 if(!sheet.open)toast(pref.sound?(story&&index<count-1?'Играет «Пока едет Карл»':'Музыка включена'):'Музыка выключена')
}
function typeSize(){
 if(!story||ending)return;
 let scale=[.85,1,1.18][pref.size],size=Math.min(28,Math.max(19,Math.min(frame.clientHeight*.0295,frame.clientWidth*.060)))*scale;
 const allowed=Math.max(122,Math.min(frame.clientHeight*.395,frame.clientHeight-205));
 line.classList.remove('oversize');line.style.maxHeight=allowed+'px';
 do{line.style.setProperty('--textSize',size+'px');if(line.scrollHeight<=line.clientHeight+1)break;size-=.5}while(size>=[15,16.5,19][pref.size]);
 line.classList.toggle('oversize',line.scrollHeight>line.clientHeight+1);line.scrollTop=0
}
function paint(){
 const {ch,q}=pages[index],sig=ch+'-'+q;
 if(artKey===sig)return;
 artKey=sig;
 const id=++ticket,url=file(ch),img=new Image();
 $('#retry').hidden=true;
 $('#painting').innerHTML=`<span class="scene window"><span class="panel" style="background-image:url('${url}');background-position:${q%2?100:0}% ${q>1?100:0}%"></span></span>`;
 img.onload=()=>{if(ticket!==id)return;
  if(ch+1<episodes.length){let next=new Image();next.src=file(ch+1)}
 };
 img.onerror=()=>{if(ticket===id)$('#retry').hidden=false};img.src=url
}
function drawStory(){
 const {ch,q,t}=pages[index];
 paint();pref.pos=index;save();
 line.classList.remove('sweep');line.textContent=t;typeSize();void line.offsetWidth;line.classList.add('sweep');
 $('#chapter').innerHTML=`<span>${pad(ch+1)} / 20</span> · ${episodes[ch].title} ${icon('down')}`;
 $('#count').textContent=(index+1)+' / '+count;
 $('#prev').disabled=index===0;$('#next').setAttribute('aria-label',index===count-1?'Закончить чтение':'Далее');
 document.title=episodes[ch].title+' · Три товарища';mark();ambiance();clock()
}
function clock(){
 clearTimeout(autoTimer);
 let duration=Math.round((2100+line.textContent.split(/\s+/).length*345)/[.74,1,1.32][pref.speed]);
 let el=$('#timeline'),ch=part(),progress=(index-start[ch])/6;
 el.innerHTML=episodes.map((x,i)=>`<span class="${i<ch?'read':i===ch?'now':''}"></span>`).join('');
 el.style.setProperty('--delay',duration+'ms');el.style.setProperty('--fraction',progress*100+'%');el.classList.toggle('playing',automatic);
 let btn=$('#auto');btn.innerHTML=icon(automatic?'pause':'play');btn.setAttribute('aria-label',automatic?'Пауза':'Листать автоматически');btn.setAttribute('aria-pressed',automatic);
 if(automatic&&!sheet.open&&!ending&&!document.hidden&&story)autoTimer=setTimeout(()=>move(1),duration)
}
function move(delta){
 if(!story||ending||sheet.open)return;
 if(frame.classList.contains('clean')){clean();return}
 $('#hint').hidden=true;
 if(index+delta>=count){end();return}
 index=Math.max(0,index+delta);drawStory()
}
function clean(){
 automatic=false;clock();let on=frame.classList.toggle('clean');$('#eye').setAttribute('aria-label',on?'Показать текст':'Скрыть текст');$('#hint').hidden=true
}
function end(){
 ending=true;automatic=false;clearTimeout(autoTimer);score.stop();
 pref.done=true;pref.pos=0;save();frame.classList.add('done');finish.hidden=false;
 finish.innerHTML=`<div><small>Конец</small><h2>Три товарища</h2><p>Эрих Мария Ремарк</p>${link}
 <button id="toCover" class="primary">К обложке</button>
 <div class="row"><button id="again">Сначала</button><a href="../">Библиотека</a></div></div>`;
 bind('toCover',leave);bind('again',()=>launch(0))
}
function toggleAuto(){automatic=!automatic;clock();toast(automatic?'Автолистание включено':'Пауза')}
bind('go',()=>launch(pref.done?0:pref.pos));bind('coverMusic',sound);
bind('prev',()=>move(-1));bind('next',()=>move(1));bind('exit',leave);bind('eye',clean);bind('favorite',bookmark);bind('sound',sound);bind('auto',toggleAuto);
bind('retry',()=>{artKey='';paint()});
let pointer=null,swipedAt=-Infinity;
touch.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return;
 pointer={x:e.clientX,y:e.clientY,id:e.pointerId};
 if(touch.setPointerCapture)touch.setPointerCapture(e.pointerId)
});
touch.addEventListener('pointercancel',()=>{pointer=null});
touch.addEventListener('pointerup',e=>{
 if(!pointer||e.pointerId!==pointer.id)return;
 const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
 pointer=null;
 if(Math.max(Math.abs(dx),Math.abs(dy))<32){swipedAt=-Infinity;return}
 swipedAt=performance.now();move((Math.abs(dx)>Math.abs(dy)?dx:dy)<0?1:-1)
});
touch.onclick=e=>{
 if(performance.now()-swipedAt<400)return;
 const box=touch.getBoundingClientRect();
 move(e.detail&&e.clientX-box.left<box.width*.27?-1:1)
};
let wheelAt=-Infinity;
touch.addEventListener('wheel',e=>{
 if(Math.abs(e.deltaY)<18||e.ctrlKey||performance.now()-wheelAt<580)return;
 wheelAt=performance.now();move(e.deltaY>0?1:-1)
});
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||sheet.open)return;
 if(!story)return
 if(e.key==='Escape'){if(frame.classList.contains('clean'))clean();else leave();return}
 if(ending)return;
 if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();move(1)}
 else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();move(-1)}
 else if((e.key===' '||e.key==='Enter')&&e.target.tagName!=='BUTTON'){e.preventDefault();move(1)}
});
function modal(title,html){
 if(automatic){automatic=false;clock()}
 $('#hint').hidden=true;
 $('#modalTitle').textContent=title;$('#modalBody').innerHTML=html;
 if(!sheet.open)sheet.showModal();
 sheet.scrollTop=0
}
bind('dismiss',()=>sheet.close());
sheet.addEventListener('click',e=>{
 if(e.target!==sheet)return;
 const r=sheet.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()
});
function scenes(){
 let at=pref.done?-1:pages[pref.pos].ch;
 const marked=pref.marks.filter(n=>pages[n]).sort((a,b)=>a-b).map(n=>`<button class="tocEntry pinned" data-at="${n}">${icon('save')}<span>${pages[n].t.slice(0,44).trim()}…</span><small>${n+1}</small></button>`).join('');
 const body=episodes.map((ep,i)=>`<button class="tocEntry ${i===at?'here':''}" data-at="${start[i]}"><b>${pad(i+1)}</b><span>${ep.title}</span><small>${start[i]+1}</small></button>`).join('');
 modal('Оглавление',(marked?'<small>Закладки</small>'+marked:'')+'<small>Эпизоды · 120 фрагментов</small>'+body);
 $$('[data-at]').forEach(el=>el.onclick=()=>launch(+el.dataset.at))
}
for(const key of ['chapter','list','bookName','contents'])bind(key,scenes);
function settings(){
 const segment=(key,label,values)=>`<div class="setting"><b>${label}</b><div class="segment">${values.map((v,i)=>`<button data-key="${key}" data-n="${i}" class="${pref[key]===i?'selected':''}" aria-pressed="${pref[key]===i}">${v}</button>`).join('')}</div></div>`;
 modal('Настройки',segment('size','Размер текста',['Мелкий','Средний','Крупный'])+segment('speed','Автолистание',['Медленно','Обычно','Быстро'])+
 `<div class="setting"><div class="row"><div><b>Музыка</b><small>${story?'«'+story.track+'»':'Свой мотив для каждой книги'}</small></div>
 <button role="switch" aria-label="Музыка" class="switch" id="toggleSound"></button></div>
 <input aria-label="Громкость" type="range" min="0" max="100" step="1" id="vol"></div>
 <button class="how" id="guide">${icon('info')}Об издании и управлении</button>`);
 $$('[data-key]').forEach(el=>el.onclick=()=>{
   let key=el.dataset.key;pref[key]=+el.dataset.n;save();
   $$('[data-key]').filter(x=>x.dataset.key===key).forEach(x=>{x.classList.toggle('selected',x===el);x.setAttribute('aria-pressed',x===el)});
   if(story)typeSize();
 });
 const sw=$('#toggleSound'),volume=$('#vol');
 function update(){sw.classList.toggle('yes',pref.sound);sw.setAttribute('aria-checked',pref.sound);volume.value=pref.sound?Math.round(pref.volume*100):0}
 sw.onclick=()=>{sound();update()};
 volume.oninput=()=>{const prev=pref.sound;pref.volume=+volume.value/100;pref.sound=pref.volume>0;
 if(prev!==pref.sound)ambiance();else score.levelTo(pref.volume);
 update();save()};
 update();bind('guide',about)
}
bind('type',settings);
function about(){
 modal('Об издании',`<p class="sheetNote">«Три товарища»<br>Эрих Мария Ремарк</p>
 <p>Иллюстрированный пересказ от лица Роберта Локампа. Для этого издания история сокращена и разделена на 20 эпизодов. Реплики и мысли героев переданы в свободной форме.</p>
 ${link}
 <div class="setting"><b>Как читать</b>
 <p>Листай вверх или касайся справа. Чтобы вернуться на один фрагмент, коснись слева. Кнопка ▶ включает автолистание. Значок глаза откроет иллюстрацию целиком.</p>
 <p>Место чтения сохраняется само. Нажми на закладку, чтобы отметить любимую страницу. Найти её можно в оглавлении.</p>
 <small>Иллюстрации созданы с помощью ИИ. Музыкальная тема «Пока едет Карл» звучит в 20 вариациях.</small></div>
 <small id="offline">Для первой загрузки нужен интернет.</small>`);
 checkCache()
}
async function checkCache(){
 try{const reg=await navigator.serviceWorker.ready;
 const cache=await caches.open('litera-app-'+reg.scope+'-02');
 const list=await cache.keys(),el=$('#offline');
 if(el&&list.filter(k=>k.url.includes('/three/p')&&k.url.endsWith('.jpg')).length===21)el.textContent='Книга и музыка загружены для чтения без интернета.'
 }catch{}
}
bind('about',about);
document.addEventListener('visibilitychange',()=>{
 if(!story||ending)return;
 if(document.hidden){automatic=false;clock();score.stop()}
 else if(!ending)ambiance()
});
window.addEventListener('pagehide',()=>{clearTimeout(autoTimer);score.stop()});
window.addEventListener('pageshow',e=>{if(e.persisted&&story&&!ending){ambiance();clock()}});
window.addEventListener('resize',typeSize);
titlePage();
if(history.state?.reading||location.hash==='#read')history.replaceState(null,'',location.pathname+location.search);
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('../sw.js',{scope:'../'}).catch(()=>{});
