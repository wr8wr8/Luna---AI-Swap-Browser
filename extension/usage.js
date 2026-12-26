function resetTime(s, now, max){
 const raw=s.match(/(?:resets?|обновлени[ея]|обновится|сброс(?:ится)?|сбрасывается)\s*[:·]?\s*(.*)/i)?.[1]?.toLowerCase()
 if(!raw)return null
 let t=raw.replace(/[\u202f\u00a0]/g,' ').replace(/\b(at|on)\b|\sв\s/g,' ').trim()
 const valid=d=>d>now&&d-now<=max+60000?+d:null
 if(/^(in |через )/.test(t)){
 let n=0
 for(const [,v,k] of t.matchAll(/(\d+)\s*(days?|hours?|minutes?|[dhmдчм])/g))n+=Number(v)*({d:1440,д:1440,h:60,ч:60,m:1,м:1}[k[0]])
 return n?valid(now+n*60000):null
 }
 const match=t.match(/(?:^|\s)(\d{1,2}):(\d\d)\s*(am|pm)?/i)
 if(!match||match[2]>59||match[1]>(match[3]?12:23))return null
 const date=new Date(now),hour=match[3]?+match[1]%12+(match[3]==='pm'?12:0):+match[1]
 date.setHours(hour,+match[2],0,0)
 let text=t.replace(match[0],' ').replace(/[.,]/g,' ').trim()
 const months=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec','янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек']
 const m=months.findIndex(n=>text.includes(n)),day=text.match(/(?:^|\s)(\d{1,2})(?:\s|$)/)?.[1]
 if(m>=0&&day){
 date.setMonth(m%12,+day)
 if(date.getDate()!==+day)return null
 if(+date<=now)date.setFullYear(date.getFullYear()+1)
 }else if(/tomorrow|завтра/.test(text))date.setDate(date.getDate()+1)
 else if(!text&&+date<=now&&max<=18000000)date.setDate(date.getDate()+1)
 else if(text&&!/^(today|сегодня)$/.test(text))return null
 return valid(date)
}
function usage(text,now=Date.now()){
 const lines=text.split(/\n/).map(x=>x.trim()).filter(Boolean)
 const label=x=>/limit|лимит|usage|использован/i.test(x)&&(/5\s*[-‐‑– ]?\s*(hour|h\b|ч)/i.test(x)?'short':/week|недел/i.test(x)?'week':null)
 let out={time:now}
 for(let i=0;i<lines.length;i++){
 const key=label(lines[i]);if(!key||key in out||/review|ревью/i.test(lines[i]))continue
 let block=lines[i]
 for(let j=i+1;j<Math.min(i+8,lines.length)&&!label(lines[j]);j++)block+=' '+lines[j]
 const m=block.match(/-?\d+(?:[.,]\d+)?\s*%/g)
 if(m?.length!==1||!/left|remaining|остал|остат|доступно/i.test(block))continue
 const n=parseFloat(m[0].replace(',','.'))
 if(n<0||n>100)continue
 out[key]=n
 out[key+'Reset']=resetTime(block,now,key==='short'?18000000:604800000)
 }
 return ('short' in out||'week' in out)?out:null
}
if(typeof module!=='undefined')module.exports={usage,resetTime}
