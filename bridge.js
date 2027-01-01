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
  const revisions = new WeakMap()
  function inspect(a,i) {
    const saved=states[offset+i]
    if(!revisions.has(saved)) revisions.set(saved,crypto.randomUUID())
    return {slide:i+1,name:names[i],revision:revisions.get(saved),width:1080,height:H(),background:a.backgroundColor,
      layers:a.getObjects().map((o,layer)=>({layer,type:o.type,text:o.text,font_size:o.fontSize,
        locked:!o.selectable,visible:o.visible,color:o.fill||o.stroke,x:o.left,y:o.top,origin:[o.originX,o.originY],
        width:o.getScaledWidth(),height:o.getScaledHeight(),angle:o.angle,opacity:o.opacity}))}
  }
  function execute(q){
    if(busy || !c || obj()?.isEditing || drag || c._currentTransform || document.activeElement.matches('input,textarea'))
      throw Error('Editor busy')
    const i=q.slide-1,a=boards[i]
    if(!a) throw Error('Slide must be 1..6')
    if(q.op==='read') return inspect(a,i)
    if(q.op==='focus'){select(i);focusSlide();return names[i]}
    if(q.op==='png'){
      const out=document.createElement('canvas')
      out.width=q.full?1080:540
      out.height=q.full?H():H()/2
      const ctx=out.getContext('2d')
      ctx.scale(out.width/1080,out.width/1080)
      ctx.fillStyle=a.backgroundColor
      ctx.fillRect(0,0,1080,H())
      for(const layer of a.getObjects()) layer.render(ctx)
      return out.toDataURL().split(',')[1]
    }
    if(q.op!=='edit'||q.revision!==inspect(a,i).revision) throw Error('Stale revision. Inspect again.')
    if(q.background!==null&&!/^#[a-f0-9]{6}$/i.test(q.background)) throw Error('Invalid background')
    const used=new Set()
    const plan=q.changes.map(e=>{
      const o=a.item(e.layer)
      if(!o||!o.selectable||used.has(o)) throw Error('Missing, locked or duplicate layer')
      used.add(o)
      if((e.text!==undefined||e.font_size!==undefined)&&o.text===undefined) throw Error('Not text')
      if(e.color&&o.type==='image') throw Error('Cannot recolor photo')
      if(e.scale&&Math.max(o.getScaledWidth(),o.getScaledHeight())*e.scale>5000) throw Error('Too large')
      return [o,e]
    })
    select(i);a.discardActiveObject()
    if(q.background)a.backgroundColor=q.background
    for(const [o,e] of plan){
      for(const [key,prop] of Object.entries({text:'text',font_size:'fontSize',x:'left',y:'top',angle:'angle',opacity:'opacity'}))
        if(e[key]!==undefined)o.set(prop,e[key])
      if(e.color)o.set(o.fill?'fill':'stroke',e.color)
      if(e.scale)o.set({scaleX:o.scaleX*e.scale,scaleY:o.scaleY*e.scale})
      if(e.center_x){o.left+=540-o.getCenterPoint().x;if(o.text!==undefined)o.set('textAlign','center')}
      o.setCoords()
    }
    commit();notify('MCP · '+names[i]+' diperbarui')
    return inspect(a,i)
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
        try{result={id:q.id,value:execute(q)}}catch(err){result={id:q.id,error:err.message}}
        await post('result',result)
      }
      setTimeout(()=>poll(id),350)
    }catch(err){if(token===id){off();notify(err.message)}}
  }
  button.onclick=async()=>{
    if(token){post('disconnect').catch(()=>{});off();return}
    if(!confirm('Izinkan agen MCP lokal membaca, mengubah dan mengekspor slide pada format aktif hingga koneksi diputus?'))return
    try{token=(await post('connect')).token;button.textContent='Putus MCP';button.className='blue';poll(token)}
    catch(err){notify(err.message)}
  }
})()
