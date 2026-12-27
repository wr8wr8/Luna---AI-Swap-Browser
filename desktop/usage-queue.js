// One transient Chromium reader across all profiles. Repeated requests for
// the same open window share a job. A reopened window has a new identity.
function usageQueue(){
  const jobs=new Map()
  let tail=Promise.resolve()
  return function schedule(key,read){
    if(jobs.has(key))return jobs.get(key)
    const result=tail.then(read).finally(()=>jobs.delete(key))
    jobs.set(key,result)
    tail=result.catch(()=>{})
    return result
  }
}
module.exports={usageQueue}
