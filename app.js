const $ = s => document.querySelector(s);
const icons = {
 plus:'M12 5v14M5 12h14',menu:'M3 6h18M3 12h18M3 18h18',close:'M6 6l12 12M18 6 6 18',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7-7-7 7 7 7',up:'M5 19 19 5M6 5h13v13',
 save:'M6 3h12q1 0 1 1v17l-7-5-7 5V4q0-1 1-1Z',bolt:'M14 1 3 14h8l-1 9 11-14h-8Z'
};
const icon = k => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
document.querySelectorAll('i').forEach(i=>i.outerHTML=icon(i.dataset.icon));
$('#email').textContent=email;
$('#email').href='mailto:'+email;
$('.demo').hidden=!demo;
const today = new Date(new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Omsk'})+'T00:00:00');
const format=(d,opts={day:'numeric',month:'long'})=>d.toLocaleDateString('ru-RU',opts);
events.forEach(e=>e.date=typeof e.day==='number'?new Date(+today+e.day*86400000):new Date(e.day+'T00:00:00'));
const upcoming=events.filter(e=>e.date>=today).sort((a,b)=>a.date-b.date||a.time.localeCompare(b.time));
const slides=upcoming.slice(0,3);
let current=0, category='Все', selected=null, onlySaved=false, saved=new Set();
try{saved=new Set(JSON.parse(localStorage.getItem('omgtu-saved')))}catch{}
const details=e=>`<div class="meta"><span>${icon('calendar')}${format(e.date)} · ${e.time}</span><span>${icon('pin')}${e.place}</span></div>`;
function showSlide(n){
 if(!slides.length){$('.hero').hidden=true;return}
 $('#slide').style.setProperty('--shift',n<current?'-24px':'24px');
 current=(n+slides.length)%slides.length;
 const e=slides[current];
 $('#slide').innerHTML=`<img alt="" class="poster ${e.id==='rock'?'rock':''}" src="assets/${e.id==='rock'?'hero':e.id}.webp">
 <div class="intro"><span class="badge">${icon('bolt')}Событие недели</span><h2 class="${e.title.length>20?'long':''}">${e.title}</h2>
 ${details(e)}<button class="more" data-detail="${e.id}">Подробнее ${icon('up')}</button></div>`;
 $('.dots').innerHTML=slides.map((_,i)=>`<button aria-label="Слайд ${i+1}" aria-pressed="${current===i}" data-slide="${i}"></button>`).join('');
 $('.arrows').hidden=$('.dots').hidden=slides.length<2;
}
$('#next').onclick=()=>showSlide(current+1);
$('#prev').onclick=()=>showSlide(current-1);
showSlide(0);
$('.filters').innerHTML=['Все',...new Set(upcoming.map(e=>e.category))].map(c=>`<button data-cat="${c}">${c}</button>`).join('')+
 `<button id="saved">${icon('save')}Избранное</button>`;
function render(){
 document.querySelectorAll('[data-cat]').forEach(btn=>btn.setAttribute('aria-pressed',category===btn.dataset.cat));
 $('#saved').setAttribute('aria-pressed',onlySaved);
 $('#calendar span').textContent=selected?format(selected)+' ×':'Календарь';
 $('#calendar').setAttribute('aria-pressed',!!selected);
 const list=upcoming.filter(e=>(category==='Все'||category===e.category)&&(!onlySaved||saved.has(e.id))&&(!selected||+selected===+e.date));
 $('#results').innerHTML=list.length?`<div class="grid">${list.map(e=>`<article>
 <div class="cover"><img src="assets/${e.id}.webp" alt=""><span class="tag">${e.category}</span>
 <button class="save" aria-pressed="${saved.has(e.id)}" data-save="${e.id}" aria-label="В избранное — ${e.title}">${icon('save')}</button></div>
 <div class="when">${format(e.date)} · ${e.time}</div>
 <h3><button data-detail="${e.id}">${e.title}</button></h3><div class="location">${icon('pin')}${e.place}</div></article>`).join('')}</div>`:
 `<div class="empty">${onlySaved?'В этой подборке нет сохранённых событий. Нажми на закладку на обложке, чтобы добавить событие.':'Событий по этому запросу нет.'} <button id="reset">Сбросить фильтры</button></div>`;
}
render();
$('#team .grid').innerHTML=notices.map(([tag,title,text],i)=>`<article><b>${tag}</b><h3>${title}</h3><p>${text}</p><button data-notice="${i}">Откликнуться ${icon('up')}</button></article>`).join('');
function reviewCard(name,role,title,text){
 const card=document.createElement('article');
 for(const [tag,value] of [['b',title],['p','«'+text+'»'],['strong',name],['small',role]]){
  const element=document.createElement(tag);
  element.textContent=value;
  card.append(element);
 }
 return card;
}
const reviewGrid=$('#reviews .grid');
reviews.forEach(entry=>reviewGrid.append(reviewCard(...entry)));
const titles=new Set([...reviews.map(entry=>entry[2]),...events.map(e=>e.title)]);
const reviewForm=$('#reviewTemplate').content.querySelector('form');
titles.forEach(title=>reviewForm.elements.eventTitle.add(new Option(title,title)));
$('#openReview').onclick=()=>{
 openBox('Оставить отзыв','');
 $('#content').append(reviewForm);
 reviewForm.elements.author.focus({preventScroll:true});
};
reviewForm.oninput=event=>event.target.setCustomValidity('');
reviewForm.onsubmit=event=>{
 event.preventDefault();
 const fields=['author','role','eventTitle','review'].map(key=>reviewForm.elements.namedItem(key));
 const empty=fields.find(field=>!field.value.trim());
 if(empty){
  empty.setCustomValidity('Заполни поле текстом.');
  empty.reportValidity();
  return;
 }
 const card=reviewCard(...fields.map(field=>field.value.trim()));
 reviewGrid.prepend(card);
 reviewForm.reset();
 dialog.close();
 card.tabIndex=-1;
 card.focus({preventScroll:true});
 $('#reviews').scrollIntoView({block:'start'});
};
const dialog=$('dialog');
// Комментарии существуют только в памяти открытой страницы.
const comments=new Map();
function addComments(container,key){
 const entries=comments.get(key) || [];
 comments.set(key,entries);
 const panel=document.createElement('div');
 panel.className='comments';
 panel.innerHTML=`<h3>Комментарии</h3>
 <p class="note">Видны только тебе и исчезнут после обновления страницы.</p>
 <form><textarea aria-label="Комментарий" placeholder="Напиши комментарий…" rows="3" maxlength="1000" required></textarea>
 <button class="primary" type="submit" disabled>Добавить комментарий</button></form>
 <div class="messages" aria-live="polite"></div>`;
 container.append(panel);
 const field=panel.querySelector('textarea');
 const submit=panel.querySelector('button');
 const list=panel.querySelector('.messages');
 function display(text){
  const message=document.createElement('p');
  message.textContent=text;
  list.prepend(message);
 }
 entries.forEach(display);
 field.oninput=()=>submit.disabled=!field.value.trim();
 panel.querySelector('form').onsubmit=event=>{
  event.preventDefault();
  const text=field.value.trim();
  if(!text)return;
  entries.push(text);
  display(text);
  field.value='';
  submit.disabled=true;
  list.firstElementChild.scrollIntoView({block:'nearest'});
 };
}
function openBox(title,html){
 $('#content').innerHTML=`<h2 id="modalTitle">${title}</h2>${html}`;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){
 const r=dialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
}};
const warning=demo?'<p class="note">Это пример. Перед отправкой уточни актуальность в профкоме.</p>':'';
function contact(subject,body){
 return `${warning}<a class="primary" href="mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent('Здравствуйте!\n\n'+body)}">Открыть почту ${icon('up')}</a><p class="note">Черновик откроется в почтовом приложении. Можно написать напрямую на ${email}.</p>`;
}
function calendar(month){
 const first=new Date(month.getFullYear(),month.getMonth(),1);
 const days=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
 const shift=n=>+new Date(first.getFullYear(),first.getMonth()+n,1);
 openBox('Календарь событий',`<div class="months"><button aria-label="Предыдущий месяц" data-month="${shift(-1)}">${icon('left')}</button>${format(first,{month:'long',year:'numeric'})}<button aria-label="Следующий месяц" data-month="${shift(1)}">${icon('right')}</button></div>
 <div class="days">${'Пн Вт Ср Чт Пт Сб Вс'.split(' ').map(d=>'<b>'+d+'</b>').join('')}${'<i></i>'.repeat((first.getDay()+6)%7)}
 ${Array.from({length:days},(_,i)=>{
 const d=new Date(+first+i*86400000);
 return `<button data-day="${+d}" ${upcoming.some(e=>+e.date===+d)?'':'disabled'}>${i+1}</button>`
 }).join('')}</div><p class="note">Выбери выделенную дату, чтобы увидеть все события дня. Время омское.</p>`);
}
$('#calendar').onclick=()=>{if(selected){selected=null;render()}else calendar(upcoming[0]?.date||today)};
document.addEventListener('click',ev=>{
 const btn=ev.target.closest('button');
 if(!btn)return;
 const d=btn.dataset;
 if(d.slide)showSlide(+d.slide);
 if(d.detail){
 const e=events.find(e=>e.id===d.detail);
 openBox(e.title,`<img src="assets/${e.id}.webp" alt="">${details(e)}<p>${e.text}</p>`+contact('Участие — '+e.title,'Хочу принять участие в мероприятии «'+e.title+'». Подскажите, как связаться с организаторами?'));
 addComments($('#content'),e.id);
 }
 if('idea' in d)openBox('Предложить событие','<p>Расскажи о своей идее студенческому профкому. Укажи дату, площадку и какая помощь нужна. В письме уже есть шаблон.</p>'+contact('Идея мероприятия в ОмГТУ','Название и идея: \nДата и место: \nДля кого: \nКакая помощь нужна: \nИмя, группа и контакты: '));
 if(d.notice){const [,title,text]=notices[d.notice];openBox(title,'<p>'+text+'</p>'+contact('Отклик — '+title,'Хочу откликнуться на объявление «'+title+'».\nМой опыт: \nИмя, группа и контакты: '))}
 if(d.month)calendar(new Date(+d.month));
 if(d.cat){category=d.cat;render()}
 if(btn.id==='saved'){onlySaved=!onlySaved;render()}
 if(btn.id==='reset'||d.day){category='Все';selected=d.day?new Date(+d.day):null;onlySaved=false;dialog.close();render()}
 if(d.save){
 if(saved.has(d.save))saved.delete(d.save);else saved.add(d.save);
 try{localStorage.setItem('omgtu-saved',JSON.stringify([...saved]))}catch{}
 if(onlySaved)render();
 else btn.setAttribute('aria-pressed',saved.has(d.save));
 }
});
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu')){$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}});
function active(){
 let id='events';
 for(const section of document.querySelectorAll('main section[id]'))if(section.getBoundingClientRect().top<160)id=section.id;
 if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-2)id='contacts';
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+id));
}
addEventListener('scroll',active);active();
