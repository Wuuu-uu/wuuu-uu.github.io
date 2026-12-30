(() => {
  const {regions,geoOrthographic,geoPath,geoGraticule10}=LinAtlas
  const cities=[
    {id:'shanghai',name:'Shanghai',loc:[121.474,31.230],offset:[.36,.22],sites:['sjtu','sai']},
    {id:'beijing',name:'Beijing',loc:[116.407,39.904],offset:[-.34,-.31],sites:['pku','thunlp']},
    {id:'tianjin',name:'Tianjin',loc:[117.201,39.084],offset:[.37,-.16],sites:['nankai','robot']},
    {id:'zhengzhou',name:'Zhengzhou',loc:[113.625,34.747],offset:[-.32,.11],sites:['zzfls']},
    {id:'san-diego',name:'San Diego',loc:[-117.161,32.716],offset:[.32,.25],paper:'teachmaster',conference:'ACL 2026',source:urls.acl},
    {id:'san-francisco',name:'San Francisco',loc:[-122.419,37.775],offset:[-.3,-.26],paper:'coevoke',conference:'ICLR 2027',source:'https://iclr.cc/Conferences/2027'}
  ]
  const siteNames={
    sjtu:'Shanghai Jiao Tong University',sai:'School of Artificial Intelligence · AAIL',
    pku:'Wangxuan Institute · Peking University',thunlp:'THUNLP · Tsinghua University',
    nankai:'Nankai University',robot:'Institute of Robotics and Information Automation',
    zzfls:'Zhengzhou Foreign Language School'
  }
  const places=[...education,...experience]
  const root=$('#globe')
  const list=cities=>cities.map(c=>`<button type="button" data-city="${c.id}">${c.name}</button>`).join('')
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
    <div class="city-group">
      <p id="study-places">Education &amp; research</p>
      <div role="group" aria-labelledby="study-places">${list(cities.filter(c=>c.sites))}</div>
    </div>
    <div class="city-group conferences">
      <p id="meeting-places">Conference venues</p>
      <div role="group" aria-labelledby="meeting-places">${list(cities.filter(c=>c.paper))}</div>
    </div>
    <div class="atlas-place" aria-live="polite" aria-atomic="true"></div>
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
        return `<div class="atlas-record">${mark}<a href="#at-${site}">${siteNames[site]}</a><span>${record.dates}</span></div>`
      }).join('')
    }
    $('.atlas-place').innerHTML='<h3>'+city.name+'</h3>'+body
    for(const btn of $$('#globe [data-city]')) btn.setAttribute('aria-pressed',btn.dataset.city===city.id)
  }

  function cartesian([x,y]){
    const c=Math.cos(y*rad)
    return [c*Math.cos(x*rad),c*Math.sin(x*rad),Math.sin(y*rad)]
  }
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
  const unit=v=>Math.max(-1,Math.min(1,v))

  function draw(){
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
    for(const [i,city] of cities.entries()){
      const pin=pins[i]
      const visible=dot(camera,cartesian(city.loc))>.26
      pin.style.visibility=visible?'visible':'hidden'
      if(!visible)continue
      const [x,y]=projection(city.loc)
      const dx=city.offset[0]*radius,dy=city.offset[1]*radius
      const left=Math.max(0,Math.min(size-pin.offsetWidth,x+dx-pin.offsetWidth/2))
      const top=Math.max(0,Math.min(size-pin.offsetHeight,y+dy-pin.offsetHeight/2))
      pin.style.transform='translate('+left+'px,'+top+'px)'
      const color=city.paper?'#ad5519':'#174faa'
      c.strokeStyle=color
      c.globalAlpha=.7
      c.lineWidth=.9
      c.beginPath()
      c.moveTo(x,y)
      c.lineTo(left+pin.offsetWidth/2,top+pin.offsetHeight/2)
      c.stroke()
      c.globalAlpha=1
      c.fillStyle=color
      c.save()
      c.translate(x,y)
      c.beginPath()
      if(city.paper){c.rotate(Math.PI/4);c.rect(-2.7,-2.7,5.4,5.4)}
      else c.arc(0,0,1.85,0,2*Math.PI)
      c.fill()
      c.restore()
    }
  }

  // 球面插值沿最短的大圆弧移动，跨越日期变更线时无需绕行。
  function focus(city){
    cancelAnimationFrame(flight)
    if(selected!==city){selected=city;detail(city)}
    const a=cartesian([lon,lat]),b=cartesian(city.loc)
    const angle=Math.acos(unit(dot(a,b)))
    const start=performance.now()
    const duration=motion.matches||angle<.0001?0:360+angle*230
    function move(now){
      const u=duration?Math.min(1,Math.max(0,(now-start)/duration)):1
      if(u===1) [lon,lat]=city.loc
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
  $('.atlas-reset').onclick=()=>focus(selected)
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
    let nearest, best=12
    for(const [i,city] of cities.entries()){
      if(pins[i].style.visibility==='hidden')continue
      const [x,y]=projection(city.loc)
      const distance=Math.hypot(e.clientX-rect.left-x,e.clientY-rect.top-y)
      if(distance<best){nearest=city;best=distance}
    }
    if(nearest)focus(nearest)
  }
  earth.onlostpointercapture=()=>{drag=null}
  earth.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    const direction={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key]
    if(e.key==='Home'){e.preventDefault();focus(selected);return}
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
  detail(selected)
})()
