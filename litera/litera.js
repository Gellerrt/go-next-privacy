'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), by=id=>books.find(b=>b.id===+id);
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
const pref={saved:[],pos:{},done:[],last:0,sound:true,size:1,speed:1,volume:.55};
try{Object.assign(pref,JSON.parse(localStorage.getItem('litera.v1')||'{}'))}catch{}
function save(){try{localStorage.setItem('litera.v1',JSON.stringify(pref))}catch{}}
const lib=$('#library'),reader=$('#reader'),frame=$('.frame'),hero=$('#hero'),grid=$('#grid'),sheet=$('#sheet'),grade=$('#grade'),searchBox=$('.searchbox'),query=$('#query'),finish=$('#final'),touch=$('#touch');
const bind=(id,callback)=>$('#'+id).onclick=callback;
let tab='home',story=null,index=0,automatic=false,autoTimer=0,toastTimer=0,restoreY=0,oldKey='',ending=false,installEvent=null;
const saved=b=>pref.saved.includes(b.id),done=b=>pref.done.includes(b.id),position=b=>pref.pos[b.id]||0;
const art=(b,q=b.cover,cn='')=>`<span aria-hidden="true" class="window ${cn}" style="--tint:${b.tint}"><span class="panel" style="background-image:url('./a${b.id}.jpg');background-position:${q%2?100:0}% ${q>1?100:0}%"></span></span>`;
const saveBtn=b=>`<button data-save="${b.id}" class="save ${saved(b)?'on':''}" aria-pressed="${saved(b)}" aria-label="${saved(b)?'Убрать с полки':'На мою полку'} · ${b.title}">${icon('save')}</button>`;
function toast(str){let el=$('#toast');clearTimeout(toastTimer);el.textContent=str;el.hidden=false;toastTimer=setTimeout(()=>el.hidden=true,1900)}
const normalize=s=>s.trim().toLowerCase().replaceAll('ё','е').replaceAll('-',' ');
function drawHome(){
  const home=tab==='home',term=normalize(query.value),filtered=books.filter(b=>(home||saved(b))&&(!grade.value||b.id===+grade.value)&&normalize(b.title+' '+b.author).includes(term));
  $$('nav button').forEach(btn=>{btn.classList.toggle('here',btn.dataset.tab===tab);btn.setAttribute('aria-pressed',btn.dataset.tab===tab)});
  $('#heading').textContent=term?'Результаты':home?'По школьной программе':'Моя полка';
  let featured={id:12,title:'Три товарища'};
  let novel=$('#novel');
  if(!novel){novel=document.createElement('section');novel.id='novel';hero.after(novel)}
  novel.hidden=!!grade.value||(!home&&!saved(featured))||!normalize('Три товарища Эрих Мария Ремарк').includes(term);
  let state={};try{state=JSON.parse(localStorage.getItem('litera.three.v1')||'{}')}catch{}
  let resumeLabel=state.done?'Перечитать':state.pos?'Продолжить · '+Math.round(100*state.pos/120)+'%':'Читать';
  novel.innerHTML=`<a href="./three/"><img src="./three/p21.jpg" alt=""><span><small>Вне программы</small><strong>Три товарища</strong><span>Эрих Мария Ремарк</span><b>${resumeLabel} →</b></span></a>${saveBtn(featured)}`;
  let shadow={id:13,title:'Тень над Иннсмутом'},inn=$('#innsmouth');
  if(!inn){inn=document.createElement('section');inn.id='innsmouth';hero.after(inn)}
  inn.hidden=!!grade.value||(!home&&!saved(shadow))||!normalize('Тень над Иннсмутом Говард Филлипс Лавкрафт The Shadow over Innsmouth H. P. Lovecraft').includes(term);
  let reading={};try{reading=JSON.parse(localStorage.getItem('litera.innsmouth.v1')||'{}')||{}}catch{}
  const label=reading.done?'Перечитать':reading.pos?'Продолжить · '+Math.floor(100*reading.pos/(reading.total||842))+'%':'Читать';
  inn.innerHTML=`<a href="./innsmouth/"><img src="./innsmouth/p32.jpg" alt=""><span><small>Полный текст · 5 глав</small><strong>Тень над Иннсмутом</strong><span>Говард Филлипс Лавкрафт</span><b>${label} →</b></span></a>${saveBtn(shadow)}`;
  $('.sectionHead').classList.toggle('onlyNovel',(!novel.hidden||!inn.hidden)&&!filtered.length);
  $('#gLabel').textContent=grade.value?grade.value+' класс':'Все классы';
  hero.hidden=!home||!!grade.value||!searchBox.hidden;
  let current=by(pref.last),resume=current&&!done(current)&&position(current)>0,b=resume?current:by(7);
  hero.classList.toggle('other',b.id!==7);hero.style.setProperty('--tint',b.tint);
  hero.innerHTML=(b.id===7?'<div class="mainArt"></div>':art(b,Math.floor(position(b)/3)))+`<div class="heroCopy">
    <div class="kicker">${icon(resume?'book':'sparkle')}${resume?'Продолжить чтение':'Книга дня'}</div>
    <h1>${b.title}</h1><div class="caption"><b>${b.author}</b><span>${b.id} класс</span><span>${icon('clock')}${resume?(position(b)+1)+' / 12':'2 мин'}</span></div>
    <div class="ctas"><button class="primary" data-read="${b.id}">${icon('book')}${resume?'Продолжить':done(b)?'Перечитать':'Читать'}</button>${saveBtn(b)}</div></div>`;
  grid.innerHTML=filtered.map(b=>`<div class="tile"><button class="volume" data-read="${b.id}">${art(b).replace('</span></span>',`</span><span class="grade">${done(b)?'✓ ':''}${b.id} класс</span>${position(b)&&!done(b)?`<span class="bar" style="--percent:${position(b)*100/12}%"></span>`:''}</span>`)}
  <span class="title">${b.title}</span><span class="author">${b.author}</span></button>${saveBtn(b)}</div>`).join('')||
  `<div class="empty"><h3>${!home&&!pref.saved.length?'Здесь будут любимые книги':'Ничего не нашлось'}</h3>
  <p>${!home&&!pref.saved.length?'Нажми на закладку у обложки, чтобы добавить книгу на полку.':'Попробуй другой класс, название или фамилию автора.'}</p>
  <button class="primary" data-all>Все книги</button></div>`;
  if((!novel.hidden||!inn.hidden)&&!filtered.length)grid.innerHTML='';
}
function showTab(next){tab=next;grade.value='';query.value='';searchBox.hidden=true;drawHome();window.scrollTo(0,0)}
function bookmark(b){let was=saved(b);if(was)pref.saved=pref.saved.filter(x=>x!==b.id);else pref.saved.push(b.id);save();toast(was?'Книга убрана с полки':'Книга добавлена на полку');if(story)mark();else drawHome()}
books.forEach(b=>grade.add(new Option(b.id+' класс',b.id)));grade.onchange=drawHome;query.oninput=drawHome;
bind('brand',()=>showTab('home'));bind('lookup',()=>{if(!searchBox.hidden){$('#clear').click();return}searchBox.hidden=false;drawHome();query.focus()});
bind('clear',()=>{query.value='';searchBox.hidden=true;drawHome()});
lib.addEventListener('click',e=>{
  const x=e.target.closest('button');if(!x)return;
  if(x.dataset.tab)showTab(x.dataset.tab);
  else if(x.hasAttribute('data-all'))showTab('home');
  else if(x.dataset.read)launch(by(x.dataset.read));
  else if(x.dataset.save)bookmark([12,13].includes(+x.dataset.save)?{id:+x.dataset.save}:by(x.dataset.save));
});
const theme=c=>$('meta[name=theme-color]').setAttribute('content',c);
function launch(b,start){
  if(!story){restoreY=window.scrollY;lib.hidden=true;reader.hidden=false;document.body.classList.add('reading');theme('#101119')}
  story=b;index=start??(done(b)?0:position(b));if(done(b))pref.done=pref.done.filter(id=>id!==b.id);pref.last=b.id;
  ending=false;automatic=false;frame.classList.remove('clean','done');finish.hidden=true;
  $('#bookName').textContent=b.title;$('#hint').hidden=!!pref.hinted;pref.hinted=true;
  $('#toast').hidden=true;document.title=b.title+' · Литера';oldKey='';drawStory();
  if(location.hash!=='#read/'+b.id){
    let fn=location.hash.startsWith('#read/')?'replaceState':'pushState';
    history[fn]({litera:true},'', '#read/'+b.id)
  }
}
function returnHome(){
  if(!story)return;score.stop();clearTimeout(autoTimer);story=null;automatic=false;ending=false;oldKey='';
  if(sheet.open)sheet.close();reader.hidden=true;lib.hidden=false;document.body.classList.remove('reading');theme('#faf9f6');
  $('#weather').replaceChildren();$('#painting').replaceChildren();document.title='Литера · Книги в сценах';drawHome();window.scrollTo(0,restoreY);
}
function leave(){if(history.state?.litera){history.back()}else{history.replaceState(null,'',location.pathname+location.search);returnHome()}}
function route(){let b=by((location.hash.match(/^#read\/(\d+)$/)||[])[1]);if(b)launch(b);else returnHome()}
window.addEventListener('popstate',route);
function mark(){const el=$('#favorite');el.innerHTML=icon('save');el.classList.toggle('on',saved(story));el.setAttribute('aria-pressed',saved(story));el.setAttribute('aria-label',saved(story)?'Убрать с полки':'Добавить на полку')}
const part=()=>Math.floor(index/3);
function ambiance(){
  let el=$('#sound');el.innerHTML=icon(pref.sound?'sound':'mute');el.classList.toggle('live',pref.sound);
  el.setAttribute('aria-pressed',pref.sound);el.setAttribute('aria-label',pref.sound?'Выключить музыку':'Включить музыку');
  if(!story||!pref.sound||document.hidden||ending){score.stop();return}
  try{score.play(story.id,part(),pref.volume)}catch{pref.sound=false;score.stop();el.innerHTML=icon('mute');toast('Не удалось включить звук')}
}
function sound(){pref.sound=!pref.sound;if(pref.sound&&!pref.volume)pref.volume=.55;save();ambiance();if(story&&!sheet.open)toast(pref.sound?'Играет «'+story.track+'»':'Музыка выключена')}
function weather(){
 const id=story.id,q=part(),mode=(id===5&&q!==1||id===9&&q===2)?'snow':(id===8&&q===2||id===11&&q===0)?'rain':'fire';
 let e=$('#weather');e.className=mode;e.innerHTML=Array.from({length:mode==='fire'?15:43},(_,i)=>`<i style="--x:${Math.random()*112}%;--d:${mode==='rain'?.7+Math.random()*.4:7+Math.random()*11}s;--r:${1+Math.random()*2.5}px;--wait:-${Math.random()*16}s"></i>`).join('')
}
function typeSize(){
  if(!story)return;
  const p=$('#line');p.style.setProperty('--textSize',`clamp(${[1.08,1.28,1.5][pref.size]}rem,${[2.6,2.98,3.5][pref.size]}vh,${[1.55,1.82,2.13][pref.size]}rem)`);
  p.classList.remove('oversize');p.classList.toggle('oversize',p.scrollHeight>p.clientHeight+1);p.scrollTop=0
}
function drawStory(){
  const q=part(),sc=story.scenes[q],key=story.id+'/'+q;
  if(key!==oldKey){
    let el=$('#painting');el.innerHTML=art(story,q,'scene');$('.blur').style.backgroundImage=`url(./a${story.id}.jpg)`;weather();oldKey=key;
  }
  pref.pos[story.id]=index;save();
  const line=$('#line');line.classList.remove('sweep');line.textContent=sc[3+index%3];typeSize();void line.offsetWidth;line.classList.add('sweep');
  $('#chapter').innerHTML=`<span>${q+1} / 4</span> · ${sc[0]}`;
  $('#note').innerHTML=icon('info')+sc[1];$('#count').textContent=(index+1)+' / 12';
  $('#prev').disabled=index===0;$('#next').setAttribute('aria-label',index===11?'Завершить книгу':'Далее');mark();ambiance();clock()
}
function clock(){
  clearTimeout(autoTimer);const dur=Math.round((2000+$('#line').textContent.split(/\s+/).length*335)/[.72,1,1.35][pref.speed]);
  let el=$('#timeline');el.innerHTML=Array.from({length:12},(_,i)=>`<span class="${i<index?'read':i===index?'now':''}"></span>`).join('');
  el.classList.toggle('playing',automatic);el.style.setProperty('--delay',dur+'ms');
  $('#auto').innerHTML=icon(automatic?'pause':'play');$('#auto').setAttribute('aria-label',automatic?'Пауза':'Листать автоматически');$('#auto').setAttribute('aria-pressed',automatic);
  if(automatic&&!sheet.open&&!ending&&!document.hidden)autoTimer=setTimeout(()=>move(1),dur)
}
function move(d){
  if(!story||sheet.open||ending)return;
  if(frame.classList.contains('clean')){clean();return}
  $('#hint').hidden=true;if(index+d>=12){end();return}
  index=Math.max(0,index+d);drawStory()
}
function clean(){automatic=false;clock();let on=frame.classList.toggle('clean');$('#eye').setAttribute('aria-label',on?'Вернуть текст':'Рассмотреть иллюстрацию');$('#hint').hidden=true}
function end(){
  ending=true;automatic=false;clearTimeout(autoTimer);score.stop();
  if(!done(story))pref.done.push(story.id);pref.pos[story.id]=0;pref.last=0;save();
  let next=books.find(b=>b.id>story.id&&!done(b))||books.find(b=>!done(b));
  const questions=['В какой момент Оксана поняла, что ей нужен Вакула, даже если он вернётся без подарка?','Павлуша слышит голос утонувшего мальчика. Почему рассказчик уточняет, как именно погиб сам Павлуша?','Кто из героев сделал больше для того, чтобы сказка Эгля сбылась?','Можно ли назвать Мечтателя счастливым в конце повести?','Почему в начале романа письмо пишет Татьяна, а в конце — Онегин?','Когда для Раскольникова по-настоящему начинается наказание?','Почему Бунин заканчивает рассказ танцем всё той же пары?'];
  frame.classList.add('done');finish.hidden=false;finish.innerHTML=`<div><small>Книга прочитана · ${pref.done.length} из 7</small><h2>${story.title}</h2><p>${questions[story.id-5]}</p>
  <button id="more" class="primary">${next?'Дальше · '+next.title:'В библиотеку'}</button>
  <div class="row"><button id="again">Сначала</button><button id="finishHome">Библиотека</button></div></div>`;
  bind('more',()=>next?launch(next):leave());bind('again',()=>launch(story,0));bind('finishHome',leave)
}
function toggleAuto(){automatic=!automatic;clock();toast(automatic?'Автолистание включено':'Пауза')}
bind('prev',()=>move(-1));bind('next',()=>move(1));bind('exit',leave);bind('eye',clean);bind('favorite',()=>bookmark(story));bind('sound',sound);bind('auto',toggleAuto);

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
 if(!story){if(e.key==='Escape'&&!searchBox.hidden)$('#clear').click();return}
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
bind('note',()=>{
 const sc=story.scenes[part()];modal(sc[1],`<p class="sheetNote">${sc[2]}</p><button class="how" id="resume">К чтению ${icon('book')}</button>`);
 bind('resume',()=>sheet.close())
});
function scenes(){
 modal(story.title,`<small>${story.author} · ${story.genre} · ${story.id} класс<br>Художественный пересказ</small>`+
 story.scenes.map((scene,q)=>`<button class="chapterBtn ${q===part()?'here':''}" data-scene="${q}">${art(story,q)}<span><small>Сцена ${q+1}</small>${scene[0]}</span>${q===part()?icon('sound'):''}</button>`).join(''));
 $$('[data-scene]').forEach(el=>el.onclick=()=>{sheet.close();index=3*Number(el.dataset.scene);drawStory()})
}
for(const key of ['chapter','list','bookName'])bind(key,scenes);
function settings(){
 const segment=(key,label,values)=>`<div class="setting"><b>${label}</b><div class="segment">${values.map((v,i)=>`<button data-key="${key}" data-n="${i}" class="${pref[key]===i?'selected':''}" aria-pressed="${pref[key]===i}">${v}</button>`).join('')}</div></div>`;
 modal('Настройки',segment('size','Размер текста',['Мелкий','Средний','Крупный'])+segment('speed','Автолистание',['Медленно','Обычно','Быстро'])+
 `<div class="setting"><div class="row"><div><b>Музыка</b><small>${story?'«'+story.track+'»':'Свой мотив для каждой книги'}</small></div>
 <button role="switch" aria-label="Музыка" class="switch" id="toggleSound"></button></div>
 <input aria-label="Громкость" type="range" min="0" max="100" step="1" id="vol"></div>
 <button class="how" id="guide">${icon('info')}Как читать и установить</button>`);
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
bind('type',settings);bind('tune',settings);
function about(){
 modal('О Литере',`<div class="setting"><p>Здесь семь пересказов русской классики и «Три товарища» Ремарка. В школьных историях по 4 рисунка, в книге Ремарка их 80.</p>
 <p>Листай вверх или касайся правой части экрана. Коснись слева, чтобы вернуться. Кнопка ▶ внизу включает автолистание.</p>
 <p>Нажми на название, чтобы перейти к другой сцене. Под текстом можно открыть подсказку к сюжету. Значок глаза скроет текст.</p></div>
 <div class="setting"><b>На экран телефона</b>
 <p>На iPhone открой эту страницу в Safari. В меню «Поделиться» выбери «На экран „Домой“», затем «Добавить». На Android открой меню браузера и выбери установку приложения.</p>
 ${installEvent?'<button id="install" class="primary">Установить</button>':''}
 <small id="offline">Для первого запуска нужен интернет.</small></div>
 <div class="setting"><small>Это короткие художественные пересказы для знакомства с произведениями. В оформлении использованы иллюстрации, созданные с помощью ИИ. Музыка звучит прямо в браузере. Закладки и место чтения хранятся на этом устройстве.</small></div>`);
 if(installEvent)bind('install',async()=>{let prompt=installEvent;installEvent=null;sheet.close();await prompt.prompt()});
 if('serviceWorker' in navigator){
   navigator.serviceWorker.ready.then(reg=>{
    let el=$('#offline');if(el&&reg.active&&reg.scope===new URL('./',location.href).href)el.textContent='Книги и музыка доступны на этом устройстве без интернета.'
   }).catch(()=>{})
 }
}
bind('about',about);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});
window.addEventListener('appinstalled',()=>{installEvent=null;toast('Литера установлена')});
document.addEventListener('visibilitychange',()=>{
 if(!story)return;
 if(document.hidden){automatic=false;clock();score.stop()}
 else if(!ending)ambiance()
});
window.addEventListener('pagehide',()=>{clearTimeout(autoTimer);score.stop()});
window.addEventListener('pageshow',e=>{if(e.persisted&&story&&!ending){ambiance();clock()}});
window.addEventListener('resize',typeSize);
drawHome();route();
if('serviceWorker' in navigator&&location.protocol==='https:'){
 navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{})
}

window.addEventListener('pageshow',event=>{if(event.persisted&&!story)drawHome()});
