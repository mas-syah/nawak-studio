function startRemote(button,execute){
  const panel=document.createElement('dialog')
  panel.style.cssText='margin:auto;padding:24px;border:1px solid #555;border-radius:14px;background:#242424;color:white;width:min(440px,95vw);line-height:1.6;font:14px/1.6 system-ui'
  panel.innerHTML=`
    <style>dialog[data-mcp] input{display:block;width:100%;background:#111;color:white;padding:10px;border:1px solid #555;margin:8px 0}dialog[data-mcp] button{padding:9px 13px;margin:10px 6px 0 0;border-radius:6px;background:#444;color:white}dialog[data-mcp] button.primary{background:#146bd1}</style>
    <strong style="font-size:18px">Remote MCP</strong>
    <section>
      <p>Gunakan Worker tepercaya. Server dan agen dapat membaca, mengedit, dan mengekspor slide pada format aktif, mengubah Brand Kit dan memakai aset proyek.</p>
      <label>URL Worker<input placeholder="https://nawak-studio.…workers.dev" autocomplete="off"></label>
    </section>
    <section hidden>
      <label>URL MCP · Streamable HTTP<input readonly></label>
      <div><label>Bearer token · rahasiakan<input type="password" readonly autocomplete="off"></label>
      <button>Salin token</button></div>
    </section>
    <p role="status"></p>
    <button class="primary">Izinkan &amp; hubungkan</button><button>Tutup</button>`
  panel.dataset.mcp=''
  document.body.append(panel)
  const [config,info]=panel.querySelectorAll('section')
  const [url,endpoint,token]=panel.querySelectorAll('input')
  const [copy,action,close]=panel.querySelectorAll('button')
  const status=panel.querySelector('[role]')
  const savedWorker=localStorage.getItem('nawak.worker')
  url.value=(!savedWorker || savedWorker==='https://nawak-studio-mcp.darkened-flamingo.workers.dev')
    ? 'https://nawak-studio.syahrul-munir-4.workers.dev' : savedWorker
  let socket
  function reset(message){
    const old=socket
    socket=null
    old?.close()
    token.value=''
    config.hidden=false
    info.hidden=true
    action.textContent='Izinkan & hubungkan'
    button.textContent='Hubungkan MCP'
    status.textContent=message
  }
  button.onclick=()=>panel.showModal()
  close.onclick=()=>panel.close()
  copy.onclick=async()=>{
    try {await navigator.clipboard.writeText(token.value);copy.textContent='Tersalin'}
    catch {token.type='text';token.select()}
  }
  action.onclick=()=>{
    if(socket) return reset('Akses diputus.')
    let base
    try {
      base=new URL(url.value)
      if(base.origin!=='http://127.0.0.1:8787'&&base.protocol!=='https:') throw Error()
      if(base.username||base.password||base.search||base.hash||!['/','/mcp'].includes(base.pathname)) throw Error()
    } catch {status.textContent='Masukkan URL HTTPS Worker yang valid.';return}
    endpoint.value=base.origin+'/mcp'
    const ws=socket=new WebSocket(base.origin.replace(/^http/,'ws')+'/editor')
    action.textContent='Putus MCP'
    status.textContent='Menghubungkan…'
    config.hidden=true
    ws.onclose=()=>{if(socket===ws)reset('Koneksi berakhir. Periksa URL atau buat sesi baru.')}
    ws.onmessage=async e=>{
      if(socket!==ws)return
      const q=JSON.parse(e.data)
      if(q.token){
        localStorage.setItem('nawak.worker',base.origin)
        info.hidden=false
        token.type='password'
        token.value=q.token
        copy.textContent='Salin token'
        token.closest('div').hidden=false
        status.textContent='Hubungkan satu agen dalam 5 menit. Biarkan tab terbuka.'
        button.textContent='MCP · Menunggu'
      }else if(q.paired){
        token.value=''
        token.closest('div').hidden=true
        status.textContent='Agen terhubung hingga 1 jam. Tutup tab atau putuskan untuk mencabut akses.'
        button.textContent='MCP · Aktif'
      }else if(q.id){
        try {ws.send(JSON.stringify({id:q.id,value:await execute(q)}))}
        catch(err){ws.send(JSON.stringify({id:q.id,error:err.message}))}
      }
    }
  }
  window.disconnectProject=()=>reset('')
  addEventListener('pagehide',window.disconnectProject)
}
