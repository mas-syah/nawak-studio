;(() => {
  const button = document.createElement('button')
  button.textContent = 'Hubungkan MCP'
  button.className = 'box'
  document.querySelector('header').insertBefore(button, $('state'))
  let token = ''
  const post = async (path, data={}) => {
    const response = await fetch('/'+path, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,token})})
    if (!response.ok) throw Error(response.status===409?'Sesi bentrok. Cek tab aktif.':'Koneksi terputus')
    return response.json()
  }
  if(document.currentScript?.hasAttribute("data-remote")) return startRemote(button,execute)
  function off(){token='';button.className='box';button.textContent='Hubungkan MCP'}
  async function poll(id){
    if(!id||id!==token)return
    try{
      const q=await post('poll')
      if(id!==token)return
      if(q.id){
        let result
        try{result={id:q.id,value:await execute(q)}}catch(err){result={id:q.id,error:err.message}}
        await post('result',result)
      }
      setTimeout(()=>poll(id),350)
    }catch(err){if(token===id){off();notify(err.message)}}
  }
  window.disconnectProject=async()=>{
    if(!token)return
    const pending=post('disconnect')
    off()
    await pending.catch(()=>{})
  }
  button.onclick=async()=>{
    if(token){post('disconnect').catch(()=>{});off();return}
    if(!confirm('Izinkan agen MCP lokal membaca, mengubah dan mengekspor slide pada format aktif, mengubah Brand Kit dan memakai aset proyek hingga koneksi diputus?'))return
    try{token=(await post('connect')).token;button.textContent='Putus MCP';button.className='blue';poll(token)}
    catch(err){notify(err.message)}
  }
})()
