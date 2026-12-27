function hub(){
  modal('GPT Hub','<div id="hub"></div><small>Показания chatgpt.com/codex/settings/usage. Для обновлений откройте нужный профиль и включите проверку. Периодичность — 5 минут.</small>')
  const host=$('#hub'),ticks=[]
  for(const profile of state.profiles){
    const row=document.createElement('div')
    row.className='orbit'
    const avatar=new Image()
    avatar.loading='lazy'
    avatar.src=profile.photo||'p'+profile.avatar+'.png'
    const label=document.createElement('b')
    label.textContent=profile.name
    const meters=document.createElement('div')
    const stamp=document.createElement('small')
    const stats=document.createElement('details')
    const summary=document.createElement('summary')
    summary.textContent='История и уведомления'
    stats.append(summary)
    function toggle(label,key){
      const wrap=document.createElement('label')
      const input=document.createElement('input')
      input.type='checkbox';input.checked=!!profile[key]
      input.onchange=()=>{
        profile[key]=input.checked
        if(key==='archive'&&!input.checked)delete profile.samples
        persist(state);draw()
      }
      wrap.append(input,label);stats.append(wrap)
    }
    const period=document.createElement('select')
    period.add(new Option('7 дней','7'));period.add(new Option('30 дней','30'))
    const log=document.createElement('div')
    let lastKey,logKey,times=[]
    function draw(){
      const q=profile.last
      const key=meterKey(q)
      if(key!==lastKey){
        lastKey=key
        meters.innerHTML=bars(q)
        times=[...meters.querySelectorAll('time')]
        stamp.textContent=q?(Date.now()-q.time>600000?'Устарело · ':'Обновлено · ')+new Date(q.time).toLocaleString('ru'):'Нет показаний'
      }
      times.forEach((t,index)=>{
        const value=counter(q?.[index?'weekReset':'shortReset'])
        if(t.textContent!==value)t.textContent=value
      })
      if(!stats.open)return
      const nextLog=[period.value,profile.samples?.at(-1)?.time,Math.floor(Date.now()/60000)].join('/')
      if(nextLog===logKey)return
      logKey=nextLog
      log.replaceChildren()
      const samples=dailyLimit(profile,+period.value)
      for(const [date,s] of samples){
        const line=document.createElement('small')
        line.textContent=date+' · 5 ч '+(s.short??'—')+'% · неделя '+(s.week??'—')+'%'
        log.append(line)
      }
      if(!samples.length)log.textContent='Пока нет сохранённых данных'
    }
    toggle('Хранить замеры до 31 дня','archive')
    toggle('Уведомлять при переходе от нуля к доступному лимиту','notifyReset')
    stats.ontoggle=draw
    period.onchange=draw
    stats.append('Последний замер за день',period,log)
    const open=document.createElement('button')
    open.textContent='Открыть'
    open.onclick=()=>launch(profile,'usage')
    const head=document.createElement('div')
    head.append(avatar,label,open)
    row.append(head,stamp,meters,stats)
    host.append(row);draw()
    if(!profile.net?.privateMode)api('pins',profile.id).then(pins=>{
      for(const pin of pins){
        const chat=document.createElement('button')
        chat.className='wide'
        chat.textContent=pin.title
        chat.onclick=()=>launch(profile,'site',null,pin.url)
        row.append(chat)
      }
    })
    ticks.push(draw)
  }
  const timer=setInterval(()=>{
    if(!host.isConnected||!dialog.open)return clearInterval(timer)
    if(!document.hidden)for(const draw of ticks)draw()
  },1000)
  dialog.addEventListener('close',()=>clearInterval(timer),{once:true})
}
$('#hubButton').onclick=hub
