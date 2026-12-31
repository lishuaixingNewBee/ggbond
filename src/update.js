export async function watchForUpdates(){
  if(!('serviceWorker' in navigator))return
  const workers=navigator.serviceWorker
  let registration
  try{
    registration=await workers.register(new URL('./sw.js',document.baseURI),{updateViaCache:'none'})
  }catch{return}

  const prompt=document.createElement('div')
  prompt.className='game-update'
  prompt.hidden=true
  const message=document.createElement('span')
  message.setAttribute('role','status')
  const refresh=document.createElement('button')
  refresh.type='button'
  refresh.textContent='立即刷新'
  prompt.append(message,refresh)
  document.body.append(prompt)

  let refreshing=false
  refresh.addEventListener('click',()=>{
    const waiting=registration.waiting
    if(!waiting){
      location.reload()
      return
    }
    refreshing=true
    refresh.disabled=true
    waiting.postMessage('SKIP_WAITING')
  })
  workers.addEventListener('controllerchange',()=>{
    if(refreshing)location.reload()
  })
  const offer=()=>{
    if(!registration.waiting||!workers.controller)return
    prompt.hidden=false
    message.textContent='游戏有新版本'
  }
  const watch=()=>{
    const installing=registration.installing
    if(installing)installing.addEventListener('statechange',offer)
  }
  registration.addEventListener('updatefound',watch)
  watch()
  offer()

  const check=()=>{
    if(!document.hidden&&navigator.onLine)registration.update().catch(()=>{})
  }
  document.addEventListener('visibilitychange',check)
  window.addEventListener('online',check)
  setInterval(check,5*60*1000)
}
