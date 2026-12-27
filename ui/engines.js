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
 if(!forceSearch&&!/\s/.test(value)){
  try{
   const explicit=/^https?:\/\//i.test(value)
   const local=/^(?:localhost|127\.0\.0\.1|\[::1\])(?:[:/?#]|$)/i.test(value)
   const url=new URL(explicit?value:(local?'http://':'https://')+value)
   if(!url.username&&!url.password&&(explicit||local||url.hostname.includes('.')&&/\.[a-z0-9-]+$/i.test(url.hostname)))
    return explicit?value:url.href
  }catch{}
 }
 return (Object.hasOwn(providers,engine)?providers[engine]:providers.DuckDuckGo)+encodeURIComponent(value)
}
if(typeof module!=='undefined')module.exports={searchLink}
