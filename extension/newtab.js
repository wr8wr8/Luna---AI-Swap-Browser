const $=s=>document.querySelector(s)
$('#who').textContent=config.name
function tick(){
 const now=new Date()
 $('#clock').textContent=now.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})
 $('#today').textContent=now.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})
}
tick();setInterval(tick,10000)
const select=$('select')
for(const n of Object.keys(providers))select.add(new Option(n,n))
select.value=config.engine||'DuckDuckGo'
$('#web').onsubmit=e=>{e.preventDefault();const text=$('input').value.trim();if(text)location.assign(searchLink(select.value,text))}
const link=(icon,label,href)=>{
 const b=document.createElement('button')
 b.innerHTML='<i data-lucide="'+icon+'"></i>'+label
 b.onclick=()=>chrome.tabs.create({url:href})
 return b
}
for(const [ico,name,url] of [['message-circle','ChatGPT','https://chatgpt.com/'],['chart-no-axes-column','Codex','https://chatgpt.com/codex/settings/usage'],['star','Закладки','chrome://bookmarks/'],['history','История','chrome://history/']])$('#links').append(link(ico,name,url))
const panel=$('#prefs')
panel.className='compact'
panel.innerHTML='<h2>Настройки профиля<button title="Закрыть"><i data-lucide="x"></i></button></h2><p>Разделы Chromium для текущего профиля</p><div class="tools"></div>'
panel.querySelector('button').onclick=()=>panel.close()
for(const [ico,name,url] of [['search','Поиск в адресной строке','settings/search'],['palette','Оформление','settings/appearance'],['key-round','Пароли','password-manager/passwords'],['shield','Конфиденциальность','settings/privacy'],['gauge','Производительность','settings/performance'],['puzzle','Расширения','extensions/'],['keyboard','Сочетания клавиш','extensions/shortcuts'],['settings-2','Все настройки','settings/']])$('.tools').append(link(ico,name,'chrome://'+url))
$('#settings').onclick=()=>panel.showModal()
lucide.createIcons()
