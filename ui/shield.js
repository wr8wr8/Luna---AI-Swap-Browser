const shieldOptions={
 ads:'Блокировать рекламные домены',upgrade:'Повышать HTTP до HTTPS для переходов GET',
 requireProxy:'Запретить запуск без прокси',autoCookies:'Удалять cookies при закрытии окна профиля',
 hints:'Ограничивать расширенные Client Hints',sensors:'Ограничить датчики, локальные шрифты и доступ к экранам',
 local:'Блокировать обращения к явным локальным IP и .local',webgl:'Отключить WebGL',
 canvas:'Запретить чтение пикселей Canvas',audio:'Отключить Web Audio',hardware:'Скрыть сведения о процессоре, памяти и батарее',
 devices:'Ограничить перечисление медиаустройств',clipboard:'Запретить чтение через Clipboard API',
 noRtc:'Отключить создание соединений WebRTC в документах',screen:'Ограничить Screen API',fontsLocal:'Закрыть API локальных шрифтов',
 noScript:'Отключить скрипты сайтов через CSP · сайты могут перестать работать'
}
const presetOptions={
 standard:['tracking','signals'],
 balanced:['tracking','signals','ads','cookies','clean','rtc','media','sensors','hints','pings'],
 strict:['tracking','signals','ads','cookies','clean','rtc','media','sensors','hints','pings','referrer','fonts','secure','upgrade','webgl','local','popups','canvas','hardware','devices','clipboard','noRtc','fontsLocal'],
 ephemeral:['tracking','signals','ads','cookies','clean','rtc','media','sensors','hints','pings','referrer','fonts','secure','upgrade','webgl','local','popups','canvas','hardware','devices','clipboard','noRtc','fontsLocal','privateMode']
}
function setupShield(p){
  const section=$('#network')
  const preset=document.createElement('select')
  preset.setAttribute('aria-label','Уровень защиты')
  for(const [key,value] of Object.entries({manual:'Выбрать набор настроек',standard:'Базовый',balanced:'Сбалансированный',strict:'Строгий',ephemeral:'Временный'}))preset.add(new Option(value,key))
  preset.onchange=()=>{
    if(!presetOptions[preset.value])return
    for(const box of section.querySelectorAll('[data-net]')){
      if(!['requireProxy','autoCookies','noScript'].includes(box.dataset.net))box.checked=presetOptions[preset.value].includes(box.dataset.net)
    }
    preset.value='manual'
  }
  section.querySelector('h4').before(preset)
  const hint=document.createElement('small')
  hint.textContent='Ограничения API действуют в основных веб-документах. Не покрывают все фреймы, воркеры и другие способы определения устройства.'
  section.append(hint)
  for(const [key,name] of Object.entries(shieldOptions)){
    const label=document.createElement('label')
    const box=document.createElement('input')
    box.type='checkbox';box.role='switch';box.dataset.net=key;box.checked=!!p.net?.[key]
    label.append(box,name)
    section.append(label)
  }
  const desc=document.createElement('small')
  desc.textContent='Исключения из блокировки рекламы · домены через запятую'
  const compat=document.createElement('input')
  compat.id='compat';compat.value=p.compat||''
  section.append(desc,compat)
  const test=document.createElement('button')
  test.type='button';test.className='wide'
  test.textContent='Проверить прокси через example.com'
  test.onclick=async()=>{
    test.disabled=true
    try{
      const data=await api('checkProxy',$('#proxy').value.trim())
      test.textContent='HTTP '+data.status+' · '+data.ms+' мс · повторить'
    }catch{test.textContent='Не удалось подключиться · повторить'}
    finally{test.disabled=false}
  }
  $('#proxy').after(test)
}
