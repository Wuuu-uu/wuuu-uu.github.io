const page = document.body
const viewer = $('#viewer')
const stage = $('#stage')
const frames = $('#frames')
const ease = 'cubic-bezier(.17,.83,.2,1)'
const single = {frames:[portrait]}
let album, shot = 0
const entering = location.hash==='#assemble' && window!==parent
const arrived = location.hash==='#settled'
if(entering) page.classList.add('assembling')
if(arrived) {
  const address=new URL(location.href)
  address.hash=''
  history.replaceState(null,'',address)
}

function animate(node, frames, duration, delay=0, easing=ease) {
  if (motion.matches) return
  return node.animate(frames, {duration,delay,fill:'backwards',easing})
}

function windowFor(frame, small=false) {
  const box = document.createElement('span')
  box.className = 'window'
  box.style.aspectRatio = frame.ratio
  const img = new Image()
  img.alt = frame.alt
  img.src = small && frame.thumb ? frame.thumb : frame.src
  box.append(img)
  return box
}

for(const frame of albums[0].frames.slice(0,3)) $('.miniatures').append(windowFor(frame,true))
$('.portrait').onclick=event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return
  event.preventDefault()
  history.pushState({large:true},'','#portrait')
  album=single
  openFrame(0)
}
for(const item of albums) {
  const link=document.createElement('a')
  link.href='#'+item.id
  link.textContent=item.title
  if(item.event) link.setAttribute('aria-label',item.event+' · '+item.title)
  $('#series').append(link)
}
for(const date of $$('.events time')){
  const series=albums.find(item=>item.id===date.dateTime)
  if(!series) continue
  const link=document.createElement('a')
  link.className='event-photos'
  link.href='#'+series.id
  link.innerHTML='View photos'+icon('forward')
  link.setAttribute('aria-label','View photos from '+series.event+' · '+series.title)
  date.parentElement.append(link)
}

// 浏览器前进、后退和页面内返回都使用进入影集前的滚动位置。
let eventOrigin
for(const link of $$('.event-photos')){
  link.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey) return
    event.preventDefault()
    eventOrigin=link
    history.replaceState({eventTop:scrollY},'',location.href)
    history.pushState({fromEvent:true},'',link.hash)
    route()
  })
}
function toCover(){
  if(history.state?.fromEvent) history.back()
  else location.hash=''
}
$('.to-cover').onclick=event=>{
  if(!history.state?.fromEvent||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey) return
  event.preventDefault()
  toCover()
}
for(const link of $$('.scroll-cue,.up-cover')) link.onclick=event=>{
  event.preventDefault()
  history.replaceState(null,'',location.href)
  const target=$(link.hash)
  target.tabIndex=-1
  target.focus({preventScroll:true})
  target.scrollIntoView({behavior:motion.matches?'instant':'smooth'})
}

function overview(series) {
  album=series
  for(const link of $('#series').children) link.hidden=link.hash==='#'+series.id
  const heading=$('#series-title')
  heading.textContent=album.event || album.title
  if(album.event){
    const date=document.createElement('time')
    date.dateTime=album.id
    date.textContent=album.title
    heading.append(date)
  }
  frames.replaceChildren(...album.frames.map((frame,i)=>{
    const button=document.createElement('button')
    button.className='frame'
    button.type='button'
    button.setAttribute('aria-label','Open photograph '+(i+1)+'. '+frame.alt)
    button.append(windowFor(frame,true))
    const full=new Image()
    full.decoding='async'
    const prepare=()=>{
      if(!full.src) {
        full.src=frame.src
        full.decode()
      }
    }
    button.onpointerenter=button.onfocus=button.onpointerdown=prepare
    button.onclick=()=>{
      history.pushState({...history.state,large:true},'','#'+album.id+'/'+frame.id)
      openFrame(i)
    }
    return button
  }))
  for(const [i,node] of [...frames.children].entries()) {
    animate(node,[{transform:'translateX(-8vw)',opacity:0},{transform:'none',opacity:1}],570,i*55)
  }
}

// 每次切换只保留当前画面的动画，快速翻页时及时移除旧残影。
let closing=false
let zoomed=false
let drag
function stopViewerMotion(){
  for(const anim of viewer.getAnimations({subtree:true})) anim.cancel()
  stage.querySelectorAll('.echo').forEach(node=>node.remove())
}
function echo(source,start,end,duration){
  if(motion.matches) return
  const count=innerWidth<640 ? 1 : 3
  for(let i=1;i<=count;i++) {
    const ghost=source.cloneNode(true)
    ghost.removeAttribute('id')
    ghost.classList.add('echo')
    ghost.setAttribute('aria-hidden','true')
    source.before(ghost)
    const offset = i*3.3
    const animation=animate(ghost,[
      {transform:start,opacity:0},
      {transform:'translateX(-'+offset+'vw) '+end+' scaleX('+(1+i*.06)+')',opacity:.25/i,offset:.56},
      {transform:end,opacity:0}
    ],duration+40*i,0,'cubic-bezier(.42,.06,.23,1)')
    animation.onfinish=()=>ghost.remove()
  }
}

function fit() {
  const frame=album.frames[shot]
  const w=stage.clientWidth,h=stage.clientHeight
  const margin=Math.min(h*.14,$('.viewer-bar').offsetHeight)
  const width=Math.min(w,(h-margin*2)*frame.ratio)
  const height=width/frame.ratio
  const img=stage.lastElementChild
  Object.assign(img.style,{width:width+'px', height:height+'px', left:(w-width)/2+'px', top:(h-height)/2+'px'})
  zoom(false)
}

function fromTile() {
  const tile=album===single ? $('#silhouette') : frames.children[shot].firstElementChild
  const box=tile.getBoundingClientRect()
  if(album!==single && (box.top<0 || box.bottom>innerHeight)) tile.scrollIntoView({block:'center',behavior:'instant'})
  const start=tile.getBoundingClientRect(), end=stage.lastElementChild.getBoundingClientRect()
  return 'translate('+(start.left-end.left)+'px,'+(start.top-end.top)+'px) scale('+start.width/end.width+')'
}
function showFrame(index,step) {
  stopViewerMotion()
  shot=index
  const frame=album.frames[index]
  const box=windowFor(frame)
  if(frame===portrait) box.style.background='transparent'
  if(frame.thumb) {
    const preview=windowFor(frame,true).firstElementChild
    const full=box.firstElementChild
    preview.alt=''
    box.prepend(preview)
    full.onload=()=>preview.remove()
  }
  stage.replaceChildren(box)
  fit()
  const counter=document.createElement('span')
  counter.textContent=(index+1)+' / '+album.frames.length
  $('#caption').replaceChildren(counter)
  $('.viewer-nav').hidden=album.frames.length===1
  $('#back span:last-child').textContent=album===single?'Tactic Gallery':'Overview'
  const start=step ? 'translateX('+(step*23)+'vw)' : fromTile()
  const duration=step ? 490 : 770
  echo(box,start,'translateX(0)',duration)
  animate(box,[{transform:start,opacity:step ? .24 : 1},{transform:'none',opacity:1}],duration,0,step?ease:'cubic-bezier(.44,.04,.12,1)')
  if(!step) {
    animate($('.blackout'),[{opacity:0},{opacity:1}],530)
    for(const nav of $$('.viewer-bar,.viewer-nav')) animate(nav,[{opacity:0},{opacity:1}],360,310)
  }
  if(frame.thumb) {
    const next=new Image()
    next.fetchPriority='low'
    next.src=album.frames[(index+1)%album.frames.length].src
  }
}
function openFrame(i){
  closing=false
  if(!viewer.open) viewer.showModal()
  for(const node of frames.children) node.getAnimations().forEach(anim=>anim.finish())
  showFrame(i,0)
  $('#back').focus({preventScroll:true})
}
function moveFrame(step){
  if(closing || album.frames.length<2) return
  const n=album.frames.length
  const next=(shot+step+n)%n
  history.replaceState(history.state,'','#'+album.id+'/'+album.frames[next].id)
  showFrame(next,step)
}
function finishClose(){
  stopViewerMotion()
  viewer.close()
  stage.replaceChildren()
  closing=false
  const target=(album===single ? $('.portrait') : frames.children[shot])
  target.focus({preventScroll:true})
}
function retreat(){
  if(closing) return
  closing=true
  stopViewerMotion()
  zoom(false)
  const end=fromTile()
  if(motion.matches) return finishClose()
  animate($('.blackout'),[{opacity:1},{opacity:0}],500)
  for(const nav of $$('.viewer-bar,.viewer-nav')) animate(nav,[{opacity:1},{opacity:0}],500)
  const last=animate(stage.lastElementChild,[{transform:'none'},{transform:end}],500)
  last.onfinish=finishClose
}
function closeFrame() {
  if(closing) return
  if(history.state?.large) history.back()
  else {
    history.replaceState(null,'',album===single?'#':'#'+album.id)
    retreat()
  }
}

let panX=0,panY=0
function pan(x,y){
  const image=stage.lastElementChild
  const limit=(v,size)=>Math.max(-Math.max(0,size),Math.min(v,Math.max(0,size)))
  panX=limit(x,image.offsetWidth-stage.clientWidth/2)
  panY=limit(y,image.offsetHeight-stage.clientHeight/2)
  image.style.transform='translate('+panX+'px,'+panY+'px) scale(2)'
}
function zoom(on,x=stage.clientWidth/2,y=stage.clientHeight/2){
  zoomed=on
  stage.classList.toggle('zoomed',on)
  $('#enlarge').innerHTML=icon(on?'minus':'zoom')
  $('#enlarge').setAttribute('aria-label',on?'Zoom out':'Zoom in')
  const image=stage.lastElementChild
  image.style.transformOrigin=on?'center':'0 0'
  if(on) pan((stage.clientWidth/2-x)*2,(stage.clientHeight/2-y)*2)
  else image.style.transform=''
}
function toggleZoom(x,y){
  if(closing) return
  stopViewerMotion()
  zoom(!zoomed,x,y)
}
$('#enlarge').onclick=()=>toggleZoom()
$('#next').onclick=()=>moveFrame(1)
$('#prev').onclick=()=>moveFrame(-1)
$('#back').onclick=closeFrame
viewer.oncancel=event=>{event.preventDefault();closeFrame()}
stage.onpointerdown=event=>{
  if(!event.isPrimary || event.button!==0 || closing) return
  stage.setPointerCapture(event.pointerId)
  drag={x:event.clientX,y:event.clientY,panX,panY}
}
stage.onpointermove=event=>{
  if(drag && zoomed && event.isPrimary) pan(drag.panX+event.clientX-drag.x,drag.panY+event.clientY-drag.y)
}
stage.onpointercancel=()=>{drag=null}
stage.onpointerup=event=>{
  if(!drag || !event.isPrimary) return
  const dx=event.clientX-drag.x,dy=event.clientY-drag.y
  drag=null
  if(Math.hypot(dx,dy)<8) toggleZoom(event.clientX,event.clientY)
  else if(!zoomed && Math.abs(dx)>Math.max(40,1.25*Math.abs(dy))) moveFrame(-Math.sign(dx))
}
window.addEventListener('resize',()=>{
  if(viewer.open && !closing){stopViewerMotion();fit()}
})


function changeDate(step){
  if(albums.length>1) navigateSeries(albums[(albums.indexOf(album)+step+albums.length)%albums.length].id)
}
function navigateSeries(id){
  if(!history.state?.fromEvent) { location.hash=id; return }
  history.replaceState(history.state,'','#'+id)
  route()
}
$('#series').onclick=event=>{
  const link=event.target.closest('a')
  if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
  event.preventDefault()
  navigateSeries(link.hash.slice(1))
}
document.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.metaKey||event.altKey) return
  if(event.key==='Escape' && !viewer.open && page.dataset.scene==='index') toCover()
  if(event.key==='ArrowLeft'||event.key==='ArrowRight') {
    const step=event.key==='ArrowRight'?1:-1
    event.preventDefault()
    if(viewer.open) moveFrame(step)
    else if(page.dataset.scene==='index') {
      const current=[...frames.children].indexOf(document.activeElement)
      if(current<0) changeDate(step)
      else frames.children[(current+step+frames.children.length)%frames.children.length].focus()
    }
  }
  if(viewer.open && ['+','=','-'].includes(event.key) && !closing) {
    stopViewerMotion()
    zoom(event.key!=='-')
  }
})
let touch
$('#index').addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
$('#index').addEventListener('touchend',e=>{
  if(!touch) return
  const dx=touch.clientX-e.changedTouches[0].clientX,dy=touch.clientY-e.changedTouches[0].clientY
  touch=null
  if(Math.abs(dx)>Math.max(50,Math.abs(dy)*1.5))changeDate(Math.sign(dx))
},{passive:true})

const subject=$('#silhouette')
function enterCover(){
  if(motion.matches) return
  const duration=910
  echo(subject,'translateX(-40%)','translateX(0)',duration)
  animate(subject,[
    {transform:'translateX(-46%) scaleX(1.24)',opacity:0},
    {transform:'translateX(-2%) scaleX(1.02)',opacity:.96,offset:.67},
    {transform:'none',opacity:1}
  ],duration,0,'cubic-bezier(.31,.56,.17,1)')
  animate($('#cover .bar'),[{opacity:0},{opacity:1}],600)
  $$('#masthead span,#open-album').forEach((el,i)=>{
    animate(el,[{transform:'translateX(-45px)',opacity:0},{transform:'none',opacity:1}],650,270+i*90)
  })
}

function route(first=false) {
  const [id,picture]=location.hash.slice(1).split('/')
  const series=id==='photos'?albums[0]:albums.find(item=>item.id===id)
  const index=series?.frames.findIndex(item=>item.id===picture)??-1
  if(viewer.open && ((series===album && index===-1) || (album===single && !id))) return retreat()
  if(viewer.open) finishClose()
  page.dataset.scene=series?'index':'cover'
  $('#index').hidden=!series
  $('#cover').hidden=!!series
  $('#activities').hidden=!!series
  if(series){
    scrollTo(0,0)
    overview(series)
    if(index>=0) openFrame(index)
    else if(!first) frames.firstElementChild.focus({preventScroll:true})
  } else if(id==='portrait') {
    album=single
    openFrame(0)
  } else if(!first && history.state?.eventTop!=null) {
    scrollTo(0,history.state.eventTop)
    eventOrigin?.focus({preventScroll:true})
  } else {
    if(!first || (!entering && !arrived)) enterCover()
    if(!first) $('#open-album').focus({preventScroll:true})
  }
}
window.addEventListener('hashchange',()=>route())
route(true)
