(() => {
  const {regions,geoOrthographic,geoPath,geoGraticule10,geoCentroid,geoContains}=LinAtlas
  // 只有正式主页使用线上计数地址，本地演示由预览服务单独配置。
  const visitsEndpoint='https://linwu-visits.pages.dev/visits'
  const cities=[
    {id:'shanghai',name:'Shanghai',loc:[121.474,31.230],offset:[.36,.22],sites:['sjtu','sai']},
    {id:'beijing',name:'Beijing',loc:[116.407,39.904],offset:[-.34,-.31],sites:['pku','thunlp']},
    {id:'tianjin',name:'Tianjin',loc:[117.201,39.084],offset:[.37,-.16],sites:['nankai','robot']},
    {id:'zhengzhou',name:'Zhengzhou',loc:[113.625,34.747],offset:[-.32,.11],sites:['zzfls']},
    {id:'san-diego',name:'San Diego',loc:[-117.161,32.716],offset:[.32,.25],paper:'teachmaster',conference:'ACL 2026',source:urls.acl},
    {id:'san-francisco',name:'San Francisco',loc:[-122.419,37.775],offset:[-.3,-.26],paper:'coevoke',conference:catalogue.coevoke.venue,source:urls.iclr}
  ]
  const siteNames={
    sjtu:'Shanghai Jiao Tong University',sai:'School of Artificial Intelligence · AAIL',
    pku:'Wangxuan Institute · Peking University',thunlp:'THUNLP · Tsinghua University',
  }
  const places=[...education,...experience]
  const root=$('#globe')
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
  const endpoint=local ? root.dataset.visitsApi : location.origin==='https://wuuu-uu.github.io' ? visitsEndpoint : ''
  const landmarks={
    shanghai:`<path d="M3 39h50M8 39V28h5v11m24 0V17l6-4 2 26m-6-17 4-2M47 39V25h3v14"/>
      <path d="M24 2v7m-1 0h2l1 5m-4 0 1-5m-1 11-1 4m5-4 1 4m-4-4v4m2-4v4M20 33l-4 6m7-5-2 5m4-5 2 5m1-6 5 6"/>
      <circle cx="24" cy="17" r="3.6"/><circle cx="24" cy="29" r="5.6"/>
      <path d="M20.6 17h6.8M18.6 29h10.8M34 39V26h-3v5"/>`,
    beijing:`<path d="M28 2v3M26 6h4m-1 0q2 5 12 7H15q10-2 12-7M19 13v3m18-3v3m-16-1q-4 4-9 5h32q-5-1-9-5M17 20v3m22-3v3m-20-1q-5 4-10 5h38q-5-1-10-5M13 27v7m30-7v7m-25-7v7m5-7v7m10-7v7m5-7v7m-12 0v-5h4v5M9 34h38M6 37h16m12 0h16M4 40h48m-30 0 3-6m9 6-3-6M23 17h10m-13 7h16"/>`,
    tianjin:`<circle cx="28" cy="18.5" r="15.2"/><circle cx="28" cy="18.5" r="12.8" stroke-width=".9"/>
      <g stroke-width=".8">${Array.from({length:8},(_,i)=>`<path d="M28 5.7v25.6" transform="rotate(${i*22.5} 28 18.5)"/>`).join('')}</g>
      <circle cx="28" cy="18.5" r="2" fill="currentColor"/>
      <path d="M3 35h50M9 35l19-17 19 17m-29 0 10-17 10 17M6 39h12m3 1h12m4-2h12"/>`,
    zhengzhou:`<path d="M6 40h44M13 40V17l7-4 8 4 8-4 7 4v23M28 17v23M15 15v-5l5-2 5 2v5m6 0v-5l5-2 5 2v5M13 10h14m2 0h14M20 8V3m16 5V3"/>
      ${[20,36].map(x=>`<path fill="currentColor" stroke-width=".65" d="M${x} 1l.8 1.8h2l-1.6 1.3.6 2-1.8-1.2-1.8 1.2.6-2-1.6-1.3h2Z"/><circle cx="${x}" cy="13.8" r="1.5"/>`).join('')}
      <g stroke-width="1.15">${[18,21.5,25,28.5,32,35.5].map(y=>`<path d="M10 ${y}q3 1.4 10 0l8 1 8-1q7 1.4 10 0"/>`).join('')}</g>
      <path d="M19 36v4m18-4v4M20 19v13m16-13v13"/>`,
    'san-diego':`<path d="M3 39h50M6 39V26l6-7 7 7v13m-14-13h15m-12-4v-5h2m-1 22v-8h6v8m-3-8v8M18 26h5m-6-3 8-6M34 8q3 9 13 16H21Q30 17 34 8ZM34 8V2l6 2-6 2m-2 5-4 13m8-13 4 13M24 24v15m20-15v15M22 29h24m-24 3h24M27 26v1m5-1v1m5-1v1m4-1v1M28 39v-4a2 2 0 0 1 4 0v4m4 0v-4a2 2 0 0 1 4 0v4m5-16 5 4v12m-6-10h7"/>`,
    'san-francisco':`<path d="M2 30h52M3 33h50M13 36V7h4v29M39 36V7h4v29M13 10h4m-4 6h4m-4 6h4m-4 5h4m22-17h4m-4 6h4m-4 6h4m-4 5h4"/>
      <path d="M2 25Q9 21 13 9m4 0q11 25 22 0m4 0q4 12 11 16M4 38h10m3 2h12m4-2h9m3 1h7"/>
      <path stroke-width=".95" d="M6 22v8m4-13v13m11-14v14m4-9v9m6-9v9m4-14v14m11-13v13m4-8v8"/>`
  }
  const list=(cities,art=false)=>cities.map(c=>`<button type="button" data-city="${c.id}"${c.paper?' class="conference"':''}>
    ${art?`<svg viewBox="0 0 56 44" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${landmarks[c.id]}</svg>`:''}<span>${c.name}</span></button>`).join('')
  const heading=$('#atlas-heading')
  root.innerHTML=`<div class="atlas-stage">
    <div class="atlas-map">
      <canvas class="atlas-earth" tabindex="0" aria-label="Rotatable globe. Drag to rotate, use arrow keys to turn, or press Home to recenter."></canvas>
      <div class="map-labels">${list(cities)}</div>
    </div>
    <button class="atlas-reset" type="button" aria-label="Recenter the globe on the selected city">
      <svg viewBox="0 0 20 20" class="icon" aria-hidden="true"><path d="M3 4v5h5M3 9a7 7 0 1 1 1.1 5"/></svg>Recenter
    </button>
  </div>
  <div class="atlas-info">
    <div class="city-index">
    <div class="city-group">
      <p id="study-places">Education &amp; research</p>
      <div role="group" aria-labelledby="study-places">${list(cities.filter(c=>c.sites),true)}</div>
    </div>
    <div class="city-group conferences">
      <p id="meeting-places">Conference venues</p>
      <div role="group" aria-labelledby="meeting-places">${list(cities.filter(c=>c.paper),true)}</div>
    </div>
    <span class="city-indicator" aria-hidden="true"></span>
    </div>
    <div class="atlas-place" aria-live="polite" aria-atomic="true"></div>
  </div>
  <div class="visitor-info" hidden>
    <div class="visitor-total"><span>Homepage views</span><strong aria-live="polite">—</strong></div>
    <div class="visitor-feedback">
      <p class="visitor-status" role="status"></p>
      <button type="button" class="visitor-retry" hidden>Retry</button>
    </div>
    <div class="visitor-heading"><label for="visitor-region">Country or region</label><span>Views</span></div>
    <div class="visitor-pick">
      <select id="visitor-region"></select><output for="visitor-region">—</output>
    </div>
    <div class="visitor-ranking" role="group" aria-label="Views by region"></div>
    <div class="visitor-unknown">Unknown region<strong>—</strong></div>
    <p class="visitor-note">Each homepage load counts as a page view. Repeat views are included.</p>
  </div>`
  const earth=$('.atlas-earth')
  const context=earth.getContext('2d')
  const projection=geoOrthographic().precision(.5)
  const path=geoPath(projection,context)
  const grid=geoGraticule10()
  const land={type:'FeatureCollection',features:regions}
  const rad=Math.PI/180
  const pins=[...$$('.map-labels button')]
  let selected=cities[0]
  let [lon,lat]=selected.loc
  let radius,center,ocean,landColor,shade,drag,flight
  let visiting=false

  function indicate(){
    const active=$('.city-index [aria-pressed="true"] span')
    const bounds=$('.city-index').getBoundingClientRect()
    const text=active.getBoundingClientRect()
    Object.assign($('.city-indicator').style,{
      width:text.width+'px',
      transform:`translate(${text.left-bounds.left}px,${text.bottom-bounds.top+4}px)`,
      background:selected.paper?'#a64c17':'#184eb6'
    })
  }

  function detail(city){
    let body
    if(city.paper){
      const data=catalogue[city.paper]
      body=`<div class="conference-detail">
        <a href="#${city.paper}" class="atlas-paper"><img src="assets/papers/thumbs/${city.paper}.webp" alt="${data.alt}"></a>
        <div><a class="venue-link" href="${city.source}" target="_blank" rel="noopener noreferrer">${city.conference}${icon('arrow')}</a>
          <a href="#${city.paper}">${data.title}</a></div></div>`
    } else {
      body=city.sites.map(site=>{
        const record=places.find(item=>item.site===site)
        const logo=`<img src="assets/marks/${record.mark}" alt="">`
        const mark=site==='nankai'?`<a class="atlas-insignia" href="field.html" aria-label="Open Tactic Gallery">${logo}<img src="assets/field-marks/nankai-defense.svg" alt=""></a>`:logo
        return `<div class="atlas-record">${mark}<a href="#at-${site}">${siteNames[site] || record.name}</a><span>${record.dates}</span></div>`
      }).join('')
    }
    $('.atlas-place').innerHTML='<h3>'+city.name+'</h3>'+body
    for(const btn of $$('#globe [data-city]')) btn.setAttribute('aria-pressed',btn.dataset.city===city.id)
    indicate()
  }

  function cartesian([x,y]){
    const c=Math.cos(y*rad)
    return [c*Math.cos(x*rad),c*Math.sin(x*rad),Math.sin(y*rad)]
  }
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
  const unit=v=>Math.max(-1,Math.min(1,v))

  const reportingRegion=code=>['HK','MO','TW'].includes(code)?'CN':code
  const areas=new Map(regions.filter(f=>f.id!=='-99' && reportingRegion(f.id)===f.id).map(f=>[f.id,f]))
  // 缓存的旧底图可能分开存放这些轮廓。合并选区并保留海岸线。
  const china=regions.filter(f=>reportingRegion(f.id)==='CN')
  if(china.length>1)areas.set('CN',{type:'FeatureCollection',features:china})
  const smallParts=china.filter(f=>f.id==='HK'||f.id==='MO').map(f=>geoCentroid(f))
  const picker=$('#visitor-region')
  const ranking=$('.visitor-ranking')
  const retry=$('.visitor-retry')
  const names=new Intl.DisplayNames('en',{type:'region'})
  const regionName=code=>code==='CN'?'China':names.of(code)
  const number=new Intl.NumberFormat('en')
  const summary=root.dataset.visits
  let counts, ranked=[], region=''

  function regionPoint(code){
    return geoCentroid(areas.get(code))
  }

  function selectRegion(code,move=true){
    region=code
    picker.value=code
    $('.visitor-pick output').textContent=code && counts ? number.format(counts[code] || 0) : '—'
    for(const row of ranking.children){
      const active=row.dataset.region===region
      row.setAttribute('aria-pressed',active)
      if(active)ranking.scrollTop=row.offsetTop-(ranking.clientHeight-row.offsetHeight)/2
    }
    if(!visiting || !center)return
    if(move && code)rotateTo(regionPoint(code))
    else draw()
  }

  function showCounts(data,notice){
    counts=data && {}
    for(const [id,n] of Object.entries(data || {})){
      const code=reportingRegion(id)
      counts[code]=(counts[code] || 0)+n
    }
    let total=0, unknown=0
    ranked=[]
    for(const [code,n] of Object.entries(counts || {})){
      total+=n
      if(areas.has(code)) ranked.push({code,n,loc:regionPoint(code)})
      else unknown+=n
    }
    ranked.sort((a,b)=>b.n-a.n || a.code.localeCompare(b.code))
    $('.visitor-total strong').textContent=data?number.format(total):'—'
    $('.visitor-unknown strong').textContent=data?number.format(unknown):'—'
    $('.visitor-status').textContent=notice || (local?'Local preview. ':'')+
      (!total?'No page views recorded yet.':!ranked.length?'No geographic data is available.':'Select a marker or a region to explore.')
    $('.visitor-note').textContent=data?'Counts include repeat views. Only country or region totals are stored.':'Select a country or region on the globe or from the list.'
    ranking.replaceChildren(...ranked.map(({code,n})=>{
      const button=document.createElement('button')
      button.type='button'
      button.dataset.region=code
      button.textContent=regionName(code)
      const amount=document.createElement('strong')
      amount.textContent=number.format(n)
      button.append(amount)
      button.onclick=()=>selectRegion(code)
      return button
    }))
    selectRegion(region || ranked[0]?.code || '')
  }

  async function requestCounts(method){
    const controller=new AbortController()
    const timer=setTimeout(()=>controller.abort(),4000)
    try{
      const response=await fetch(endpoint,{
        method,credentials:'omit',referrerPolicy:'origin',cache:'no-store',signal:controller.signal
      })
      if(!response.ok)throw Error('View counts unavailable: '+response.status)
      const data=await response.json()
      if(!data || Array.isArray(data) || typeof data!=='object' ||
        Object.values(data).some(n=>!Number.isSafeInteger(n) || n<=0))throw Error('Invalid view counts')
      return data
    }finally{
      clearTimeout(timer)
    }
  }

  // 计数响应丢失时，数据库可能已经写入。恢复和手动重试都只读。
  async function readCounts(){
    retry.hidden=true
    showCounts(null,'Loading saved totals…')
    let data
    try{
      data=await requestCounts('GET')
    }catch{
      showCounts(null,navigator.onLine?'Page views are temporarily unavailable.':'You’re offline. Reconnect to load page views.')
      retry.hidden=false
      return
    }
    showCounts(data,'Showing saved totals. This view may not be included.')
  }
  retry.onclick=readCounts

  async function start(){
    if(summary)return showCounts(JSON.parse(summary))
    if(!endpoint)return showCounts(null,'View counting is not enabled on this site.')
    if(!navigator.onLine){
      showCounts(null,'You’re offline. Reconnect to load page views.')
      retry.hidden=false
      return
    }
    showCounts(null,'Loading page views…')
    let data
    try{
      data=await requestCounts('POST')
    }catch{
      return readCounts()
    }
    showCounts(data)
  }

  function drawRegions(camera){
    const c=context
    for(const {code,n} of ranked){
      c.beginPath()
      path(areas.get(code))
      c.fillStyle='rgba(23,72,160,'+(.25+.6*Math.sqrt(n/ranked[0].n))+')'
      c.fill()
    }
    if(region){
      c.beginPath()
      path(areas.get(region))
      c.fillStyle='#1e5fab30'
      c.strokeStyle='#124b91'
      c.lineWidth=1.25
      c.fill()
      c.stroke()
    }
    for(const {code,loc,n} of ranked){
      if(dot(camera,cartesian(loc))<.05)continue
      const [x,y]=projection(loc)
      c.beginPath()
      c.arc(x,y,3+4*Math.sqrt(n/ranked[0].n),0,2*Math.PI)
      c.fillStyle=code===region?'#092e63':'#1554ab'
      c.fill()
      c.lineWidth=1.6
      c.strokeStyle='white'
      c.stroke()
    }
    if(region){
      const loc=regionPoint(region)
      if(dot(camera,cartesian(loc))>0){
        const [x,y]=projection(loc)
        c.beginPath()
        c.arc(x,y,10,0,2*Math.PI)
        c.strokeStyle='#0f3c74'
        c.lineWidth=1.25
        c.stroke()
      }
    }
  }

  function pickRegion(x,y){
    if(Math.hypot(x-center,y-center)>radius)return
    const camera=cartesian([lon,lat])
    let nearest, distance=13
    for(const mark of ranked){
      if(dot(camera,cartesian(mark.loc))<.05)continue
      const [mx,my]=projection(mark.loc)
      const d=Math.hypot(x-mx,y-my)
      if(d<distance){nearest=mark.code;distance=d}
    }
    const point=projection.invert([x,y])
    const code=reportingRegion(nearest || regions.find(f=>geoContains(f,point))?.id)
    if(areas.has(code))selectRegion(code)
    // 旧底图的微小区域在手机上可能不足一个像素，允许触点取整误差。
    else if(smallParts.some(loc=>{
      const [cx,cy]=projection(loc)
      return dot(camera,cartesian(loc))>0 && Math.hypot(cx-x,cy-y)<=1
    }))selectRegion('CN')
  }

  function switchView(next){
    if(visiting===next)return
    visiting=next
    for(const link of heading.children)link.setAttribute('aria-current',link.hash===(next?'#visitors':'#atlas')?'location':'false')
    $('.atlas-info').hidden=next
    $('.map-labels').hidden=next
    $('.visitor-info').hidden=!next
    earth.setAttribute('aria-label',next?'Visitor map. Drag or use arrow keys to rotate, Enter to select the center, Home to recenter.':'Rotatable globe. Drag to rotate, use arrow keys to turn, or press Home to recenter.')
    $('.atlas-reset').setAttribute('aria-label',next?'Recenter the visitor map':'Recenter the globe on the selected city')
    if(next){
      if(!picker.options.length){
        const all=Array.from(areas.keys(),code=>new Option(regionName(code),code))
        picker.replaceChildren(new Option('Explore regions',''),...all.sort((a,b)=>a.text.localeCompare(b.text,'en')))
      }
      selectRegion(region,false)
    }else indicate()
    recenter()
  }
  picker.onchange=()=>selectRegion(picker.value)

  const markers=new Map()
  function draw(){
    if(!center)return
    const c=context, size=center*2
    projection.rotate([-lon,-lat])
    c.clearRect(0,0,size,size)
    c.beginPath()
    c.arc(center,center,radius,0,Math.PI*2)
    c.fillStyle=ocean
    c.fill()
    c.beginPath()
    path(grid)
    c.strokeStyle='#87afd95c'
    c.lineWidth=.7
    c.stroke()
    c.beginPath()
    path(land)
    c.fillStyle=landColor
    c.fill()
    c.lineWidth=.65
    c.strokeStyle='#f9fcffde'
    c.stroke()
    c.beginPath()
    c.arc(center,center,radius,0,Math.PI*2)
    c.fillStyle=shade
    c.fill()
    c.strokeStyle='#628dc358'
    c.lineWidth=1
    c.stroke()
    const camera=cartesian([lon,lat])
    if(visiting)return drawRegions(camera)
    const labels=[]
    markers.clear()
    const points=cities.map(city=>projection(city.loc))
    for(const [i,city] of cities.entries()){
      const pin=pins[i]
      const visible=dot(camera,cartesian(city.loc))>.26
      pin.style.visibility=visible?'visible':'hidden'
      if(!visible)continue
      const [x,y]=points[i]
      const [ox,oy]=city.offset
      const w=pin.offsetWidth,h=pin.offsetHeight
      const left=Math.max(0,Math.min(size-w,x+ox*radius-w/2))
      const desired=y+oy*radius-h/2
      const top=[0,1,-1,2,-2,3,-3].map(k=>Math.max(0,Math.min(size-h,desired+k*h)))
        .find(t=>labels.every(p=>left+w<=p.x || left>=p.right || Math.abs(t-p.y)>=h))
      if(top==null){pin.style.visibility='hidden';continue}
      labels.push({x:left,y:top,right:left+w})
      pin.style.transform='translate('+left+'px,'+top+'px)'
      const color=city.paper?'#9b4918':'#174faa'
      const active=city===selected
      c.strokeStyle=color
      c.globalAlpha=active ? .82 : .48
      c.lineWidth=active?1:.8
      c.beginPath()
      c.moveTo(x,y)
      const anchor=left+w/2,endY=top+h/2+9
      const elbow=anchor+(anchor>x?-1:1)*Math.min(Math.abs(anchor-x)*.6,w*.38)
      // 相邻城市的引线从真实坐标出发，符号沿引线分开，点击范围跟随符号。
      const close=points.some(([u,v],j)=>i!==j && Math.hypot(x-u,y-v)<12 &&
        dot(camera,cartesian(cities[j].loc))>.26)
      const mx=close?x+Math.sign(ox)*7:x
      const my=close?y+Math.sign(oy)*3:y
      markers.set(city,[mx,my])
      c.lineTo(mx,my)
      c.lineTo(elbow,endY)
      c.lineTo(anchor,endY)
      c.stroke()
      c.globalAlpha=1
      c.fillStyle=color
      c.save()
      c.translate(mx,my)
      if(active){
        c.beginPath()
        c.arc(0,0,6.4,0,2*Math.PI)
        c.strokeStyle=color
        c.lineWidth=1
        c.stroke()
      }
      c.beginPath()
      if(city.paper){c.rotate(Math.PI/4);c.rect(-2.7,-2.7,5.4,5.4)}
      else c.arc(0,0,active?3.3:2.1,0,2*Math.PI)
      c.strokeStyle='#fff'
      c.lineWidth=1.6
      c.stroke()
      c.fill()
      c.restore()
    }
  }

  // 球面插值沿最短的大圆弧移动，跨越日期变更线时无需绕行。
  function focus(city){
    if(selected!==city){selected=city;detail(city)}
    rotateTo(city.loc)
  }
  function rotateTo(loc){
    cancelAnimationFrame(flight)
    const a=cartesian([lon,lat]),b=cartesian(loc)
    const angle=Math.acos(unit(dot(a,b)))
    const start=performance.now()
    const duration=motion.matches||angle<.0001||Math.PI-angle<.0001?0:360+angle*230
    function move(now){
      const u=duration?Math.min(1,Math.max(0,(now-start)/duration)):1
      if(u===1) [lon,lat]=loc
      else{
        const t=u*u*(3-2*u)
        const [x,y,z]=a.map((v,i)=>v*Math.sin((1-t)*angle)+b[i]*Math.sin(t*angle))
        lon=Math.atan2(y,x)/rad
        lat=Math.atan2(z,Math.hypot(x,y))/rad
        flight=requestAnimationFrame(move)
      }
      draw()
    }
    if(duration) flight=requestAnimationFrame(move)
    else move(start)
  }
  root.addEventListener('click',e=>{
    const button=e.target.closest('[data-city]')
    if(button) focus(cities.find(c=>c.id===button.dataset.city))
  })
  function recenter(){
    rotateTo(visiting?(region?regionPoint(region):[112,25]):selected.loc)
  }
  $('.atlas-reset').onclick=recenter
  const clampLat=n=>Math.max(-89,Math.min(89,n))
  earth.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    cancelAnimationFrame(flight)
    earth.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,lon,lat}
  }
  earth.onpointermove=e=>{
    if(!drag||!e.isPrimary)return
    lon=drag.lon-(e.clientX-drag.x)*76/radius
    lat=clampLat(drag.lat+(e.clientY-drag.y)*76/radius)
    cancelAnimationFrame(flight)
    flight=requestAnimationFrame(draw)
  }
  earth.onpointerup=e=>{
    if(!drag||!e.isPrimary||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)return
    const rect=earth.getBoundingClientRect()
    if(visiting)return pickRegion(e.clientX-rect.left,e.clientY-rect.top)
    let nearest, best=12
    for(const [city,[x,y]] of markers){
      const distance=Math.hypot(e.clientX-rect.left-x,e.clientY-rect.top-y)
      if(distance<best){nearest=city;best=distance}
    }
    if(nearest)focus(nearest)
  }
  earth.onlostpointercapture=()=>{drag=null}
  earth.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    const direction={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key]
    if(e.key==='Home'){e.preventDefault();recenter();return}
    if(visiting && e.key==='Enter'){e.preventDefault();pickRegion(center,center);return}
    if(!direction)return
    e.preventDefault()
    cancelAnimationFrame(flight)
    lon+=direction[0]
    lat=clampLat(lat+direction[1])
    draw()
  }
  new ResizeObserver(()=>{
    const size=earth.clientWidth
    const pixels=Math.round(size*Math.min(2,devicePixelRatio))
    earth.width=earth.height=pixels
    context.scale(pixels/size,pixels/size)
    context.lineJoin='round'
    center=size/2
    radius=center-3
    projection.translate([center,center]).scale(radius)
    ocean=context.createRadialGradient(center*.65,center*.4,0,center,center,radius)
    ocean.addColorStop(0,'#fff')
    ocean.addColorStop(.7,'#f2f8ff')
    ocean.addColorStop(1,'#dbeafc')
    landColor=context.createLinearGradient(0,0,size,size)
    landColor.addColorStop(0,'#bad7f9')
    landColor.addColorStop(1,'#81b1e9')
    shade=context.createRadialGradient(center*.75,center*.6,0,center,center,radius)
    shade.addColorStop(.7,'#184eb600')
    shade.addColorStop(1,'#2050a51f')
    draw()
  }).observe(earth)
  new ResizeObserver(()=>{if(!visiting)indicate()}).observe($('.city-index'))
  detail(selected)
  document.fonts.ready.then(()=>{if(!visiting)indicate();draw()})
  const syncView=()=>switchView(location.hash==='#visitors')
  window.addEventListener('hashchange',syncView)
  syncView()
  // WebKit 刷新时可能在论文排版完成前恢复滚动位置。
  window.addEventListener('pageshow',event=>{
    if(event.persisted || !['#atlas','#visitors'].includes(location.hash))return
    requestAnimationFrame(()=>{
      const box=heading.getBoundingClientRect()
      if(box.top<$('.site-top').offsetHeight || box.bottom>innerHeight)$('#atlas').scrollIntoView()
    })
  },{once:true})
  if(document.prerendering)document.addEventListener('prerenderingchange',start,{once:true})
  else start()
})()
