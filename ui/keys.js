const keyActions={
 new:['Новая вкладка','T'],close:['Закрыть вкладку','W'],restore:['Вернуть вкладку','Shift+T'],
 address:['Адресная строка','L'],reload:['Обновить','R'],mark:['Закладка','D'],find:['Поиск на странице','F'],
 quick:['Переход между профилями','K'],commands:['Команды','Shift+P'],zen:['Режим Zen','Shift+Z'],
 history:['История','H'],downloads:['Загрузки','J'],tasks:['Диспетчер задач','Shift+M'],
 reader:['Чтение','Shift+R'],split:['Два сайта рядом','Shift+S'],visible:['Снимок','Shift+G']
}
function keyMap(custom={}){
 const map={}
 for(const [id,[,fallback]] of Object.entries(keyActions)){
   const key=custom[id]||fallback
   if(!/^(Shift\+)?[A-Z]$/.test(key)||map[key])throw Error('Повторяющаяся или неверная клавиша')
   map[key]=id
 }
 return map
}
if(typeof module!=='undefined')module.exports={keyMap}
