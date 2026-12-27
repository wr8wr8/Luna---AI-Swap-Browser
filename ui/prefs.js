const pref=$('#prefs')
const groups=[
 ['general','sliders-horizontal','Основные'],['search','search','Поиск'],['theme','palette','Внешний вид'],['privacy','shield-check','Приватность'],['speed','gauge','Вкладки и память'],['pass','folder','Локальные данные'],['addons','puzzle','Расширения'],['keys','keyboard','Горячие клавиши'],['updates','cloud-download','Обновления']
]
function openSettings(initialPage='general'){
 let selected=state.profiles[0]?.id
 pref.innerHTML='<div class="shell"><div class="rail"><div class="brand">'+icon('settings')+'Настройки</div><div class="cats">'+groups.map(([id,ico,title])=>'<button data-group="'+id+'">'+icon(ico)+title+'</button>').join('')+'</div><div class="version">'+icon('hard-drive')+'Luna · Portable</div></div><div class="pane"><div class="phead"><h2></h2><button id="leave" aria-label="Закрыть">'+icon('x')+'</button></div><div class="scroll"></div><div class="foot"><span>Изменения профиля применятся после его перезапуска</span><button id="done">Готово</button></div></div></div>'
 const version=pref.querySelector('.version')
 api('version').then(value=>{version.lastChild.textContent='Luna '+value+' · Portable'})
 const scroll=pref.querySelector('.scroll')
 const row=(ico,name,desc,control)=>'<div class="opt">'+icon(ico)+'<div class="txt"><b>'+name+'</b>'+(desc?'<small>'+desc+'</small>':'')+'</div>'+control+'</div>'
 const block=(name,...rows)=>'<h4>'+name+'</h4><div class="block">'+rows.join('')+'</div>'
 const choices=(key,values,def)=>'<select aria-label="'+key+'" data-key="'+key+'">'+Object.entries(values).map(([v,n])=>'<option value="'+esc(v)+'" '+(String(state[key]??def)===v?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'
 const toggle=key=>'<input aria-label="'+key+'" data-key="'+key+'" type="checkbox" role="switch" '+(state[key]?'checked':'')+'>'
 const go=(id,ico,title,hint='')=>row(ico,title,hint,'<button data-go="'+id+'" aria-label="'+title+'">'+icon('arrow-up-right')+'</button>')
 const profiles=()=>block('Настройки профиля',row('user-round','Профиль','','<select id="target">'+state.profiles.map(p=>'<option value="'+p.id+'" '+(selected===p.id?'selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select>'),go('edit','network','Прокси и приватность','Настройте сеть и хранение данных для каждого профиля.'))
 const tool=(id,ico,name,desc)=>row(ico,name,desc,'<button data-tool="'+id+'">'+icon('chevron-right')+'</button>')
 function page(which){
 const group=groups.find(g=>g[0]===which)
 pref.querySelector('h2').textContent=group[2]
 for(const b of pref.querySelectorAll('[data-group]'))b.classList.toggle('chosen',b.dataset.group===which)
 const search=()=>row('search','Поисковая система','Адресная строка и быстрый поиск Luna',choices('engine',Object.fromEntries(Object.keys(providers).map(n=>[n,n])),'DuckDuckGo'))
 switch(which){
 case 'updates':
 scroll.innerHTML='<div id="releaseCard"></div>'+block('GitHub Releases',
 row('bell','Уведомления о новых версиях','Раз в сутки при открытой панели. GitHub видит системный IP без прокси профиля. Cookies профилей не используются.',toggle('autoUpdates')),
 row('flask-conical','Включать бета-версии','Если выключено, показываются только стабильные релизы.',toggle('betaUpdates')))
 drawRelease()
 break
 case 'general':
 scroll.innerHTML=block('Запуск и поиск',row('panels-top-left','При открытии профиля','',choices('start',{chat:'ChatGPT',new:'Новая вкладка',search:'Поисковик',restore:'Вернуть вкладки'},'chat')),search(),row('arrow-down-wide-narrow','Сначала больше лимита','Сортировать профили по остатку GPT',toggle('sorted')))+profiles(go('search','text-cursor-input','Поиск в адресной строке'),go('settings','settings-2','Все настройки Chromium'))
 break
 case 'search':
 scroll.innerHTML=block('Поиск Luna',search(),row('keyboard','Быстрый переход','Введите запрос и выберите профиль.','<kbd>Ctrl / ⌘ K</kbd>'))+profiles(go('search','globe','Поиск в адресной строке','Откройте «Изменить» в Chromium и выберите поисковик для этого профиля.'))
 break
 case 'theme':
 scroll.innerHTML=block('Окно браузера',
   row('palette','Палитра','Панель вкладок и однотонный фон',choices('palette',{graphite:'Графит',ink:'Уголь',ocean:'Океан',plum:'Слива',eclipse:'Eclipse · OLED',nebula:'Nebula',aurora:'Aurora',sakura:'Sakura',saturn:'Saturn',glacier:'Glacier',titanium:'Titanium'},'graphite')),
   row('pipette','Цвет акцента','Активная вкладка, адрес и значки',choices('tint',{violet:'Сирень',mint:'Мята',blue:'Голубой',peach:'Персик',rose:'Роза',auto:'Из обоев'},'violet')),
   row('panel-left','Вкладки','',choices('tabs',{top:'Сверху',left:'Слева',auto:'С автосворачиванием'},'top')),
   row('columns-2','Плотность','',choices('density',{compact:'Компактная',standard:'Обычная',large:'Свободная'},'standard')),
   row('shapes','Значки','',choices('icons',{line:'Контур',bold:'Жирные',thin:'Тонкие'},'line')),
   row('panel-top','Скрывать панели','Наведите на верхний край, чтобы показать',toggle('hideBar')),
   row('image','Миниатюры вкладок','Снимки хранятся в памяти до закрытия. Отключены в приватном режиме и при скрытии заголовков.',toggle('preview')),
   row('volume-2','Звуки вкладок','Тихий щелчок при переключении',toggle('sounds')),
   row('eye-off','Скрывать фоновые заголовки','Заменять названия неактивных вкладок номерами на панели',toggle('focusMode'))
 )+block('Новая вкладка',
   row('moon','Пейзаж','Для обоев с озером',choices('sky',{still:'Статичный',day:'Время суток',stars:'Звёзды',aurora:'Сияние'},'still')),
   row('clock','Часы и дата','',choices('clock',{'24':'24 часа','12':'12 часов',off:'Скрыть'},'24')),
   row('link','Быстрые ссылки','',choices('links',{all:'Все',ai:'Чат и лимиты GPT',none:'Скрыть'},'all'))
 )+block('Стекло и форма',
   row('square','Скругление','',choices('radius',{6:'6 px',12:'12 px',18:'18 px',24:'24 px'},18)),
   row('droplets','Размытие','',choices('blur',{0:'Нет',10:'10 px',20:'20 px',32:'32 px'},20)),
   row('layers','Непрозрачность','',choices('opacity',{40:'40%',65:'65%',85:'85%',100:'100%'},65)),
   tool('exportTheme','download','Экспорт темы','JSON без личных данных и фотографий'),
   tool('importTheme','upload','Импорт темы','Заменит оформление браузера')
 )+block('Окно профилей',tool('theme','image','Обои и цвет акцента','Выберите изображение, яркость и оттенок.'))
 break
 case 'privacy':
 scroll.innerHTML=block('Защита Luna',
 row('globe','DNS через HTTPS','Для всей Luna после перезапуска приложения. Прокси может выполнять разрешение имён самостоятельно.',choices('dns',{system:'Системный',cloudflare:'Cloudflare',quad9:'Quad9',google:'Google'},'system')),
 row('chart-pie','Отчёт за неделю','Сохранять ежедневные счётчики без адресов сайтов до 31 дня',toggle('report')),
 row('list','Рекламные домены','Дополнение к базовому списку, через запятую','<input data-key="adsList" value="'+esc(state.adsList||'')+'">'),
 row('ban','Запрещённые домены','Локальный список для всех профилей, через запятую','<input data-key="denyList" value="'+esc(state.denyList||'')+'">'),
 row('shield','Строгий режим','Значения по умолчанию для новых профилей. Для существующих откройте «Прокси и приватность». Запросы уведомлений и геолокации отклоняются.',toggle('privacy')))+profiles(go('privacy','lock-keyhole','Конфиденциальность и безопасность','Очистка истории, разрешения сайтов и cookies.'))
 break
 case 'speed':
 scroll.innerHTML=block('Фоновые вкладки',row('panels-top-left','Выгружать панель профилей','При запуске профиля освобождает память панели. Вернуть её можно через «Все профили». При активной проверке GPT или сеансе MCP панель остаётся в памяти.',toggle('unloadDashboard')),row('gauge','Экономия памяти','Если свободно меньше 12% ОЗУ, выгружать неактивные вкладки через 2 минуты. Не действует при выборе «Никогда».',toggle('adaptive')),row('moon','Выгружать из памяти','Вкладки с формами, звуком или видео остаются активными.',choices('sleep',{0:'Никогда',5:'Через 5 мин',15:'Через 15 мин',30:'Через 30 мин',60:'Через 1 час',120:'Через 2 часа'},30)),row('pin','Исключения','Домены через запятую','<input id="except" placeholder="site.ru, mail.ru" value="'+esc((state.except||[]).join(', '))+'">'))+profiles(go('performance','gauge','Производительность Chromium'))
 break
 case 'pass':
 scroll.innerHTML=block('Защита данных',
 tool('protect','lock','Мастер-пароль Luna','Шифрование настроек, истории, закладок, списка загрузок, заметок и отчётов. Не включает данные сайтов и скачанные файлы.'),
 row('timer','Автоблокировка','Если включён мастер-пароль, скрывает окна при простое компьютера',choices('idleLock',{0:'Никогда',1:'1 мин',5:'5 мин',15:'15 мин',30:'30 мин'},0)),
 row('fingerprint','Touch ID или Windows Hello','Дополнительный способ разблокировки уже запущенной Luna после первого входа',toggle('biometric'))
 )+block('Portable',row('history','Записывать историю','До 3000 адресов на профиль в Data. Временные профили не записывают историю на диск. Восстановление вкладок настраивается отдельно в разделе «Основные».',toggle('remember')),row('folder','Папка Data','Рядом с приложением. Для переноса полностью закройте Luna и скопируйте всю папку сборки. Пароли доступны через меню профиля → Luna Vault. Шифрование охватывает только хранилище паролей. Cookies могут быть привязаны к ОС.',''))+profiles(go('passwords','key-round','Пароли и автозаполнение'),go('downloads','download','Папка загрузок'))
 break
 case 'addons':
 scroll.innerHTML=block('Подключение',tool('extensions','blocks','Библиотека расширений','ZIP и ссылки на Chrome Web Store'),row('power','Запуск без расширений','Не загружать ZIP-расширения. Встроенный движок поддерживает часть API Manifest V3.',toggle('basic')))+profiles(go('extensions','puzzle','Управление расширениями'))
 break
 case 'keys':
 scroll.innerHTML=block('Нажмите кнопку и выберите букву с Shift или без',
   ...Object.entries(keyActions).map(([id,[label,fallback]])=>row('keyboard',label,'','<button data-bind="'+id+'">Ctrl / ⌘ '+esc(state.hotkeys?.[id]||fallback)+'</button>')),
   row('rotate-ccw','Исходные клавиши','Ctrl / ⌘ + 1–9, Tab и масштаб фиксированы.','<button id="resetKeys">Сбросить</button>'))
 for(const button of scroll.querySelectorAll('[data-bind]')){
   button.onclick=()=>{
     button.textContent='Нажмите букву…'
     button.onkeydown=e=>{
       e.stopPropagation()
       e.preventDefault()
       if(e.key==='Escape')return page('keys')
       if(!/^Key[A-Z]$/.test(e.code))return
       const binding=(e.shiftKey?'Shift+':'')+e.code.slice(-1)
       const keys={...state.hotkeys,[button.dataset.bind]:binding}
       try{keyMap(keys)}catch{button.textContent='Занято · ещё раз';return}
       state.hotkeys=keys
       persist(state);page('keys')
     }
   }
 }
 $('#resetKeys').onclick=()=>{state.hotkeys={};persist(state);page('keys')}
 break
 }
 scroll.scrollTop=0;icons()
 const target=$('#target');if(target)target.onchange=()=>selected=target.value
 for(const el of scroll.querySelectorAll('[data-key],#except'))el.onchange=()=>{
 const key=el.dataset.key||'except'
 state[key]=key==='except'?el.value.toLowerCase().split(/[, ]+/).filter(Boolean):el.type==='checkbox'?el.checked:key==='sleep'?+el.value:el.value
 persist(state);render()
 if(which==='updates')updatePreference(key)
 }
 for(const b of scroll.querySelectorAll('[data-go]')){
 b.disabled=!selected
 b.onclick=async()=>{try{pref.close();edit(state.profiles.find(p=>p.id===selected));$('#network').open=true;$('#proxy').focus()}catch(e){pref.querySelector('.foot span').textContent=e.message}}
 }
 for(const b of scroll.querySelectorAll('[data-tool]'))b.onclick=()=>{pref.close();$('#'+b.dataset.tool).click()}
 if(which==='theme')designFiles(scroll,()=>page('theme'))
 }
 for(const b of pref.querySelectorAll('[data-group]'))b.onclick=()=>page(b.dataset.group)
 $('#leave').onclick=$('#done').onclick=()=>pref.close()
 page(initialPage==='updates'?'updates':'general');pref.showModal()
}
$('#settings').onclick=openSettings
function showRequestedPanel(a){if(!dialog.open&&!pref.open)(a==='quick'?quick:openSettings)()}
window.native.settings(showRequestedPanel)
