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
const bookURL='https://en.wikisource.org/wiki/The_Shadow_Over_Innsmouth_(1936)';
const key='litera.innsmouth.v1';
const pref={pos:0,done:false,marks:[],sound:true,volume:.48,size:1,speed:1,lang:0};
try{Object.assign(pref,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(pref))}catch{}}
const episodes=['Дьявольский риф','На улицах Иннсмута','Зейдок Аллен','Гилмен-хаус','Родословная'].map(title=>({title}));
const chapters=[2,41,90,159,237],roman=['I','II','III','IV','V'];
const books=[1,2].map(lang=>{
 const start=[],pages=[],first=[];
 scenesByFrame.forEach((s,q)=>{
   let p=s[0],ch=chapters.filter(k=>p>=k).length-1;
   if(start[ch]===undefined)start[ch]=pages.length;
   first.push(pages.length);
   s[lang].forEach((t,j)=>pages.push({ch,p,q,t,j,len:s[lang].length}));
 });
 return {pages,start,first}
});
let pages,start,count;
function select(){let book=books[pref.lang];pages=book.pages;start=book.start;count=pref.total=pages.length}
pref.lang=pref.lang===1?1:0;
select();
if(!pages[pref.pos])pref.pos=0;
function address(n){
 let {q,j,len}=pages[n];return {q,r:(j+.5)/len}
}
function locate({q,r}){
 const first=books[pref.lang].first[q],l=pages[first].len;
 return first+Math.min(l-1,Math.floor(r*l))
}
if(!Array.isArray(pref.marks))pref.marks=[];
function language(to){
 if(to===pref.lang)return;
 const anchor=pref.anchor||address(pref.pos);
 pref.lang=to;select();pref.pos=locate(anchor);save();
 if(story){index=pref.pos;drawStory(true)}
 else titlePage()
}
bind('language',()=>language(1-pref.lang));
let index=0,story=null,ending=false,automatic=false,autoTimer=0,toastTimer=0,artKey='',ticket=0;
const part=()=>pages[index].ch;
const file=ch=>'./p'+(ch+1)+'.jpg';
const link='<a class="booklink" target="_blank" rel="noopener noreferrer" href="'+bookURL+'">Английский текст на Викитеке ↗</a>';
function toast(str){let el=$('#toast');clearTimeout(toastTimer);el.textContent=str;el.hidden=false;toastTimer=setTimeout(()=>el.hidden=true,1900)}

function titlePage(){
  story=null;ending=false;automatic=false;clearTimeout(autoTimer);score.stop();artKey='';ticket++;
  if(sheet.open)sheet.close();
  frame.className='frame ready';finish.hidden=true;cover.hidden=false;
  $('#painting').replaceChildren();$('#hint').hidden=true;$('#retry').hidden=true;$('#toast').hidden=true;
  const progress=pref.pos>0&&!pref.done;
  $('#go').disabled=false;$('#go').innerHTML=icon('book')+(progress?'Продолжить':pref.done?'Перечитать':'Читать');
  $('#progress').textContent=progress?'Глава '+roman[pages[pref.pos].ch]+' · '+Math.floor(pref.pos*100/count)+'%':pref.done?'Прочитано':pref.lang?'Английский оригинал':'Перевод с английского';
  $('#bookName').textContent=pref.lang?'The Shadow over Innsmouth':'Тень над Иннсмутом';
  let lang=$('#language');lang.textContent=pref.lang?'RU':'EN';lang.lang=pref.lang?'ru':'en';
  lang.setAttribute('aria-label',pref.lang?'Читать по-русски':'Читать по-английски');
  $('.intro h1').innerHTML=pref.lang?'The Shadow<br>over Innsmouth':'Тень над<br>Иннсмутом';
  $('.intro h1').lang=pref.lang?'en':'ru';
  $('.intro p').textContent=pref.lang?'H. P. Lovecraft':'Говард Филлипс Лавкрафт';
  $('.edition').textContent=pref.lang?'Original text':'Полный текст';
  document.title='Тень над Иннсмутом · Литера';ambiance();
  let pre=new Image();pre.src=file(progress?Math.floor(pages[pref.pos].q/9):0)
}
function launch(n,remember=true){
 if(!Number.isInteger(n)||!pages[n])return;
 if(sheet.open)sheet.close();
 if(remember&&!story&&!history.state?.reading)history.pushState({reading:true},'','#read');
 story={id:13,track:'За рифом'};ending=false;index=n;pref.done=false;
 frame.className='frame';cover.hidden=true;finish.hidden=true;automatic=false;
 $('#hint').hidden=!!pref.hinted;pref.hinted=true;
 $('#toast').hidden=true;drawStory()
}
function leave(){
 if(history.state?.reading)history.back();
 else{history.replaceState(null,'',location.pathname+location.search);titlePage()}
}
window.addEventListener('popstate',()=>{if(history.state?.reading)launch(pref.done?0:pref.pos,false);else titlePage()});
function isMarked(){return pref.marks.some(m=>locate(m)===index)}
function mark(){
 const v=isMarked(),el=$('#favorite');el.innerHTML=icon('save');el.classList.toggle('on',v);el.setAttribute('aria-pressed',v);el.setAttribute('aria-label',v?'Снять закладку':'Отметить страницу')
}
function bookmark(){
 const has=isMarked();if(has)pref.marks=pref.marks.filter(m=>locate(m)!==index);else pref.marks.push(address(index));
 save();mark();toast(has?'Закладка снята':'Закладка в оглавлении')
}
function ambiance(){
 for(const el of [$('#sound'),$('#coverMusic')]){
 el.innerHTML=icon(pref.sound?'sound':'mute');el.classList.toggle('live',pref.sound);
 el.setAttribute('aria-pressed',pref.sound);el.setAttribute('aria-label',pref.sound?'Выключить музыку':'Включить музыку')}
 if(!story||ending||!pref.sound||document.hidden){score.stop();return}
 try{score.play(13,score.cue(pages[index].p),pref.volume)}catch{score.stop();pref.sound=false;ambiance();toast('Не удалось включить звук')}
}
function sound(){
 pref.sound=!pref.sound;if(pref.sound&&!pref.volume)pref.volume=.55;save();ambiance();
 if(!sheet.open)toast(pref.sound?(story?'Играет «За рифом»':'Музыка включена'):'Музыка выключена')
}
function typeSize(){
 if(!story||ending)return;
 let scale=[.85,1,1.18][pref.size],size=Math.min(28,Math.max(19,Math.min(frame.clientHeight*.0295,frame.clientWidth*.060)))*scale;
 const allowed=Math.max(101,Math.min(frame.clientHeight*.41,frame.clientHeight-205));
 line.classList.remove('oversize');line.style.maxHeight=allowed+'px';
 do{line.style.setProperty('--textSize',size+'px');if(line.scrollHeight<=line.clientHeight+1)break;size-=.5}while(size>=[15,16.5,19][pref.size]);
 line.classList.toggle('oversize',line.scrollHeight>line.clientHeight+1);line.scrollTop=0
}
function paint(){
 const {q}=pages[index],n=Math.floor(q/9);
 if(artKey===q)return;
 artKey=q;
 const id=++ticket,url=file(n),img=new Image();
 $('#retry').hidden=true;
 $('#painting').innerHTML=`<span class="scene window"><span class="panel" style="background-image:url('${url}');background-position:${q%3*50}% ${Math.floor(q%9/3)*50}%"></span></span>`;
 img.onload=()=>{if(ticket!==id)return;
  if(n<30&&q%9>=5){let next=new Image();next.src=file(n+1)}
  if(n>0&&q%9<=1){let prev=new Image();prev.src=file(n-1)}
 };
 img.onerror=()=>{if(ticket===id)$('#retry').hidden=false};img.src=url
}
function drawStory(switching=false){
 const {ch,q,t}=pages[index];
 paint();pref.pos=index;if(!switching)pref.anchor=address(index);save();
 line.lang=pref.lang?'en':'ru';
 $('#bookName').textContent=pref.lang?'The Shadow over Innsmouth':'Тень над Иннсмутом';
 line.classList.remove('sweep');line.textContent=t;typeSize();void line.offsetWidth;line.classList.add('sweep');
 $('#chapter').innerHTML=`<span>Глава ${roman[ch]}</span> · ${episodes[ch].title} ${icon('down')}`;
 $('#count').textContent=(index+1)+' / '+count;
 $('#prev').disabled=index===0;$('#next').setAttribute('aria-label',index===count-1?'Закончить чтение':'Далее');
 document.title=episodes[ch].title+' · Тень над Иннсмутом';mark();ambiance();clock()
}
function clock(){
 clearTimeout(autoTimer);
 let duration=Math.round((2100+line.textContent.split(/\s+/).length*(pref.lang?326:372))/[.74,1,1.32][pref.speed]);
 let el=$('#timeline'),ch=part(),length=(start[ch+1]??count)-start[ch],progress=(index-start[ch])/length;
 el.innerHTML=episodes.map((x,i)=>`<span class="${i<ch?'read':i===ch?'now':''}"></span>`).join('');
 el.style.setProperty('--delay',duration+'ms');el.style.setProperty('--fraction',(progress+(automatic?0:1/length))*100+'%');el.style.setProperty('--step',(100/length)+'%');el.classList.toggle('playing',automatic);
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
 pref.done=true;pref.pos=0;pref.anchor=address(0);save();frame.classList.add('done');finish.hidden=false;
 finish.innerHTML=`<div><small>Конец</small><h2>Тень над Иннсмутом</h2><p>Говард Филлипс Лавкрафт</p>${link}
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
 const marked=[...new Set(pref.marks.map(locate))].sort((a,b)=>a-b).map(n=>`<button class="tocEntry pinned" data-at="${n}">${icon('save')}<span>${pages[n].t.slice(0,44).trim()}…</span><small>${n+1}</small></button>`).join('');
 const body=episodes.map((ep,i)=>`<button class="tocEntry ${i===at?'here':''}" data-at="${start[i]}"><b>${roman[i]}</b><span>${ep.title}</span><small>${start[i]+1}</small></button>`).join('');
 modal('Оглавление',body+`<div class="seek"><div class="row"><span><input id="page" type="number" aria-label="Номер фрагмента" inputmode="numeric" min="1" max="${count}" value="${pref.pos+1}"> из ${count}</span><button id="jump">Перейти →</button></div><input id="slider" aria-label="Позиция в повести" type="range" min="1" max="${count}" value="${pref.pos+1}"><div id="fold"></div></div>`+(marked?'<small>Закладки</small>'+marked:''));
 const page=$('#page'),slider=$('#slider');
 const sync=()=>{$('#fold').textContent='Глава '+roman[pages[+slider.value-1].ch]+' · Кадр '+(pages[+slider.value-1].q+1)+' из '+scenesByFrame.length};
 slider.oninput=()=>{page.value=slider.value;sync()};
 page.oninput=()=>{slider.value=Math.min(count,Math.max(1,Math.trunc(+page.value)||1));sync()};
 page.onblur=()=>page.value=slider.value;
 bind('jump',()=>launch(+slider.value-1));
 page.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#jump').click()}};
 sync();
 $$('[data-at]').forEach(el=>el.onclick=()=>launch(+el.dataset.at))
}
bind('count',scenes);
for(const key of ['chapter','list','bookName','contents'])bind(key,scenes);
function settings(){
 const segment=(key,label,values)=>`<div class="setting"><b>${label}</b><div class="segment">${values.map((v,i)=>`<button data-key="${key}" data-n="${i}" class="${pref[key]===i?'selected':''}" aria-pressed="${pref[key]===i}">${v}</button>`).join('')}</div></div>`;
 modal('Настройки',segment('lang','Текст',['Перевод','English'])+segment('size','Размер текста',['Мелкий','Средний','Крупный'])+segment('speed','Автолистание',['Медленно','Обычно','Быстро'])+
 `<div class="setting"><div class="row"><div><b>Музыка</b><small>${story?'«'+story.track+'»':'Свой мотив для каждой книги'}</small></div>
 <button role="switch" aria-label="Музыка" class="switch" id="toggleSound"></button></div>
 <input aria-label="Громкость" type="range" min="0" max="100" step="1" id="vol"></div>
 <button class="how" id="guide">${icon('info')}Об издании и управлении</button>`);
 $$('[data-key]').forEach(el=>el.onclick=()=>{
   let key=el.dataset.key;if(key==='lang'){language(+el.dataset.n);sheet.close();return}pref[key]=+el.dataset.n;save();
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
 modal('Об издании',`<p class="sheetNote">Тень над Иннсмутом<br>Говард Филлипс Лавкрафт</p>
 <p>Все пять глав повести The Shadow over Innsmouth. Русский перевод и иллюстрации созданы с помощью ИИ для «Литеры». Названия глав добавлены для навигации.</p>
 <p>Кнопка EN на обложке и переключатель в меню Aa меняют язык. При этом сохраняются тот же абзац и кадр. Разбивка на экраны в двух языках отличается.</p>
 ${link}
 <div class="setting"><b>Как читать</b>
 <p>Коснись справа или смахни вверх. Касание слева возвращает назад. Значок глаза откроет рисунок без текста, а ▶ запустит автолистание.</p>
 <p>Позиция запоминается на этом устройстве. Коснись номера экрана, чтобы перейти к любой части повести или найти свои закладки.</p>
 <small>279 иллюстраций. Музыкальная тема «За рифом» меняется по ходу действия. Громкость можно настроить в меню Aa.</small></div>
 <small id="offline">Для первой загрузки нужен интернет.</small>`);
 checkCache()
}
async function checkCache(){
 try{const reg=await navigator.serviceWorker.ready;
 const cache=await caches.open('litera-app-'+reg.scope+'-03');
 const list=await cache.keys(),el=$('#offline');
 if(el&&list.filter(k=>k.url.includes('/innsmouth/p')&&k.url.endsWith('.jpg')).length===32)el.textContent='Книга и музыка загружены для чтения без интернета.'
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
