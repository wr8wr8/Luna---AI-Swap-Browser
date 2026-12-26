const token=location.hash.slice(1)
async function api(path,body=null){
 const r=await fetch('/'+path,{method:'POST',headers:{'X-Luna':token},body:body instanceof File?body:JSON.stringify(body)})
 const value=await r.json();if(!r.ok)throw Error(value.error);return value
}
window.luna={
 open:p=>api('open',p),clear:id=>api('clear',id),
 zip:()=>new Promise((resolve,reject)=>{
 const el=document.createElement('input');el.type='file';el.accept='.zip';el.oncancel=()=>resolve(null)
 el.onchange=()=>{const f=el.files[0];if(f.size>33554432)return reject(Error('Максимум 32 МБ'));api('zip',f).then(resolve,reject)};el.click()
 })
}
let writes=Promise.resolve()
function persist(next){
 const copy=structuredClone(next)
 writes=writes.then(()=>api('save',copy)).catch(()=>toast('Не удалось сохранить изменения'))
}
function resetLabel(t,exact=false){
 if(!t)return 'Сброс не указан'
 const delta=Math.ceil((t-Date.now())/60000)
 if(delta<=0)return 'Ждём обновления'
 if(exact)return new Date(t).toLocaleString('ru-RU',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})
 let d=Math.floor(delta/1440),h=Math.floor(delta%1440/60),m=delta%60
 return 'через '+(d?d+' д '+h+' ч':(h?h+' ч ':'')+m+' мин')
}
function bars(q,exact=false){
 return ['short','week'].map((k,i)=>{
 const reset=q?.[k+'Reset'],v=reset&&reset<=Date.now()?null:q?.[k]
 const tone=v==null?'#85849e':v<15?'#ff8b93':v<35?'#ffcd83':i?'#71e6d0':'var(--accent)'
 return '<div class="meter" style="--ink:'+tone+';--pct:'+(v??0)+'%" title="'+resetLabel(reset,true)+'"><div><b>'+(i?'Неделя':'5 часов')+'</b><time>'+(q?resetLabel(reset,exact):'')+'</time><strong>'+(v==null?'—':v+'%')+'</strong></div><div class="track"></div></div>'
 }).join('')
}
function remaining(p){
 const q=p.last
 if(!q||Date.now()-q.time>600000||!Number.isFinite(q.short)||!Number.isFinite(q.week)||[q.shortReset,q.weekReset].some(x=>x&&x<=Date.now()))return -1
 return Math.min(q.short,q.week)
}
function details(p){
 const s=live[p.id]||{},q=p.last
 return '<div class="panel">'+bars(q,true)+'</div><small>'+(q?'Проверено '+new Date(q.time).toLocaleString('ru-RU')+' · местное время':'Нет подтверждённых данных')+'</small><p>'+esc(s.message||'')+'</p>'
}
function quick(){
 modal('Быстрый переход','<input id="jump" autofocus placeholder="Профиль, вкладка или адрес сайта"><div id="results"></div>')
 const input=$('#jump')
 function list(){
 const root=$('#results');root.replaceChildren()
 function item(label,kind,fn){if(!label.toLowerCase().includes(input.value.toLowerCase()))return
 const b=document.createElement('button');b.innerHTML='<span>'+esc(label)+'</span><small>'+esc(kind)+'</small>';b.onclick=fn;root.append(b)}
 for(const p of state.profiles){
 item(p.name,'Профиль',()=>launch(p))
 for(const t of live[p.id]?.tabs||[])item((t.asleep?'☾ ':'')+t.title,p.name,()=>launch(p,'tab',t.id))
 }
 if(input.value.trim()){
 const site=searchLink(state.engine,input.value)
 for(const p of state.profiles)item(input.value.trim()+'  ·  '+(site.includes(encodeURIComponent(input.value.trim()))?state.engine||'DuckDuckGo':'Открыть'),p.name,()=>launch(p,"site",null,site))
 }
 if(!root.children.length)root.textContent='Ничего не найдено'
 }
 input.oninput=list;input.onkeydown=e=>{if(e.key==='Enter')$('#results button')?.click();if(e.key==='ArrowDown')$('#results button')?.focus()}
 $('#results').onkeydown=e=>{if(e.key==='ArrowDown')e.target.nextElementSibling?.focus();if(e.key==='ArrowUp')(e.target.previousElementSibling||input).focus()}
 list();input.focus()
}
function tools(p){
 const s=live[p.id]||{}
 modal(p.name?esc(p.name):'Профиль','<small>'+(s.open?('Открыто вкладок · '+(s.tabs?.length??'—')+'　Спят · '+(s.asleep??'—')):'Профиль закрыт')+'</small><div class="tools"></div><small>При сохранении на устройстве пароли остаются в профиле Chromium. Синхронизация отключена. Любой, кто имеет доступ к этой учётной записи ОС, может открыть профиль.</small>')
 for(const [key,label,ico] of [['passwords','Пароли и автозаполнение','key-round'],['search','Поиск в адресной строке','search'],['settings','Настройки Chromium','settings-2'],['keys','Клавиши расширений','keyboard'],['performance','Производительность','gauge'],['usage','Страница Codex','chart-pie']]){
 let b=document.createElement('button');b.innerHTML=icon(ico)+label;b.onclick=()=>launch(p,key);$('.tools').append(b)
 }icons()
}
