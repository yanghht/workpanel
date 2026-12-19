'use strict';
(()=>{
const esc=escapeHTML, root=document.documentElement;
const icons=[
'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v5l3 2',
'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 14h1m5 0h1m-7 3h1',
'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
'M3 20v-2a6 5 0 0 1 12 0v2M5 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0M17 4q6 4 0 7m0 3q5 1 4 6',
'M4 4h16v16H4zM8 12l3 3 5-6','M4 20V9m8 11V4m8 16v-7',
'M4 5h3m4 0h9M4 12h3m4 0h9M4 19h3m4 0h9',
'M5 2h14v20H5zM8 7h8m-8 5h1m3 0h1m3 0h.1M8 17h1m3 0h1m3 0h.1',
'M4 4h16v11l-5 5H4zM15 20v-5h5M8 9h8','M4 12h1m6 0h1m6 0h1'];
const svg=i=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(i===9?3:1.75)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[i]+'"/></svg>';
const btn=(action,text)=>'<button type="button" data-v2="'+action+'">'+text+'</button>';
const shortDate=d=>d.slice(8)+'.'+d.slice(5,7);
const slotsOn=date=>{
 const day=(new Date(date+'T12:00Z').getUTCDay()+6)%7,week=weekOf(date);
 return data.schedule.filter(s=>s.week===week&&s.day===day).sort((a,b)=>a.pair-b.pair);
};
renderToday=function(){
 const date=state.date,c=moscowClock(),slots=slotsOn(date),live=date===c.date;
 const bounds=s=>TIMES[s.pair-1].split('–').map(pairMinutes);
 const focus=live&&slots.find(s=>bounds(s)[1]>c.minutes);
 const now=focus&&bounds(focus)[0]<=c.minutes;
 const month=date.slice(0,7),hours=Object.keys(data.hours?.days||{}).filter(d=>d.startsWith(month)&&d<=c.date).reduce((n,d)=>n+hoursDayCount(d)*2,0);
 const missing=slots.flatMap(s=>slotGroups(s).filter(g=>scheduledJournalStatus(s,g,date)!=='filled').map(g=>[s,g]));
 const topics=slots.flatMap(s=>slotGroups(s).map(g=>[g,ktpCompleted(g,s.subject).find(r=>r.date<=date)])).filter(([g,r],i,a)=>r&&a.findIndex(x=>x[0]===g)===i);
 const duration=m=>m<60?m+' мин':Math.floor(m/60)+' ч '+(m%60?m%60+' мин':'');
 const title=focus?(now?'Сейчас · до конца '+duration(bounds(focus)[1]-c.minutes):'Через '+duration(bounds(focus)[0]-c.minutes)):'Неделя '+weekOf(date);
 const detail=focus?'<h2>'+esc(SUBJECTS[focus.subject])+'</h2><p>'+focus.pair+' пара · '+TIMES[focus.pair-1]+' · '+esc(slotGroupNames(focus))+(focus.room?' · ауд. '+esc(focus.room):'')+'</p>'+slotGroupLinks(focus):
 '<h2>'+(!slots.length?'День без пар':live?'Пары на сегодня закончились':'Расписание на '+shortDate(date))+'</h2>'+btn('today',live?'Открыть журнал':'Вернуться к сегодня');
 return '<div class="v-date"><h2>'+new Date(date+'T12:00Z').toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})+' · '+weekOf(date)+' неделя</h2><input aria-label="Дата" type="date" data-filter="date" value="'+date+'"></div>'+
 '<div class="v-dash"><article class="v-hero"><strong>'+title+'</strong>'+detail+'</article><button data-tab="Калькулятор часов" class="v-metric">Отработано за месяц<b>'+hours+' ч</b>'+HOURS_MONTHS[Number(month.slice(5))-1]+' · по калькулятору</button></div>'+
 '<div class="today-layout"><section class="lesson-list"><h2>Пары за день · '+slots.length+'</h2>'+slots.map(s=>renderTodayPair(s,date,c,now?null:focus)).join('')+'</section><div class="v-side"><section class="panel"><h3>Осталось отметить · '+missing.length+'</h3>'+missing.map(([s,g])=>'<button data-open="'+esc(s.id)+'" data-open-group="'+esc(g)+'">'+s.pair+' пара · '+esc(groupName(g))+' →</button>').join('')+(!missing.length?'<p>Нет незаполненных списков</p>':'')+'</section><section class="panel"><h3>Последние темы КТП</h3>'+topics.map(([g,r])=>'<p><b>'+esc(groupName(g))+' · '+shortDate(r.date)+'</b><br>'+esc(r.topic)+'</p>').join('')+btn('plan','Открыть КТП →')+'</section></div></div>';
};
document.body.insertAdjacentHTML('beforeend','<dialog class="modal v-dialog" id="v-dialog"></dialog>');
const dialog=$('#v-dialog');
function show(title,html){
 dialog.innerHTML='<div class="v-date"><h2>'+esc(title)+'</h2>'+btn('close','Закрыть')+'</div>'+html;
 if(!dialog.open)dialog.showModal();
}
function studentCard(id){
 const s=activeStudents().find(x=>x.id===id);if(!s)return;
 const cols=journalColumns(),t=journalStudentTotals(s,cols);
 show(s.name,'<p>Средний балл <b>'+t.average+'</b> · Пропуски <b>'+(t.absent+t.excused)+'</b> за выбранный период</p>'+cols.reverse().map(([,l])=>{
 const m=l.marks[id]||{};
 return '<article><b>'+shortDate(l.date)+' · '+l.pair+' пара · '+journalLessonType(l)+'</b><p>'+esc(l.topic||'Без темы')+'</p>'+esc(m.attendance||'Нет отметки')+' · '+esc(m.grade||'Без оценки')+(m.note?'<p>'+esc(m.note)+'</p>':'')+'</article>';
 }).join(''));
}
function debts(){
 const cols=journalColumns().filter(([,l])=>journalLessonType(l)==='Практика'&&l.date<=today());
 const list=journalSortedStudents(cols).map(s=>{
 const dates=cols.filter(([,l])=>!l.marks[s.id]?.grade).map(([,l])=>shortDate(l.date)+' ('+l.pair+')');
 return dates.length?'<article><button data-card="'+esc(s.id)+'">'+esc(s.name)+'</button><p>'+dates.join(' · ')+'</p></article>':'';
 }).join('');
 show('Практики без оценки','<p>За выбранный период по сегодня. В скобках номер пары. Отсутствие оценки само по себе не означает долг.</p>'+(list||'Пропущенных оценок нет'));
}
function fillHours(){
 const month=(hoursMonth+8)%12,y=state.hoursYear+Number(month<8),rows=[];
 for(let i=1;i<=new Date(Date.UTC(y,month+1,0)).getUTCDate();i++){
 const date=hoursDate(y,month,i);
 if(data.hours?.days?.[date])continue;
 const pairs=[...new Set(slotsOn(date).map(s=>s.pair))];
 if(pairs.length)rows.push([date,pairs]);
 }
 if(!rows.length)return show('Часы','Нет свободных дней с парами по расписанию.');
 show('Расписание · '+HOURS_MONTHS[month]+' '+y,'<p>Дни с записями пропущены. Сними галочки с отменённых занятий и выходных. Будущие пары попадут в план.</p><form id="v-hours">'+rows.map(([d,p])=>'<label><input type="checkbox" checked value="'+d+'">'+shortDate(d)+' · пары '+p.join(', ')+' · '+(2*p.length)+' ч</label>').join('')+'<button class="primary">Добавить выбранные дни</button></form>');
 $('#v-hours').onsubmit=e=>{e.preventDefault();const checked=[...e.target.querySelectorAll(':checked')].map(x=>x.value);rows.forEach(([d,p])=>{if(checked.includes(d))applyHoursDay(d,p)});dialog.close();render()};
}
function addTopics(){
 const done=ktpCompleted(state.ktpGroup,state.ktpSubject);
 const rows=ktpJournalTopics(state.ktpGroup,state.ktpSubject).filter(([k,l])=>!ktpRecords().some(r=>r.sourceLesson===k)&&!done.some(r=>r.date===l.date&&r.topic.trim()===l.topic.trim()&&r.type===journalLessonType(l)));
 if(!rows.length)return show('КТП','Нет новых тем за прошедшие занятия.');
 show('Добавить темы из журнала','<form id="v-topics">'+rows.map(([k,l])=>'<label><input type="checkbox" checked value="'+esc(k)+'">'+shortDate(l.date)+' · '+journalLessonType(l)+' · '+esc(l.topic)+'</label>').join('')+'<button class="primary">Добавить выбранные темы</button></form>');
 $('#v-topics').onsubmit=e=>{e.preventDefault();e.target.querySelectorAll(':checked').forEach(x=>importKtpTopic(x.value));dialog.close();render()};
}
let query='',context='',wide=false,filtersOpen=false;
function filter(){
 const q=query.toLowerCase().replace(/ё/g,'е').trim();
 let n=0;
 document.querySelectorAll('.journal-grid tbody tr').forEach(tr=>{
 tr.hidden=!tr.querySelector('.v-name')?.textContent.toLowerCase().replace(/ё/g,'е').includes(q);
 if(!tr.hidden)n++;
 });
 if($('#v-count'))$('#v-count').textContent=q?'Найдено '+n:'';
}
function prefs(c){
 if(c)root.classList.toggle(c);
 for(const name of ['night','mini'])try{
 if(c)localStorage.setItem('v2-'+name,root.classList.contains(name)?'1':'0');
 else root.classList.toggle(name,localStorage.getItem('v2-'+name)==='1');
 }catch{}
 $('#v-theme').textContent=root.classList.contains('night')?'Светлая тема':'Тёмная тема';
}
$('.app-settings-panel').insertAdjacentHTML('beforeend','<button id="v-theme" data-v2="night"></button>');
prefs();
function badge(){
 let pending=dirty;
 try{pending ||= globalThis.JournalCloud?.pending()}catch{}
 const gear=$('.app-settings-trigger');
 gear.classList.toggle('pending',!!pending);
 gear.title=dirty?'Есть несохранённые изменения':pending?'Есть изменения для синхронизации':'Настройки';
}
new MutationObserver(badge).observe($('#cloud-status'),{childList:true});
function journalTime(now){
 const {date,minutes}=moscowClock(now);
 const pad=n=>String(n).padStart(2,'0');
 const clock=pad(Math.floor(minutes/60))+':'+pad(minutes%60)+':'+pad(now.getUTCSeconds());
 const slots=slotsOn(date);
 for(const slot of slots){
  const [start,end]=TIMES[slot.pair-1].split('–').map(pairMinutes);
  if(minutes>=end)continue;
  if(minutes<start)return {clock,label:'Следующая пара в '+TIMES[slot.pair-1].split('–')[0],left:''};
  const seconds=(end-minutes)*60-now.getUTCSeconds();
  return {clock,label:slot.pair+' пара · до конца',left:pad(Math.floor(seconds/60))+':'+pad(seconds%60)};
 }
 return {clock,label:slots.length?'Пары закончились':'Сегодня пар нет',left:''};
}
function tickJournal(){
 const bar=$('#journal-clock');
 if(!bar||document.hidden)return;
 const {clock,label,left}=journalTime(new Date());
 bar.querySelector('time').textContent=clock;
 bar.querySelector('span').textContent=label;
 bar.querySelector('b').textContent=left;
}
setInterval(tickJournal,1000);
document.addEventListener('visibilitychange',tickJournal);
window.addEventListener('focus',tickJournal);
globalThis.enhanceJournal=()=>{
 if(state.tab==='Журнал'){
  $('.heading').insertAdjacentHTML('afterend','<div id="journal-clock" role="timer" aria-label="Московское время и текущая пара">'+svg(0)+'<time></time><small>МСК</small><span></span><b></b></div>');
  tickJournal();
 }
 const table=!!$('.journal-table-tools');
 if(!table)wide=false;
 root.classList.toggle('v-wide',wide);
 root.classList.toggle('v-table',table);
 const key=table?state.group+'|'+state.subject:'';
 if(key!==context){query='';context=key}
 const buttons=[...document.querySelectorAll('aside nav button')];
 buttons.forEach((b,i)=>{b.title=b.dataset.tab;b.setAttribute('aria-label',b.title);b.innerHTML=svg(i)+'<span>'+esc(b.title)+'</span>'});
 $('.brand').innerHTML='<button data-v2="mini" aria-label="Свернуть или раскрыть меню">'+svg(2)+'</button><div>Мой журнал <small>Версия 2.0</small></div>';
 $('.sidebar-bottom small').textContent='Преподаватель';
 const nav=[0,1,2,6].map(i=>buttons[i].outerHTML).join('');
 $('.shell').insertAdjacentHTML('beforeend','<div class="v-nav">'+nav+'<button data-v2="more" class="'+(nav.includes('selected')?'':'selected')+'">'+svg(9)+'Ещё</button></div>');
 if(table){
 const toolbar=$('.journal-view-toolbar');
 toolbar.append($('.journal-table-context'));
 const wrap=$('.journal-grid-scroll');
 if(wrap){
 const roster=$('#journal-roster');
 if(roster)wrap.after(roster);
 const filters=$('.journal-filters');
 filters.insertAdjacentHTML('beforebegin','<details class="v-options"><summary>Фильтры и сортировка · '+esc(filters.querySelector('[data-journal-filter="journalPeriod"] option:checked')?.textContent)+'</summary></details>');
 const options=$('.v-options');
 options.open=filtersOpen;
 options.ontoggle=()=>{if(options.isConnected)filtersOpen=options.open};
 options.before(filters.firstElementChild);
 options.previousElementSibling.classList.add('v-group');
 options.append(filters);
 options.append($('.journal-sort-control'));
 wrap.insertAdjacentHTML('beforebegin','<div class="v-tools"><input id="v-search" type="search" aria-label="Поиск по ФИО" placeholder="Поиск по ФИО" value="'+esc(query)+'"><small id="v-count" role="status"></small>'+btn('debts','Без оценки')+btn('wide',wide?'Свернуть':'На весь экран')+'</div>');
 $('#v-search').oninput=e=>{query=e.target.value;filter()};filter();
 $('.journal-legend').append(' · Выделите ячейку с клавиатуры и нажмите 2–5 или Н');
 wrap.after($('.journal-legend'));
 }
 }
 $('.hours-toolbar')?.insertAdjacentHTML('beforeend',btn('fill','Заполнить по расписанию'));
 if(state.ktpGroup) $('.ktp-detail-heading')?.insertAdjacentHTML('afterend',btn('topics','Добавить темы из журнала'));
 badge();
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.card)return studentCard(b.dataset.card);
 if(b.dataset.tab&&dialog.open)dialog.close();
 switch(b.dataset.v2){
 case 'close':dialog.close();break;
 case 'fill':fillHours();break;
 case 'topics':addTopics();break;
 case 'debts':debts();break;
 case 'wide':wide=!wide;render();window.scrollTo(0,0);break;
 case 'mini':case 'night':prefs(b.dataset.v2);break;
 case 'today':if(state.date===today())$('aside [data-tab="Журнал"]').click();else{state.date=today();render()}break;
 case 'plan':$('aside [data-tab="КТП"]').click();break;
 case 'more':show('Разделы',[3,4,5,7,8].map(i=>document.querySelectorAll('aside nav button')[i].outerHTML).join('')+btn('night',$('#v-theme').textContent));break;
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&wide&&!document.querySelector('dialog[open]')){wide=false;render();return}
 const b=e.target.closest('.journal-cell');
 if(!b||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 const td=b.closest('td'),row=td.parentElement;
 if(e.key.startsWith('Arrow')){
 e.preventDefault();
 const rows=[...row.parentElement.rows].filter(x=>!x.hidden);
 const r=rows.indexOf(row)+Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
 const col=td.cellIndex+Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
 rows[r]?.cells[col]?.querySelector('.journal-cell')?.focus();return;
 }
 if(!/^[2345нНyY]$/.test(e.key))return;
 const {journalCell:k,journalStudent:id}=b.dataset,l=journalAllowedLesson(k);
 if(!l)return;
 e.preventDefault();
 const m=l.marks[id]||{attendance:'',grade:'',note:''};
 if(/[2345]/.test(e.key))m.grade=e.key;else m.attendance='Отсутствует';
 l.marks[id]=m;changed();render();
 [...document.querySelectorAll('.journal-cell')].find(x=>x.dataset.journalCell===k&&x.dataset.journalStudent===id)?.focus();
});
render();
})();
