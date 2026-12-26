const providers={
 Google:'https://www.google.com/search?q=',
 DuckDuckGo:'https://duckduckgo.com/?q=',
 Brave:'https://search.brave.com/search?q=',
 Яндекс:'https://yandex.ru/search/?text=',
 Bing:'https://www.bing.com/search?q=',
 Startpage:'https://www.startpage.com/sp/search?query='
}
function searchLink(engine,text,forceSearch=false){
 const value=text.trim()
 if(!forceSearch && /^(https:\/\/)?[\w.-]+\.[a-z]{2,}(?:[/?#]\S*)?$/i.test(value))
  return /^https:/i.test(value)?value:'https://'+value
 return (Object.hasOwn(providers,engine)?providers[engine]:providers.DuckDuckGo)+encodeURIComponent(value)
}
if(typeof module!=='undefined')module.exports={searchLink}
