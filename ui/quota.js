function recordLimit(p,q){
  const previous=p.last
  p.last=q
  if(p.archive){
    const samples=(p.samples||[]).filter(s=>s.time>q.time-31*86400000)
    if(!samples.length||samples.at(-1).time!==q.time)samples.push(q)
    p.samples=samples.slice(-9000)
  }
  return ['short','week'].filter(k=>previous?.[k]===0&&q[k]>0)
}
function dailyLimit(p,days,now=Date.now()){
  const map=new Map()
  for(const sample of p.samples||[]){
    if(sample.time<now-days*86400000||sample.time>now)continue
    const key=new Date(sample.time).toLocaleDateString('ru')
    if(!map.has(key)||map.get(key).time<sample.time)map.set(key,sample)
  }
  return [...map.entries()].reverse()
}
function counter(at,now=Date.now()){
  if(!at)return '—'
  const seconds=Math.ceil((at-now)/1000)
  if(seconds<=0)return 'Ждём данных'
  const days=Math.floor(seconds/86400)
  return (days?days+' д ':'')+[Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
}
if(typeof module!=='undefined')module.exports={recordLimit,dailyLimit,counter}
