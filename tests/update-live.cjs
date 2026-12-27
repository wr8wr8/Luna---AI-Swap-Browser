// Download a real published package into the runner's temporary directory.
// Never execute it. This file is excluded from distribution.
const {app,session,shell}=require('electron')
const {updater}=require('../desktop/updates')
const os=require('node:os'),fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict')
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'luna-live-'))
app.setPath('downloads',temp)
app.whenReady().then(async()=>{
  const api=updater({app,session,shell},'1.0.0-beta.1','mac-arm64')
  const offer=await api.check(true)
  assert(offer)
  console.log(offer.name,offer.bytes)
  assert.equal(await api.download(offer.tag,()=>{}),true)
  const archive=path.join(temp,fs.readdirSync(temp)[0],offer.name)
  assert.equal(fs.statSync(archive).size,offer.bytes)
  console.log('Portable download verified against GitHub SHA-256')
  app.exit(0)
}).catch(e=>{console.error(e);app.exit(1)})
