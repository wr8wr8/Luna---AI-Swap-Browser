const release={version:'',phase:'idle',offer:null,percent:0,message:'',rev:0}
const bell=$('#releases'),notice=$('#releaseToast')
const day=86400000
function later(){
  notice.hidden=true
  state.updateLater=Date.now()+day
  persist(state)
}
function releaseNotice(prompt=false){
  if(pref.open||dialog.open||document.hidden)return
  notice.innerHTML='<div class="releaseIcon">'+icon(prompt?'bell':'cloud-download')+'</div><div><b></b><small></small><div class="releaseActions"><button class="accept"></button><button class="later"></button></div></div>'
  notice.querySelector('b').textContent=prompt?'Уведомлять об обновлениях?':'Доступна Luna '+release.offer.tag.slice(1)
  notice.querySelector('small').textContent=prompt?'Luna будет проверять GitHub раз в сутки через системную сеть.':'Новая версия · '+sizeLabel()
  const accept=notice.querySelector('.accept'),no=notice.querySelector('.later')
  accept.textContent=prompt?'Включить':'Подробнее'
  no.textContent=prompt?'Нет, спасибо':'Позже'
  const allow=value=>{
    notice.hidden=true
    state.autoUpdates=value
    persist(state)
    if(value)checkRelease(false)
  }
  accept.onclick=()=>prompt?allow(true):openReleases()
  no.onclick=()=>prompt?allow(false):later()
  lucide.createIcons({root:notice})
  notice.hidden=false
}
function sizeLabel(){return (release.offer.bytes/1000000).toFixed(1).replace('.',',')+' МБ'}
function openReleases(){
  notice.hidden=true
  if(!pref.open&&!dialog.open){
    const pending=bell.classList.contains('hasRelease')&&!release.offer
    openSettings('updates')
    if(pending&&state.autoUpdates)checkRelease(true)
  }
}
bell.onclick=openReleases
function drawRelease(){
  const {phase,offer}=release
  const busy=['checking','download'].includes(phase)
  bell.classList.toggle('hasRelease',!!offer&&phase!=='saved'&&state.skipRelease!==offer.tag)
  const card=$('#releaseCard')
  if(!card)return
  for(const key of ['betaUpdates','autoUpdates'])pref.querySelector('[data-key="'+key+'"]').disabled=busy
  card.innerHTML='<div class="releaseLine"><div class="releaseIcon">'+icon(phase==='saved'||phase==='latest'?'check':'moon')+'</div><div><small></small><b></b></div></div><p role="status"></p><div class="releaseActions"></div>'
  card.querySelector('small').textContent='Luna '+release.version
  card.querySelector('b').textContent=({checking:'Проверяем GitHub…',latest:'Обновлений для этого канала нет',download:'Загрузка обновления',saved:'Архив проверен',error:'Не удалось проверить релизы'})[phase]||(offer?'Доступна версия '+offer.tag.slice(1):'Обновления Luna')
  const description=card.querySelector('p')
  description.textContent=release.message||(offer?offer.name+' · '+sizeLabel():'Проверка использует системную сеть и не отправляет данные профилей.')
  const action=(label,fn,primary=false)=>{
    const b=document.createElement('button')
    b.textContent=label
    if(primary)b.className='accept'
    b.onclick=fn
    card.querySelector('.releaseActions').append(b)
  }
  if(phase==='download'){
    const meter=document.createElement('progress')
    meter.max=100;meter.value=release.percent
    description.before(meter)
    showProgress(release.percent)
    action('Отменить',()=>api('releaseCancel'))
  }else if(!busy){
    if(phase==='saved')action('Показать в папке',()=>api('releaseReveal'),true)
    else if(offer){
      action(offer.name.endsWith('.dmg')?'Скачать DMG':'Скачать ZIP',downloadRelease,true)
      action(state.skipRelease===offer.tag?'Вернуть уведомления':'Пропустить версию',()=>{
        state.skipRelease=state.skipRelease===offer.tag?null:offer.tag
        persist(state);drawRelease()
      })
    }
    action('Проверить сейчас',()=>checkRelease(true),!offer)
    action('На GitHub',()=>api('releaseNotes'))
  }
  lucide.createIcons({root:card})
}
function showProgress(percent){
  release.percent=percent
  const bar=$('#releaseCard progress')
  if(!bar)return
  bar.value=percent
  $('#releaseCard p').textContent=percent===100?'Проверяем SHA-256…':percent+'% · '+sizeLabel()
}
async function downloadRelease(){
  if(!release.offer||release.phase==='download')return
  Object.assign(release,{phase:'download',percent:0,message:''})
  drawRelease()
  try{
    const ok=await api('releaseDownload',release.offer.tag)
    release.phase=ok?'saved':'idle'
    if(ok){
      release.message=release.offer.name.endsWith('.dmg')?'SHA-256 проверен. Закройте Luna, откройте DMG и перетащите Luna в Программы.':'SHA-256 совпадает с GitHub. Закройте Luna, сохраните копию Data и распакуйте ZIP в новую папку. Для переноса профилей скопируйте туда Data.'
      if(!pref.open)toast('Обновление Luna проверено. Архив в Загрузках.')
    }
  }catch{
    release.phase='idle'
    release.message='Не удалось получить проверенный архив. Проверьте сеть и свободное место или повторите загрузку.'
  }
  drawRelease()
}
async function checkRelease(manual){
  if(['checking','download'].includes(release.phase))return
  const rev=++release.rev
  Object.assign(release,{phase:'checking',offer:null,message:''})
  drawRelease()
  try{
    const offer=await api('releaseCheck',state.betaUpdates)
    if(release.rev!==rev)return
    release.offer=offer
    release.phase=offer?'idle':'latest'
    state.lastReleaseCheck=Date.now()
    if(offer)state.pendingRelease=offer.tag
    else delete state.pendingRelease
    persist(state)
    if(!manual&&offer&&offer.tag!==state.skipRelease&&!(state.updateLater>Date.now()))releaseNotice()
  }catch{
    release.phase='error'
    release.message='GitHub недоступен или достигнут лимит запросов. Повторите проверку позже.'
  }
  drawRelease()
}
function updatePreference(key){
  notice.hidden=true
  if(key==='betaUpdates'){
    release.offer=null;release.phase='idle';release.message=''
    state.lastReleaseCheck=0
    delete state.pendingRelease
    persist(state)
  }
  if(state.autoUpdates)checkRelease(true)
  else drawRelease()
}
async function startUpdates(){
  release.version=await api('version')
  state.betaUpdates??=release.version.includes('-beta.')
  window.native.progress(showProgress)
  function tick(){
    if(!document.hidden&&state.autoUpdates&&Date.now()-(state.lastReleaseCheck||0)>=day)checkRelease(false)
  }
  if(state.autoUpdates&&state.pendingRelease&&state.pendingRelease!=='v'+release.version&&state.pendingRelease!==state.skipRelease){
    bell.classList.add('hasRelease')
  }
  setTimeout(()=>{
    if(state.autoUpdates===undefined&&!pref.open&&!dialog.open)releaseNotice(true)
    else tick()
  },4000)
  setInterval(tick,3600000)
}
