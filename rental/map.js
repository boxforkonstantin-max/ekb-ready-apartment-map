import {lots} from './lots.js?v=2';
import {projects as P} from './projects.js?v=2';
const $=s=>document.getElementById(s);
const fmt=(x,d=0)=>x.toLocaleString('ru-RU',{maximumFractionDigits:d,minimumFractionDigits:d});
const money=x=>fmt(x)+' ₽';
const type=a=>a.euro?'Евро-2':['Студия','1-комн.','2-комн.'][a.r];
const size=a=>type(a)+' · '+String(a.a).replace('.',',')+' м²';
const link=([name,url])=>`<a href="${url}" target="_blank" rel="noopener">${name} ↗</a>`;
const status={ready:'С отделкой',check:'Уточнить отделку',prefinish:'Под чистовую',book:'В брони',archive:'Архив · наличие неизвестно',over:'Выше бюджета'};
const statusText=a=>a.sold?'Продано · архив':status[a.status];
const defaults={months:11,tax:4,expenses:18000,diff:0};
let model={...defaults}, custom={}, visible=[],groups={},map;
const calc=(a,override=custom[a.id])=>{
 const price=override?.price??a.price??a.old;
 const rent=Math.max(0,(override?.rent??a.rent)+model.diff);
 const cost=override?.cost??a.cost;
 const net=rent*model.months*(1-model.tax/100)-model.expenses;
 return {price,cost,rent,net,amount:price?net*1e6/(price+cost):null};
};
const proj=$('place'),list=$('list'),detail=$('detail'),cfg=$('config');
for(const [id,p] of Object.entries(P))proj.add(new Option(p.name,id));
const setURL=()=>history.replaceState(null,'',location.pathname+location.search+(proj.value?'#'+proj.value:''));
function select(id,all=false){
 if(all){$('filters').reset();$('scope').value='all'}
 proj.value=id;setURL();render();
 if(innerWidth<=880 && id)$('total').scrollIntoView({block:'center'});
}
function reset(){
 $('filters').reset();$('sort').value='yield';setURL();render(true)
}
function applicable(a){
 const mode=$('scope').value,r=$('rooms').value,max=+$('limit').value;
 return (mode==='all'||a.status===mode) && (!r||(r==='small'?a.r<=1:a.r===+r)) &&
 a.a>=+$('area').value && (!max||a.price&&a.price<=max*1e6);
}
function render(fit=false){
 const sort=$('sort').value;
 const expanded=$('scope').value==='all';
 const atlas=document.querySelector('.atlas');
 if(atlas.classList.contains('expanded')!==expanded){
  atlas.classList.toggle('expanded',expanded);
  if(map){map.invalidateSize();fit=true}
 }
 const filtered=lots.filter(applicable);
 groups={};
 for(const a of filtered)(groups[a.p]??=[]).push(a);
 visible=filtered.filter(a=>!proj.value||a.p===proj.value);
 const val=a=>({yield:-(calc(a).amount??-Infinity),price:calc(a).price??Infinity,rent:-calc(a).rent,area:-a.a})[sort];
 visible.sort((a,b)=>Number(b.status==='ready')-Number(a.status==='ready')||val(a)-val(b));
 $('total').textContent=proj.value?P[proj.value].name+' · '+visible.length:visible.length+' '+plural(visible.length)+' · '+Object.keys(groups).length+' ЖК';
 $('city').classList.toggle('active',!proj.value);$('bridge').classList.toggle('active',proj.value==='stones');
 $('stress').classList.toggle('active',model.diff===-3000);
 $('caption').textContent=(proj.value?P[proj.value].address+' · ':'')+
 (model.diff?'Аренда '+(model.diff>0?'+':'')+money(model.diff)+' · ':'')+
 model.months+' мес. · налог '+model.tax+'% · расходы '+money(model.expenses)+'/год · до ипотеки'+
 ($('scope').value!=='ready'?' · Вне рейтинга показан условный доход.':'');
 list.innerHTML=visible.map(row).join('')||'<div class="empty">Для этих фильтров нет квартир.<br><button id="again">Сбросить фильтры</button></div>';
 if($('again'))$('again').onclick=reset;
 list.scrollTop=0;
 if(fit)fitMap();paint();
}
function plural(n){return n%100>=11&&n%100<=14?'квартир':n%10===1?'квартира':n%10>=2&&n%10<=4?'квартиры':'квартир'}
function row(a){
 const v=calc(a);
 return `<button class="row" data-id="${a.id}" data-p="${a.p}">
 <span class="thumb">${a.img?`<img src="${a.img}" alt="План №${a.n}">`:'Нет плана'}</span>
 <span><strong>${P[a.p].name}</strong><small>${size(a)}</small><small>№${a.n}${a.f?' · '+a.f+' эт.':''}</small>
 ${a.status==='ready'?'':'<em>'+statusText(a)+'</em>'}
 <b>${custom[a.id]?money(v.price):a.price?money(a.price):a.old?'Было '+money(a.old):'Цена по запросу'}</b>
 ${!custom[a.id]&&a.price&&['fortis','akadem'].includes(a.p)?'<em>При полной оплате</em>':''}${custom[a.id]?'<em>Свой расчёт</em>':''}</span>
 <span class="income"><small>≈ ${money(v.rent)}/мес.</small><strong>${v.amount===null?'—':money(v.amount)}</strong><small>на млн в год</small>
 ${v.amount===null?'':`<i>${fmt(v.amount/10000,2)}% годовых</i>`}</span></button>`;
}
function fitMap(){
 if(map)map.fitBounds(L.latLngBounds(Object.values(P).map(p=>p.geo)),{paddingTopLeft:[78,66],paddingBottomRight:[78,90],maxZoom:13,animate:false});
}
function paint(){
 if(!map)return;
 const root=$('pins'),w=root.clientWidth,h=root.clientHeight;
 const occupied=[[0,0,62,105],[w-65,0,65,65],[0,h-57,245,57]],lines=[];
 const overlaps=(x,y,b,c)=>occupied.some(([u,v,l,m])=>x<u+l+5&&x+b+5>u&&y<v+m+5&&y+c+5>v);
 root.replaceChildren();
 const ids=Object.keys(groups).sort((a,b)=>Number(b===proj.value)-Number(a===proj.value)||Number(b==='stones')-Number(a==='stones')||groups[b].length-groups[a].length);
 for(const id of ids){
  const p=P[id],point=map.latLngToContainerPoint(p.geo),x=point.x,y=point.y;
  if(x<0||x>w||y<0||y>h)continue;
  const ready=groups[id].filter(a=>a.status==='ready');
  const high=Math.max(...ready.map(a=>calc(a).amount));
  const btn=document.createElement('button');
  btn.className='pin'+(id===proj.value?' selected':'')+(ready.length?'':' check');
  btn.dataset.p=id;btn.innerHTML=p.name+'<span>'+(ready.length?fmt(high/1000,1)+' тыс.':'Справочно')+'</span>';
  btn.title=p.name+' · '+groups[id].length+' '+plural(groups[id].length);
  btn.onclick=()=>select(proj.value===id?'':id);
  root.append(btn);
  const b=btn.offsetWidth,c=btn.offsetHeight;
  let pos;
  let best=Infinity;const step=w<600?4:8;
  for(let j=4;j<h-c-16;j+=step){
   for(let i=4;i<w-b-3;i+=step){
    const dist=(i+b/2-x)**2+(j+c/2-y)**2;
    if(dist<best&&!overlaps(i,j,b,c)){pos=[i,j];best=dist}
   }
  }
  const [l,t]=pos||[x-b/2,y-c/2];
  btn.style.left=l+'px';btn.style.top=t+'px';occupied.push([l,t,b,c]);
  lines.push(`<line x1="${x}" y1="${y}" x2="${l+b/2}" y2="${t+c/2}" stroke="#183e43" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="4" fill="#006456" stroke="white" stroke-width="1.6"/>`);
 }
 root.insertAdjacentHTML('afterbegin',`<svg width="100%" height="100%" aria-hidden="true">${lines.join('')}</svg>`);
}
function show(a){
 const p=P[a.p],v=calc(a),past=a.old?'Ранее'+(a.date?' ('+a.date+')':'')+' — '+money(a.old)+(a.price===a.old?' · без изменений':''):'Ранее цену не фиксировали';
 const promo=a.price&&['fortis','akadem'].includes(a.p);
 const source=a.sold?'Архивная карточка у застройщика':a.status==='archive'?'Страница проекта':'Квартира у застройщика';
 detail.innerHTML=`<button class="close" aria-label="Закрыть">×</button>
 <small>${p.developer} · ${p.address}</small>
 <h2 id="heading">${p.name} · №${a.n}</h2>
 <p class="subtle">${[size(a),a.house,a.f?a.f+' этаж':'','Отделка — '+a.finish.toLowerCase()].filter(Boolean).join(' · ')}</p>
 ${a.id==='stones-248'?'<p class="warning area-note"><b>Сверьте площадь.</b> У «Гринвича» указано 46,09 м². На плане — 44,1 м² без лоджии и 46,6 м² с лоджией.</p>':''}
 ${a.status!=='ready'?`<p class="warning">${statusText(a)}. Вне рейтинга. ${a.sold?'По данным «Гринвича» на 15.12.2026. Для сравнения оставлена прежняя цена.':a.price?'Возможный ремонт в расчёт не включён.':'Текущая цена неизвестна. '+(a.old?'В расчёте использована прежняя цена.':'Введите цену для расчёта.')}</p>`:''}
 <div class="offer">
  <div class="asking"><strong>${a.price?money(a.price):a.sold?'Продано':'Цена неизвестна'}</strong>
   ${a.price?'<small>'+money(a.price/a.a)+'/м²'+(promo?' · полная оплата':'')+'</small>':''}</div>
  <div class="returns" id="returns"></div>
  <a class="source" href="${a.url}" target="_blank" rel="noopener">${source} ↗</a>
 </div>
 <div class="sheet">
 ${a.img?`<a class="plan" href="${a.img}" target="_blank" rel="noopener"><img src="${a.img}" alt="Планировка ${p.name} №${a.n}">Открыть в полном размере ↗</a>`:'<div class="plan">У прежней карточки нет доступной планировки.</div>'}
 <div class="estimate"><h3>Расчёт аренды</h3>
 <p class="subtle">${past}</p>
 ${a.base&&a.price?'<p class="subtle">'+(promo?'Цена при полной оплате. ':'')+'Цена без скидки — '+money(a.base)+'</p>':''}
 ${a.cash?'<p class="subtle">При полной оплате — '+money(a.cash)+'</p>':''}
 <form class="choice" id="choice">
 <label>Покупка, ₽<input name="price" type="number" min="1" value="${v.price||''}" required></label>
 <label>Аренда в месяц, ₽<input name="rent" type="number" min="0" value="${v.rent}" required></label>
 <label>Мебель и техника, ₽<input name="cost" type="number" min="0" value="${v.cost}" required></label>
 </form><div class="output" id="output" aria-live="polite"></div>
 <button class="textbtn" id="orig">Сбросить расчёт</button><button class="textbtn" id="params">Общие условия</button></div></div>
 <div class="links data">${p.site!==a.url?link(['Дом и проект',p.site]):''}${link(['На Яндекс Картах','https://yandex.ru/maps/?pt='+p.geo[1]+','+p.geo[0]+'&z=16'])}</div>
 <p>${p.note}</p>
 <h3>Как оценили аренду</h3><p>${p.market}</p>
 <div class="links">${p.links.map(link).join('')}</div>
 <p class="subtle">Цены объявлений могут измениться. Продажа и аренда не гарантированы. ${a.price?'Цена по ипотеке требует отдельного подтверждения.':''}</p>`;
 const form=$('choice');
 function values(){return {price:+form.elements.price.value,cost:+form.elements.cost.value,rent:+form.elements.rent.value-model.diff}}
 function update(){
  if(!form.checkValidity()){
   const field=form.querySelector('input:invalid');
   const prompt={price:'Укажите цену покупки от 1 ₽.',rent:'Укажите аренду за месяц от 0 ₽.',cost:'Укажите расходы на мебель и технику от 0 ₽.'};
   $('returns').textContent='Расчёт не завершён';
   $('output').textContent=field.validity.stepMismatch?'Введите сумму в целых рублях.':prompt[field.name];
   return;
  }
  const c=calc(a,values());
  const income=money(c.amount),rate=fmt(c.amount/10000,2)+'%';
  const assumptions=[];
  if(a.status!=='ready') assumptions.push('Условный расчёт');
  if(c.price!==a.price) assumptions.push('Покупка за '+money(c.price));
  if(c.rent!==a.rent) assumptions.push('Аренда '+money(c.rent)+'/мес.');
  if(c.cost!==a.cost) assumptions.push('Мебель и техника '+money(c.cost));
  $('returns').innerHTML=`<span><b>${income}</b>За год на 1 млн</span><span><b>${rate}</b>Годовых</span>${assumptions.length?'<small>'+assumptions.join(' · ')+'</small>':''}`;
  $('output').innerHTML=`<div>Вложено <b>${money(c.price+c.cost)}</b></div><div>Доход за ${model.months} мес. после расходов <b>${money(c.net)}</b></div><div>Годовая доходность <b>${rate}</b></div><div>За год на 1 млн <b>${income}</b></div>`;
 }
 form.oninput=()=>{update();if(form.checkValidity()){custom[a.id]=values()}};
 form.onsubmit=e=>e.preventDefault();
 $('orig').onclick=()=>{delete custom[a.id];show(a)};
 $('params').onclick=()=>{detail.close();settings()};
 update();detail.querySelector('.close').onclick=()=>detail.close();
 if(!detail.open)detail.showModal();detail.scrollTop=0;
}
detail.onclose=()=>{const y=list.scrollTop;const id=document.activeElement?.dataset.id;render();list.scrollTop=y;if(id)list.querySelector('[data-id="'+id+'"]')?.focus({preventScroll:true})};
function settings(){
 for(const [key,value] of Object.entries(model))$('model').elements[key].value=value;
 if(!cfg.open)cfg.showModal();
}
$('settings').onclick=settings;
$('model').onsubmit=e=>{
 e.preventDefault();model=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,+v]));cfg.close();render()
};
$('defaults').onclick=()=>{model={...defaults};custom={};cfg.close();render()};
cfg.querySelector('.close').onclick=()=>cfg.close();
for(const d of [detail,cfg])d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)d.close()}};
$('filters').onchange=e=>{if(e.target===proj && proj.value && !lots.some(a=>a.p===proj.value&&applicable(a)))select(proj.value,true);else{setURL();render(true)}};
$('sort').onchange=()=>render();
$('clearFilters').onclick=reset;$('extent').onclick=fitMap;
$('city').onclick=()=>{select('');fitMap()};
$('bridge').onclick=()=>{select('stones',true);fitMap()};
$('stress').onclick=()=>{model.diff=model.diff===-3000?0:-3000;render()};
list.onclick=e=>{const row=e.target.closest('.row');if(row)show(lots.find(a=>a.id===row.dataset.id))};
list.onmouseover=e=>{const id=e.target.closest('.row')?.dataset.p;document.querySelectorAll('.pin').forEach(b=>b.classList.toggle('hover',b.dataset.p===id))};
list.onmouseleave=()=>document.querySelectorAll('.pin').forEach(b=>b.classList.remove('hover'));
if(window.L){
 map=L.map('map',{zoomSnap:0.1,zoomDelta:1,zoomAnimation:false,scrollWheelZoom:false}).setView([56.82,60.6],11);
 fitMap();
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
 tiles.on('tileerror',({tile})=>{
  if(tile.dataset.retry)return;
  tile.dataset.retry='1';
  const src=tile.src;
  setTimeout(()=>{if(tile.isConnected){tile.onload=()=>tile.classList.add('leaflet-tile-loaded');tile.src=src}},900+Math.random()*1300);
 });
 map.on('moveend zoomend resize',paint);
 map.on('movestart',()=>{$('pins').replaceChildren()});
 window.addEventListener('resize',()=>{map.invalidateSize();fitMap()});
}else $('map').textContent='Не удалось загрузить карту. Выберите ЖК в списке.';
function route(){
 const id=location.hash.slice(1);
 if(Object.hasOwn(P,id))select(id,true);
 else if(lots.some(a=>a.id===id)){
  const a=lots.find(a=>a.id===id);proj.value=a.p;$('scope').value='all';render();show(a)
 }else render();
 fitMap();
}
window.addEventListener('hashchange',route);route();
