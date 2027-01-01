async function startRemote(button,execute){
  button.disabled=true
  await editorReady
  const panel=document.createElement('dialog')
  panel.dataset.mcp=''
  panel.setAttribute('aria-labelledby','connectTitle')
  panel.innerHTML=`
    <style>
      dialog[data-mcp]{margin:auto;width:min(464px,96vw);max-height:92dvh;padding:0;border-radius:16px;border:1px solid #454547;background:#242426;color:#f4f4f5;font:13px/1.5 system-ui;box-shadow:0 22px 90px #0007;overflow:auto}
      dialog[data-mcp]::backdrop{background:#08080b99}
      .connectBody{padding:20px}
      .connectBody h2{font-size:18px;letter-spacing:-.4px;margin:0}
      .connectBody p{color:#b9b9c2;font-size:12px;margin:8px 0 15px;overflow-wrap:anywhere}
      .connectBody input{width:100%;margin:6px 0;background:#151517;border:1px solid #444;padding:9px}
      .connectBody .line{display:flex;align-items:center;gap:9px;min-width:0}
      .connectBody .agent{padding:13px 0;border-top:1px solid #39393d}
      .connectBody .badge{width:33px;height:33px;flex:none;display:grid;place-items:center;border-radius:9px;font-weight:700;font-size:16px}
      .connectBody .name{flex:1;min-width:0;overflow-wrap:anywhere}
      .connectBody small{display:block;color:#b7b7bf;font-size:11px}
      .connectBody small[data-online=true]{color:#63d69e}
      .connectBody button{font-weight:500;padding:7px 10px}
      .connectBody .box{background:#38383d}
      .connectBody .box:hover{background:#46464d}
      .connectBody .danger{color:#ffa5a5}
      .connectBody .blue{background:#1671d1;color:white}
      .connectBody .setup{background:#1a1a1d;padding:13px;border-radius:10px;margin-bottom:12px}
      .connectBody .setup small{margin-bottom:6px;overflow-wrap:anywhere}
      .connectBody .setup .line{flex-wrap:wrap;gap:5px}
      .connectBody details{border-top:1px solid #39393d;padding-top:12px;margin-top:12px}
      .connectBody summary{cursor:pointer;color:#c0c0cb;font-size:12px}
      .connectBody #agentLog{max-height:90px;overflow:auto;color:#aaa;font-size:11px}
      .connectBody #agentNotice{font-size:12px;color:#9dd5ff;overflow-wrap:anywhere}
      .connectBody #agentNotice:not(:empty){margin-top:12px}
      .connectBody [hidden]{display:none!important}
      @media(max-width:400px){.connectBody{padding:14px}.connectBody button{padding:7px}.connectBody .line{gap:6px}}
    </style>
    <div class="connectBody">
      <div class="line"><h2 id="connectTitle">Connect AI Agent</h2><em></em><button aria-label="Tutup" id="agentClose">✕</button></div>
      <p>Proyek <b id="agentProject"></b> · Hubungkan sekali di browser ini. Agen dapat membaca, mengubah, dan mengekspor desain serta memakai aset dan Brand Kit.</p>
      <div id="agentRows"></div>
      <button id="agentAdd" style="color:#8dc8ff">＋ Tambah agen lain</button>
      <form id="agentCustom" hidden><div class="line"><input required maxlength="32" aria-label="Nama agen" placeholder="Nama agen"><button class="box">Tambah</button></div></form>
      <div id="agentNotice" role="status"></div>
      <details id="agentSettings"><summary>Pengaturan lanjutan</summary>
        <p>URL Worker untuk koneksi baru. Pilih server tepercaya. Koneksi yang sudah disimpan tetap memakai server asalnya.</p>
        <input id="agentServer" type="url" aria-label="URL Worker">
        <button class="box" id="agentDefault">Gunakan bawaan</button>
        <p>Aktivitas terbaru</p><div id="agentLog"></div>
      </details>
    </div>`
  document.body.append(panel)
  const production='https://nawak-studio.syahrul-munir-4.workers.dev'
  const url=$('agentServer'),rows=$('agentRows'),log=$('agentLog'),notice=$('agentNotice')
  const presets=['Codex','Antigravity','Claude','Cursor']
  const colors=['#77bcff','#8ddac5','#f4a77f','#cdccdb']
  const instructions=[
    'Codex · ~/.codex/config.toml · Tempel blok TOML lalu buka ulang Codex.',
    'Antigravity · mcp_config.json · Gabungkan entri nawak di mcpServers.',
    'Claude Code · Gunakan konfigurasi HTTP di berkas MCP privat.',
    'Cursor · ~/.cursor/mcp.json · Gabungkan entri nawak di mcpServers.'
  ]
  const slots=[]
  const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')
  const digest=async text=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))
  const active=s=>s.data?.project===activeProject.id
  const prefix='mcp26:'
  const readAll=()=>storage('readonly',(store,read,done)=>{
    const req=store.getAll(IDBKeyRange.bound(prefix,prefix+'\uffff'))
    req.onsuccess=()=>done(req.result)
  })
  let queue=Promise.resolve(),opened='',hidden=false
  function make(name){
    const s={name,status:'Belum terhubung',retry:0}
    slots.push(s)
    return s
  }
  presets.forEach(make)
  function btn(label,fn,cls='box'){
    const b=document.createElement('button')
    b.textContent=label;b.className=cls
    b.onclick=()=>Promise.resolve().then(fn).catch(e=>notice.textContent=e.message)
    return b
  }
  function draw(){
    const count=slots.filter(s=>s.paired).length
    button.textContent=count?'MCP · Aktif'+(count>1?' ('+count+')':''):slots.some(active)?'MCP · Siap':'Hubungkan MCP'
    $('agentProject').textContent=activeProject.name
    rows.replaceChildren()
    for(const [i,s] of slots.entries()){
      const row=document.createElement('div')
      row.className='line agent'
      row.innerHTML='<div class="badge"></div><div class="name"><b></b><small></small></div>'
      const badge=row.firstChild,t=row.querySelector('small')
      badge.textContent=['C','A','✳','◩'][i]||s.name[0].toUpperCase()
      badge.style.color=colors[i]||'#c4a8ff';badge.style.background=(colors[i]||'#c4a8ff')+'22'
      row.querySelector('b').textContent=s.name
      t.textContent=s.data&&!active(s)?(s.data.project?'Izin proyek lain':'Dijeda'):s.status
      t.dataset.online=String(!!s.paired)
      const expanded=opened===s.name
      if(!active(s))row.append(btn(s.data?'Izinkan':'Hubungkan',()=>{opened=expanded?'':s.name;notice.textContent='';draw()},'blue'))
      if(s.data||i>=4){
        const menu=btn('•••',()=>{opened=expanded?'':s.name;notice.textContent='';draw()},'')
        menu.setAttribute('aria-label','Kelola '+s.name)
        row.append(menu)
      }
      rows.append(row)
      if(!expanded)continue
      const box=document.createElement('div')
      box.className='setup'
      const desc=document.createElement('small'),actions=document.createElement('div')
      actions.className='line'
      box.append(desc,actions);rows.append(box)
      if(!active(s)){
        const server=s.data?.base||url.value
        desc.textContent='Izinkan akses otomatis saat proyek ini dibuka di browser ini?'+
          (server===production?'':' Worker khusus · '+server)
        actions.append(btn('Izinkan akses',()=>authorize(s),'blue'),btn('Batal',()=>{opened='';draw()}))
      }else{
        desc.textContent=(instructions[i]||'Gunakan MCP Streamable HTTP dengan Bearer token.')+' Konfigurasi memuat token rahasia. Simpan secara privat.'
        actions.append(btn('Salin konfigurasi',()=>copy(s,'config'),'blue'),btn('Salin URL',()=>copy(s,'url')),btn('Salin token',()=>copy(s,'token')),btn('Jeda',()=>save(s,{...s.data,project:null})))
      }
      if(s.data||i>=4)actions.append(btn(s.data?'Cabut akses':'Hapus',()=>revoke(s),'danger'))
    }
  }
  async function copy(s,type){
    const {owner,base}=s.data
    const endpoint=base+'/mcp'
    const token=await digest(owner)+'.'+await digest('nawak-agent:'+owner)
    const headers={Authorization:'Bearer '+token}
    const cfg=s.name==='Codex'?
      '[mcp_servers.nawak]\nurl = "'+endpoint+'"\nhttp_headers = { Authorization = "Bearer '+token+'" }':
      JSON.stringify({mcpServers:{nawak:{...(s.name==='Claude'?{type:'http'}:{}),[s.name==='Antigravity'?'serverUrl':'url']:endpoint,headers}}},null,2)
    const value=type==='url'?endpoint:type==='token'?token:cfg
    try{await navigator.clipboard.writeText(value);notice.textContent='Tersalin. Jangan bagikan token atau konfigurasi.'}
    catch{
      const field=document.createElement('textarea')
      field.readOnly=true;field.value=value
      notice.replaceChildren('Salin secara manual, lalu tutup dialog.',field)
      field.select()
    }
  }
  function normalize(value){
    const base=new URL(value)
    if((base.protocol!=='https:'&&base.origin!=='http://127.0.0.1:8787')||base.username||base.password||base.search||base.hash||!['/','/mcp'].includes(base.pathname))throw Error('URL Worker tidak valid.')
    return base.origin
  }
  async function authorize(s){
    if(!db||!await lastSave)throw Error('Penyimpanan browser tidak tersedia.')
    if(slots.filter(active).length>=4)throw Error('Jeda satu agen dahulu. Maksimal empat agen aktif.')
    const data=s.data||{name:s.name,base:normalize(url.value),owner:hex(crypto.getRandomValues(new Uint8Array(32)))}
    await save(s,{...data,project:activeProject.id})
    localStorage.setItem('nawak.worker',data.base)
  }
  async function revoke(s){
    if(s.data&&!confirm('Cabut akses '+s.name+'? Token lama tidak dapat dipakai lagi.'))return
    await save(s,null)
    if(!presets.includes(s.name))slots.splice(slots.indexOf(s),1)
    opened='';notice.textContent='Akses dihapus.';draw()
  }
  async function save(s,data){
    const key=prefix+s.name
    await storage('readwrite',(store,read)=>read(key,prev=>{
      if(prev?.owner!==s.data?.owner||prev?.project!==s.data?.project)throw Error('Pengaturan berubah. Muat ulang tab.')
      if(data)store.put(data,key)
      else store.delete(key)
    }))
    stop(s);s.data=data
    localStorage.setItem('nawak.agents.changed',crypto.randomUUID())
    if(active(s))link(s)
    draw()
  }
  function stop(s){
    clearTimeout(s.timer);clearInterval(s.heartbeat);s.timer=null
    const ws=s.ws
    Object.assign(s,{ws:null,paired:false,undo:null,redo:null,brand:null,status:'Belum terhubung',generation:crypto.randomUUID()})
    ws?.close()
    s.release?.();s.release=null
  }
  async function stillAllowed(s){
    const saved=await storage('readonly',(store,read,done)=>read(prefix+s.name,done))
    return saved&&saved.owner===s.data?.owner&&saved.project===activeProject.id&&saved.base===s.data.base
  }
  function link(s){
    if(hidden||!active(s))return
    const generation=s.generation=crypto.randomUUID()
    const valid=()=>!hidden&&active(s)&&s.generation===generation
    s.status='Menghubungkan…';draw()
    function retry(reason){
      if(!valid())return
      stop(s);s.status=reason;draw()
      s.timer=setTimeout(()=>link(s),Math.min(30000,1000*2**Math.min(s.retry++,5)))
    }
    async function attach(){
      if(!await stillAllowed(s)){
        if(valid()){stop(s);await sync()}
        return
      }
      if(!valid())return
      const {owner,base}=s.data
      const room=await digest(owner)
      if(!valid())return
      const ws=s.ws=new WebSocket(base.replace(/^http/,'ws')+'/editor/'+room)
      ws.onopen=()=>{if(valid())ws.send(JSON.stringify({owner}))}
      ws.onclose=()=>{if(valid())retry('Mencoba kembali…')}
      s.timer=setTimeout(()=>{if(valid())retry('Worker tidak merespons')},15000)
      ws.onmessage=e=>{
        if(!valid())return
        const q=JSON.parse(e.data)
        if(q.ready){
          clearTimeout(s.timer);s.retry=0;s.status='Siap · menunggu agen';draw()
          s.heartbeat=setInterval(()=>{
            if(!valid())return
            if(ws.readyState!==1)return retry('Mencoba kembali…')
            ws.send(JSON.stringify({ping:true}))
            s.timer=setTimeout(()=>{if(valid())retry('Mencoba kembali…')},15000)
          },45000)
        }else if(q.pong)clearTimeout(s.timer)
        else if(q.paired||q.id){
          if(!s.paired){s.paired=true;s.status='Terhubung';draw()}
          if(q.id)queue=queue.then(()=>run(s,ws,q)).catch(()=>{if(valid())retry('Mencoba kembali…')})
        }
      }
      return new Promise(resolve=>s.release=resolve)
    }
    if(navigator.locks){
      navigator.locks.request(prefix+s.name,{ifAvailable:true},lock=>{
        if(!valid())return
        if(!lock)return retry('Aktif di tab lain')
        return attach()
      }).catch(()=>retry('Koneksi gagal'))
    }else attach().catch(()=>retry('Koneksi gagal'))
  }
  function record(s,op){
    const entry=document.createElement('div')
    entry.textContent=s.name+' · '+op
    log.prepend(entry)
    if(log.childElementCount>16)log.lastChild.remove()
  }
  async function run(s,ws,q){
    if(ws!==s.ws||!s.paired)return
    try{
      if(!await stillAllowed(s)){
        if(s.ws===ws){stop(s);await sync()}
        return
      }
      if(ws!==s.ws)return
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
  async function sync(){
    if(!db)return
    const records=await readAll()
    for(const data of records)if(!slots.some(s=>s.name===data.name))make(data.name)
    for(const s of slots){
      const data=records.find(d=>d.name===s.name)
      if(s.data?.owner!==data?.owner||s.data?.project!==data?.project){
        stop(s);s.data=data
      }
      if(active(s)&&!s.ws&&!s.timer)link(s)
    }
    draw()
  }
  $('agentAdd').onclick=()=>{
    const form=$('agentCustom')
    form.hidden=!form.hidden
    if(!form.hidden)form.firstElementChild.firstElementChild.focus()
  }
  $('agentCustom').onsubmit=e=>{
    e.preventDefault()
    const input=e.target.querySelector('input'),name=input.value.trim()
    if(!name||slots.some(s=>s.name.toLowerCase()===name.toLowerCase())){notice.textContent='Gunakan nama agen yang berbeda.';return}
    make(name);opened=name;input.value='';e.target.hidden=true;notice.textContent='';draw()
  }
  $('agentDefault').onclick=()=>{url.value=production;draw()}
  url.oninput=draw
  url.value=localStorage.getItem('nawak.worker')||production
  if(url.value.includes('darkened-flamingo.'))url.value=production
  button.onclick=()=>{draw();panel.showModal()}
  $('agentClose').onclick=()=>panel.close()
  panel.onclose=()=>{opened='';notice.replaceChildren();$('agentCustom').hidden=true;$('agentSettings').open=false}
  window.disconnectProject=async importing=>{
    if(importing){
      for(const s of slots.filter(active))await save(s,{...s.data,project:null})
    }else hidden=true
    slots.forEach(stop);log.replaceChildren();draw()
  }
  window.forgetProjectAgents=async id=>{
    if(!db)return
    const data=await readAll()
    for(const entry of data.filter(o=>o.project===id)){
      const key=prefix+entry.name
      await storage('readwrite',(store,read)=>read(key,prev=>{
        if(prev?.project===id)store.put({...prev,project:null},key)
      }))
    }
    localStorage.setItem('nawak.agents.changed',crypto.randomUUID())
    await sync()
  }
  addEventListener('storage',e=>{if(e.key==='nawak.agents.changed'||e.key===null)sync()})
  addEventListener('pagehide',()=>window.disconnectProject())
  addEventListener('pageshow',()=>{if(hidden){hidden=false;sync()}})
  button.disabled=false;draw();await sync()
}
