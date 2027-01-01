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
  const tabs=document.createElement('div'),log=document.createElement('div')
  log.style.cssText='max-height:96px;overflow:auto;color:#aaa;font-size:12px'
  panel.querySelector('strong').after(tabs)
  panel.append(log)
  let current=0,queue=Promise.resolve()
  const slots=Array.from({length:4},(_,i)=>{
    const tab=document.createElement('button')
    tab.onclick=()=>{current=i;draw()}
    tabs.append(tab)
    return {i,tab,ws:null,paired:false,secret:'',message:''}
  })
  function draw(){
    const s=slots[current]
    for(const slot of slots){
      slot.tab.textContent=(slot.paired?'● ':slot.ws?'◌ ':'')+'Agen '+(slot.i+1)
      slot.tab.style.background=slot===s?'#1267be':'#383838'
    }
    const count=slots.filter(o=>o.paired).length
    button.textContent=count?'MCP · Aktif'+(count>1?' ('+count+')':''):slots.some(o=>o.ws)?'MCP · Menunggu':'Hubungkan MCP'
    config.hidden=!!s.ws;info.hidden=!s.ws||(!s.secret&&!s.paired)
    token.type='password';token.value=s.secret;copy.textContent='Salin token'
    token.closest('div').hidden=!s.secret
    endpoint.value=s.endpoint||''
    action.textContent=s.ws?'Putus MCP':'Izinkan & hubungkan'
    status.textContent=s.message||'Pilih satu slot untuk setiap agen. Setiap agen mendapat token terpisah.'
  }
  function reset(s,message){
    const old=s.ws
    Object.assign(s,{ws:null,paired:false,secret:'',message,brand:null,undo:null,redo:null})
    old?.close()
    draw()
  }
  function record(s,op){
    const entry=document.createElement('div')
    entry.textContent='Agen '+(s.i+1)+' · '+op
    log.prepend(entry)
    if(log.childElementCount>16)log.lastChild.remove()
  }
  async function run(s,ws,q){
    if(ws!==s.ws||!s.paired)return
    try{
      const history=historyForFormat()
      const previous=history.past.at(-1)
      if(q.op==='update_brand_kit'&&s.brand!==kit)
        throw Error('Read get_brand_kit before updating current settings.')
      if(q.op==='undo'&&(!previous||previous!==s.undo))throw Error('Only your latest edit can be undone.')
      if(q.op==='redo'&&(!s.redo||s.redo!==history.future.at(-1)))throw Error('Redo unavailable.')
      const value=await execute(q,false,()=>s.ws===ws)
      if(s.ws!==ws)return
      if(q.op==='get_brand_kit'||q.op==='update_brand_kit')s.brand=value
      if(q.op==='undo'){s.undo=null;s.redo=history.future.at(-1)}
      else if(previous!==history.past.at(-1)){s.undo=history.past.at(-1);s.redo=null}
      record(s,q.op+(q.slide?' · Slide '+q.slide:''))
      ws.send(JSON.stringify({id:q.id,value}))
    }catch(err){
      record(s,q.op+' · ditolak')
      if(ws.readyState===1)ws.send(JSON.stringify({id:q.id,error:err.message}))
    }
  }
  button.onclick=()=>{
    if(!slots[current].ws)current=slots.find(s=>s.ws)?.i??0
    draw();panel.showModal()
  }
  close.onclick=()=>panel.close()
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(token.value);copy.textContent='Tersalin'}
    catch{token.type='text';token.select()}
  }
  action.onclick=()=>{
    const s=slots[current]
    if(s.ws)return reset(s,'Akses diputus.')
    let base
    try{
      base=new URL(url.value)
      if(base.origin!=='http://127.0.0.1:8787'&&base.protocol!=='https:')throw Error()
      if(base.username||base.password||base.search||base.hash||!['/','/mcp'].includes(base.pathname))throw Error()
    }catch{status.textContent='Masukkan URL HTTPS Worker yang valid.';return}
    s.endpoint=base.origin+'/mcp'
    const ws=s.ws=new WebSocket(base.origin.replace(/^http/,'ws')+'/editor')
    s.message='Menghubungkan…';draw()
    ws.onclose=()=>{if(s.ws===ws)reset(s,'Koneksi berakhir. Periksa URL atau buat sesi baru.')}
    ws.onmessage=e=>{
      if(s.ws!==ws)return
      const q=JSON.parse(e.data)
      if(q.token){
        localStorage.setItem('nawak.worker',base.origin)
        s.secret=q.token
        s.message='Hubungkan agen dalam 5 menit. Biarkan tab terbuka.'
        draw()
      }else if(q.paired){
        s.paired=true;s.secret=''
        s.message='Terhubung hingga satu jam. Pilih slot lain untuk menambahkan agen.'
        draw()
      }else if(q.id)queue=queue.then(()=>run(s,ws,q)).catch(()=>reset(s,'Koneksi gagal.'))
    }
  }
  window.disconnectProject=()=>{slots.forEach(s=>reset(s,''));log.replaceChildren();current=0;draw()}
  addEventListener('pagehide',window.disconnectProject)
  draw()
}
