const clamp = n => Math.max(0, Math.min(1, n))
function smooth(a, b, t) {
  const v = clamp((t-a)/(b-a))
  return v*v*(3-2*v)
}

function surface(canvas) {
  const ratio = Math.min(2, Math.max(canvas.id==='contours' ? 1.5 : 1,devicePixelRatio))
  const w = canvas.clientWidth, h = canvas.clientHeight
  canvas.width = Math.round(w*ratio)
  canvas.height = Math.round(h*ratio)
  const ctx = canvas.getContext('2d')
  ctx.scale(ratio, ratio)
  return { ctx, w, h }
}

// 在连续的山坡上叠加不同尺度的起伏，让山脊有分岔和鞍部。
function relief(w, h) {
  let seed = 967
  const grid = new Float32Array(256*256)
  for(let i=0;i<grid.length;i++){
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    grid[i] = seed / 2147483648 - 1
  }
  const mix = (a,b,t) => a+(b-a)*t
  function noise(x,y) {
    const i=Math.floor(x), j=Math.floor(y)
    const u=smooth(0,1,x-i), v=smooth(0,1,y-j)
    const n=(j+96)*256+i+96
    return mix(mix(grid[n],grid[n+1],u),mix(grid[n+256],grid[n+257],u),v)
  }
  const size=Math.sqrt(w*h)
  const hill = (x,y) => Math.exp(-x*x-y*y)
  return (px,py) => {
    const u=px/size, v=py/size
    const x=px/w + (.063*noise(5*u+3,4*v+7)+.019*noise(10*u,13*v+6))*size/w
    const y=py/h + (.079*noise(4*u+7,5*v+4)+.021*noise(11*u,10*v))*size/h
    const ridge = 1.17*hill((x-.14)/.21,(y-.06+.44*x)/.22)
      + .96*hill((x-.39)/.18,(y-.23+.47*(x-.4))/.26)
      + 1.21*hill((x-.92)/.21,(y-.79+.56*(x-.89))/.29)
      + .94*hill((x-.93)/.23,(y-.02-.6*(x-.89))/.21)
      - .90*hill((x-.18)/.31,(y-.84-.55*(x-.2))/.25)
      - .73*hill((x-.62)/.11,(y-.04)/.24)
      + .67*hill((x-.47)/.22,(y-.96)/.16)
    return ridge + .14*noise(5*u+2,6*v+9) + .066*noise(11*u,10*v+2)
      + .027*noise(19*u+1,23*v) + .010*noise(46*u+8,42*v)
  }
}

// Marching squares 在每个网格单元的边上插值。四边都有交点时，按中心高度决定连接方向。
function drawTerrain({ctx,w,h}) {
  if(!w || !h) return
  const elevation = relief(w,h)
  const pitch = Math.max(2.6, Math.sqrt(w*h)/316)
  const cols=Math.ceil(w/pitch)+1, rows=Math.ceil(h/pitch)+1
  const heights=new Float32Array(cols*rows)
  const density=Math.min(26, Math.max(11,Math.sqrt(w*h)/54))
  for(let y=0;y<rows;y++) for(let x=0;x<cols;x++) {
    heights[y*cols+x]=elevation(x*pitch,y*pitch)*density
  }
  const minor = new Path2D(), major = new Path2D()
  const points = new Float64Array(8)
  for(let j=0;j<rows-1;j++) for(let i=0;i<cols-1;i++) {
    const at=j*cols+i, x=i*pitch, y=j*pitch
    const a=heights[at], b=heights[at+1], c=heights[at+1+cols], d=heights[at+cols]
    const high=Math.max(a,b,c,d)
    for(let t=Math.floor(Math.min(a,b,c,d))+1;t<=high;t++){
      let k=0
      if((a<t)!==(b<t)){points[k++]=x+pitch*(t-a)/(b-a);points[k++]=y}
      if((b<t)!==(c<t)){points[k++]=x+pitch;points[k++]=y+pitch*(t-b)/(c-b)}
      if((d<t)!==(c<t)){points[k++]=x+pitch*(t-d)/(c-d);points[k++]=y+pitch}
      if((a<t)!==(d<t)){points[k++]=x;points[k++]=y+pitch*(t-a)/(d-a)}
      const line = t%5 ? minor : major
      const swap = k===8 && ((a<t)!==(a+b+c+d<4*t))
      line.moveTo(points[0],points[1])
      line.lineTo(points[swap?6:2],points[swap?7:3])
      if(k===8){
        line.moveTo(points[4],points[5])
        line.lineTo(points[swap?2:6],points[swap?3:7])
      }
    }
  }
  ctx.lineCap='round'
  ctx.lineWidth=.72
  ctx.strokeStyle='rgba(255,255,255,.43)'
  ctx.stroke(minor)
  ctx.lineWidth=1.12
  ctx.strokeStyle='rgba(255,255,255,.68)'
  ctx.stroke(major)
}


if ($('.seam')) {
  const link=$('.seam')
  const target=new URL(link.href)
  let scene, ready=false, active=false
  function prepare(){
    if(scene||motion.matches) return
    scene=document.createElement('iframe')
    scene.setAttribute('aria-hidden','true')
    scene.tabIndex=-1
    scene.style.cssText='position:fixed;inset:0;width:100%;height:100%;opacity:0;pointer-events:none;border:0;z-index:100;will-change:opacity'
    scene.src=target.href+'#assemble'
    document.body.append(scene)
  }
  function play(){
    scene.style.opacity=1
    scene.style.pointerEvents='auto'
    scene.contentWindow.postMessage('assemble','*')
  }
  function restore(){
    scene?.remove()
    scene=null
    ready=active=false
  }
  addEventListener('message',event=>{
    if(!scene || event.source!==scene.contentWindow) return
    if(event.data==='prepared'){
      ready=true
      if(active) play()
    } else if(event.data==='settled' && active){
      location.assign(target.href+'#settled')
    }
  })
  const vicinity=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting) prepare()
  },{rootMargin:'440px'})
  vicinity.observe(link)
  document.addEventListener('click',event=>{
    if(!event.target.closest('.seam,.atlas-insignia')) return
    if(event.button||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||motion.matches) return
    event.preventDefault()
    if(active)return
    active=true
    prepare()
    if(ready)play()
  })
  addEventListener('pageshow',event=>{if(event.persisted) restore()})
}

if ($('#contours')) {
  const canvas=$('#contours')
  let repaint, lastWidth=canvas.clientWidth, lastHeight=canvas.clientHeight
  const observer=new ResizeObserver(() => {
    if(lastWidth===canvas.clientWidth && lastHeight===canvas.clientHeight) return
    lastWidth=canvas.clientWidth
    lastHeight=canvas.clientHeight
    cancelAnimationFrame(repaint)
    repaint=requestAnimationFrame(()=>drawTerrain(surface(canvas)))
  })
  observer.observe(canvas)
  drawTerrain(surface(canvas))
  if(entering) prepareEntry()
}


// 由当前窗口的真实地形、人像与排版取样。每个格子只负责一段飞行，
// 抵达后露出对应位置的原始网页，最终画质与采样网格无关。
function sampleCover(cols,rows,source) {
  const tile=document.createElement('canvas')
  tile.width=cols
  tile.height=rows
  const ctx=tile.getContext('2d',{willReadFrequently:true})
  const w=innerWidth,h=innerHeight
  ctx.imageSmoothingQuality='high'
  ctx.fillStyle='#000'
  ctx.fillRect(0,0,cols,rows)
  ctx.drawImage($('#contours'),0,0,cols,rows)
  ctx.scale(cols/w,rows/h)
  const img=$('#silhouette')
  const box=img.getBoundingClientRect()
  ctx.globalCompositeOperation='screen'
  ctx.drawImage(source,box.left,box.top,box.width,box.height)
  ctx.fillStyle='#f8f8f5'
  for(const el of $$('#masthead span,#action,.return')) {
    const style=getComputedStyle(el)
    const rect=el.getBoundingClientRect()
    ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily
    ctx.letterSpacing=style.letterSpacing
    const metrics=ctx.measureText(el.textContent)
    const y=rect.top+(rect.height+metrics.fontBoundingBoxAscent-metrics.fontBoundingBoxDescent)/2
    ctx.fillText(el.textContent,rect.left,y,rect.width)
  }
  return ctx.getImageData(0,0,cols,rows).data
}

function drift(canvas,source) {
  const cols=Math.ceil(innerWidth/(innerWidth<700?4:7))
  const rows=Math.ceil(innerHeight/(innerWidth<700?4:7))
  canvas.width=cols
  canvas.height=rows
  const ctx=canvas.getContext('2d')
  const colors=sampleCover(cols,rows,source)
  const curtain=ctx.createImageData(cols,rows)
  const pixels=new Uint32Array(curtain.data.buffer)
  const palette=new Uint32Array(colors.buffer)
  let seed=163, cleared=false
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const particles=[]
  for(let y=0;y<rows;y++){
    const v=y/rows, flow=Math.sin(v*17)*.026+Math.sin(v*41)*.014
    for(let x=0;x<cols;x++){
      const u=x/cols
      const delay=random()
      const end=.35+u*.42+flow+delay*.116+(random()<.065?random()*.145:0)
      particles.push({
        x,y, index:y*cols+x, onset:.195*u+flow*.66+.032+random()*.054,
        end, start:.04+.13*u+random()*.06, lift:(.095*Math.sin(u*8+v*14)+.059*(random()-.5))*rows,
        wave:Math.sin(v*28+u*9)*rows*.032, distance:x+cols*(.05+random()*.1),
        glint:random()<.125
      })
    }
  }
  return t=>{
    if(t>=.323 && !cleared) {
      document.body.classList.remove('assembling')
      cleared=true
    }
    // 逐格写入同一块 RGBA 像素缓冲，每帧仅提交一次画布。
    const shade=Math.round(smooth(0,.28,t)*.76*255)<<24
    for(const p of particles) pixels[p.index]=t<p.onset?shade:t<p.end?0xff000000:0
    for(const p of particles){
      if(t<=p.start || t>=p.end) continue
      const u=1-(t-p.start)/(p.end-p.start)
      const q=u*u
      const x=Math.round(p.x-p.distance*q)
      if(x<0)continue
      const y=Math.round(p.y+q*p.lift+p.wave*u*(1-u)*3)
      if(y<0||y>=rows)continue
      const head=y*cols+x
      const end=head-Math.min(x,Math.floor(u*5))
      const color=palette[p.index]
      for(let i=end;i<=head;i++)pixels[i]=color
      if(p.glint){
        const a=.59*u
        for(let k=0;k<3;k++){
          const index=head*4+k
          curtain.data[index]+=(248-curtain.data[index])*a
        }
      }
    }
    ctx.putImageData(curtain,0,0)
  }
}

async function prepareEntry(){
  const sand=document.createElement('canvas')
  sand.id='sand'
  document.body.append(sand)
  const sample=new Image()
  sample.src=grainSource
  await sample.decode()
  await Promise.all([...document.querySelectorAll('#cover img')].map(img=>img.decode()))
  await document.fonts.ready
  let paint=drift(sand,sample)
  let started=false
  addEventListener('resize',()=>{if(!started)paint=drift(sand,sample)})
  addEventListener('message',event=>{
    if(event.source!==parent||event.data!=='assemble'||started)return
    started=true
    const begin=performance.now()
    function tick(now){
      const t=motion.matches?1:clamp((now-begin)/2210)
      paint(t)
      if(t<1)requestAnimationFrame(tick)
      else{
        sand.remove()
        parent.postMessage('settled','*')
      }
    }
    requestAnimationFrame(tick)
  })
  parent.postMessage('prepared','*')
}
