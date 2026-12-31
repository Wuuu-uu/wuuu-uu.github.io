let noticeTimer
async function copyText(value, message) {
  // 部分浏览器对本地文件禁用剪贴板，此时提供可选中的真实文本。
  try {
    await navigator.clipboard.writeText(value)
  } catch {
    $('#source-copy').value = value
    $('#copy-manually').showModal()
    $('#source-copy').select()
    return
  }
  clearTimeout(noticeTimer)
  const status = $('#notice')
  status.classList.add('visible')
  status.innerHTML = icon('tick') + label(message)
  noticeTimer = setTimeout(() => status.classList.remove('visible'), 1800)
}

const external = (url,text) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`
const papers = paperOrder.map(id => ({id,...catalogue[id]}))
const preprint = paper => 'https://arxiv.org/abs/' + paper.arxiv
const primaryURL = p => p.url || preprint(p)
const venue = p => p.venue || 'arXiv preprint · ' + p.year

function citation(p, version=0) {
  const work=p.versions?.[version] || p
  const {key,type=work.bib.booktitle?'inproceedings':'misc',...fields}=work.bib
  const data={title:`{${p.title}}`,author:work.authors.split(', ').join(' and '),year:p.year,...fields}
  if (work.arxiv && !fields.booktitle) Object.assign(data,{eprint:work.arxiv,archivePrefix:'arXiv'})
  data.url=primaryURL(work)
  const lines = Object.entries(data).map(([k,v])=>`  ${k} = {${v}}`)
  return `@${type}{${key},\n${lines.join(',\n')}\n}`
}

function artwork(p, i=0) {
  const work=p.versions?.[i] || p
  return {src:work.image || 'assets/papers/'+p.id+'.webp',source:work.figure}
}

function paperRow(p) {
  const {src,source} = artwork(p)
  const authors = p.authors.split(', ').map(name => name === profile.name ?
    `<strong>${name}</strong>` : `<span>${name}</span>`).join(', ')
  const primary = primaryURL(p)
  const links = {PDF:p.pdf || 'https://arxiv.org/pdf/'+p.arxiv}
  if (p.arxiv) links.arXiv = preprint(p)
  Object.assign(links,p.links)
  const actions = Object.entries(links).map(([name,url])=>external(url,name)).join('')
  const versions = p.versions?.length>1 ? `<div class="versions">${p.versions.map(({url,label:batch},i)=>
    `<div>${external(url,batch+' '+icon('arrow'))}
       <button data-figure="${i}">View figure</button>
       <button class="bib" data-version="${i}" aria-label="${label('bib')} · ${batch}">BibTeX ${icon('copy')}</button></div>`).join('')}</div>` : ''
  return `<article id="${p.id}">
    <button class="figure" data-figure="0" aria-label="Enlarge · ${p.title}">
      <img src="${src.replace('/'+p.id+'.webp','/thumbs/'+p.id+'.webp')}" alt="${p.alt}">
      <span>${source} ${icon('zoom')}</span>
    </button>
    <div class="paper-copy">
      <div class="venue">${venue(p)}</div>
      <h3 lang="en">${external(primary,p.title)}</h3>
      <p class="authors" lang="en">${authors}</p>
      <div class="actions">
        ${actions}
        <button class="abstract" aria-controls="${p.id}-abstract" aria-expanded="false">${label('abstract')}${icon('down')}</button>
        ${versions ? `<button class="compare" aria-controls="${p.id}-versions" aria-expanded="false">Versions (2)${icon('down')}</button>` : ''}
        <button class="bib" aria-label="${label('bib')} · ${p.title}" title="${label('bib')}">BibTeX ${icon('copy')}</button>
      </div>
      <div id="${p.id}-abstract" class="supplement" hidden>${p.abstract}
        ${!versions && p.note ? `<p>${p.note}</p>` : ''}</div>
      ${versions ? `<div id="${p.id}-versions" class="supplement" hidden>${versions}<p>${p.note}</p></div>` : ''}
    </div>
  </article>`
}

const hasVenue = p => Boolean(p.venue && !p.versions)
const filters = {
  all: {name:'All', match:()=>true},
  lead:{name:'First author',match:p=>p.authors.startsWith(profile.name+',')},
  published:{name:'Published',match:hasVenue},
  other:{name:edition?.other || 'Preprints',match:p=>!hasVenue(p)}
}
let activeFilter='all'
const search = $('#search')
function applyFilters() {
  const q = search.value.toLowerCase().trim()
  let shown = 0
  for (const p of papers) {
    const haystack = [p.id,p.title,p.authors,venue(p),p.arxiv,p.bib?.doi,...p.keywords || [],p.alt].join(' ').toLowerCase()
    const visible = filters[activeFilter].match(p) && haystack.includes(q)
    document.getElementById(p.id).hidden = !visible
    if(visible) shown++
  }
  $$('.filters button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.filter===activeFilter))
  $('#empty').hidden = shown>0
}
function resetFilters() {
  activeFilter='all'
  search.value=''
  applyFilters()
}
search.addEventListener('input',applyFilters)
$('.filters').onclick = e => {
  const button = e.target.closest('button')
  if (!button) return
  activeFilter = button.dataset.filter
  if(activeFilter==='all') search.value=''
  applyFilters()
}
$('#empty').onclick=resetFilters
// 从介绍、动态或科研经历跳转时，即使此前筛选过论文，目标也应可见。
$('main').addEventListener('click', e => {
  const link = e.target.closest('a[href^="#"]')
  if (link && papers.some(p => link.hash === '#' + p.id)) resetFilters()
})

function expand(btn) {
  const el = document.getElementById(btn.getAttribute('aria-controls'))
  el.hidden = !el.hidden
  btn.setAttribute('aria-expanded',!el.hidden)
}
$('#publications').onclick = e => {
  const button=e.target.closest('button')
  if(!button) return
  const paper = papers.find(p=>p.id===button.closest('article').id)
  if (button.matches('.bib')) copyText(citation(paper,Number(button.dataset.version || 0)),'cited')
  else if (button.hasAttribute('data-figure')) {
    const {src,source}=artwork(paper,Number(button.dataset.figure))
    showImage(src,paper.title+' · '+source,paper.alt)
  } else expand(button)
}

const lightbox=$('#lightbox')
const zoom=$('#zoom')
function changeZoom(large) {
  $('#pan').classList.toggle('magnified',large)
  zoom.innerHTML=icon(large?'minus':'zoom')
  zoom.setAttribute('aria-label',large?'Fit image':'Zoom in')
  $('#pan').scrollTo(0,0)
}
function showImage(src,caption,alt) {
  $('#pan').classList.toggle('photo-view',src===profile.photo)
  $('#enlarged').src=src
  $('#enlarged').alt=alt
  $('#caption').textContent=caption
  changeZoom(false)
  lightbox.showModal()
}
$('#enlarged').onclick=zoom.onclick=()=>changeZoom(!$('#pan').classList.contains('magnified'))
$('#dismiss').onclick=()=>lightbox.close()
lightbox.onclick=e=>{if(e.target===lightbox) lightbox.close()}
$('#portrait').onclick=()=>showImage(profile.photo,profile.name,profile.name)

const themeButton = $('#theme')
function updateTheme() {
  applyTheme()
  const action = document.documentElement.dataset.theme==='dark' ? 'Switch to light mode' : 'Switch to dark mode'
  themeButton.title = action
  themeButton.setAttribute('aria-label',action)
}
themeButton.onclick=()=>{
  chosenTheme = document.documentElement.dataset.theme==='dark' ? 'light' : 'dark'
  updateTheme()
  try { localStorage.setItem(themeKey,chosenTheme) } catch { /* 本页仍然保留选择。 */ }
  themeButton.focus({preventScroll:true})
}
systemDark.addEventListener('change',()=>{ if(!chosenTheme) updateTheme() })
updateTheme()

function menu(open) {
  $('.bar').classList.toggle('open',open)
  $('#menu').setAttribute('aria-expanded',open)
  $('#menu').innerHTML=icon(open?'close':'menu')
}
$('#menu').onclick=()=>{
  menu(!$('.bar').classList.contains('open'))
  if ($('.bar.open')) $('#toc a').focus({preventScroll:true})
}
$('#toc').addEventListener('click',e=>{
  if($('.bar.open') && e.target.closest('a')) menu(false)
})
function closeOutsideMenu(event) {
  if($('.bar.open') && !event.target.closest('.bar')) menu(false)
}
document.addEventListener('pointerdown',closeOutsideMenu)
document.addEventListener('focusin',closeOutsideMenu)
matchMedia('(max-width:880px)').addEventListener('change',()=>menu(false))
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('.bar.open')) { menu(false); $('#menu').focus() }
  if(e.key==='/' && !e.metaKey && !e.ctrlKey && !e.altKey && !lightbox.open && !$('#copy-manually').open && e.target!==search) {
    e.preventDefault()
    search.focus()
  }
})

function timeline(id, rows) {
  $('#'+id+' .timeline').innerHTML = rows.map(([date,title])=>
    `<div class="entry"><div class="date">${date}</div><div>${title}</div></div>`).join('')
}

function institutions(id, rows) {
  $('#'+id+' .institutions').innerHTML = rows.map(({site,mark,name,dates,detail}) => {
    const heading = `<img class="mark" src="assets/marks/${mark}" alt="">${name}`
    return `<li id="at-${site}" data-site="${site}">
      <h3>${citeSite(site,heading)}</h3>
      ${dates ? `<span class="date">${dates}</span>` : ''}
      ${detail ? `<p>${detail}</p>` : ''}
    </li>`
  }).join('')
}

const nav = {about:label('about'),news:'Activity',papers:label('papers'),experience:'Experience',education:label('education'),honors:'Honors',atlas:label('atlas'),visitors:'Visitors'}
$('#toc').innerHTML = Object.entries(nav).map(([key,name])=>`<a href="#${key}">${name}</a>`).join('')
$('#toc').setAttribute('aria-label',label('nav'))
$('#menu').setAttribute('aria-label',label('nav'))
menu(false)
$('#name [lang="en"]').textContent=profile.name
$('.back-home').textContent=profile.name
$('#portrait').innerHTML=`<img src="${profile.photo}" alt="${profile.name}" width="960" height="1280">`
$('#portrait').setAttribute('aria-label','Enlarge portrait of Lin Wu')
$('#portrait').title='Enlarge portrait'
$('#bio').innerHTML=intro.map(para=>`<p>${para}</p>`).join('')
$('.contact').innerHTML=`<span class="mail"><a href="mailto:${profile.email}">${icon('letter')}${profile.email}</a>
  <button id="copy-email" aria-label="${label('copy')}" title="${label('copy')}">${icon('copy')}</button></span>
  ${Object.entries(profile.links).map(([name,url])=>external(url,
    (name==='GitHub'?'<img src="assets/icons/github.svg" alt="" width="18" height="18">':icon('review'))+name)).join('')}`
$('#copy-email').onclick=()=>copyText(profile.email,'copied')
timeline('news',updates)
institutions('education',education)
institutions('experience',experience)
timeline('honors',honors)
search.placeholder='Search papers or authors'
search.setAttribute('aria-label',search.placeholder)
$('.filters').innerHTML=Object.entries(filters).map(([key,f])=>`<button data-filter="${key}">${f.name} <span>${papers.filter(f.match).length}</span></button>`).join('')
$('#empty').innerHTML='<button>No papers found. Clear search and filters</button>'
if(edition) {
  $('#edition').hidden = false
  $('#edition').innerHTML = `<span>${edition.notice}</span>
    <a href="${edition.url}">See public edition${icon('arrow')}</a>`
}
$('#publications').innerHTML = papers.map(paperRow).join('')
applyFilters()

const header = $('.site-top')
const sections = [...$$('main > section')]
const destinations = new Map([...$$('#toc a')].map(link=>[link.hash.slice(1),link]))
let currentLink
function updateNavigation() {
  const titleGone = $('#name').getBoundingClientRect().bottom <= 0
  const barBottom = header.getBoundingClientRect().bottom
  let section = sections.findLast(node=>node.getBoundingClientRect().top <= barBottom + 48) || sections[0]
  // 页面末尾可能同时容纳多个栏目，切换地图视图也会改变剩余高度。
  const atlas = $('#atlas')
  if(scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
    const target = document.getElementById(location.hash.slice(1))?.closest('main > section')
    section = target && target.getBoundingClientRect().top >= barBottom ? target : atlas
  } else if(section.id==='honors' && section.getBoundingClientRect().top < barBottom && atlas.getBoundingClientRect().top <= innerHeight/2) {
    section = atlas
  }
  const id = section.id==='atlas' && location.hash==='#visitors' ? 'visitors' : section.id
  const link = destinations.get(id)
  header.classList.toggle('compact',titleGone)
  if(currentLink===link) return
  currentLink?.removeAttribute('aria-current')
  link.setAttribute('aria-current','location')
  currentLink = link
}
addEventListener('scroll',updateNavigation,{passive:true})
addEventListener('resize',updateNavigation)
addEventListener('pageshow',updateNavigation)
addEventListener('hashchange',updateNavigation)
new ResizeObserver(updateNavigation).observe($('main'))
updateNavigation()

// WebKit 从影集后退时可能重新定位到地图标题。记住离开前距页尾的距离。
document.addEventListener('click',event=>{
  if(!event.target.closest('.seam,.atlas-insignia') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const hobbyGap = document.documentElement.scrollHeight - innerHeight - scrollY
  history.replaceState({...history.state,hobbyGap},'')
})
addEventListener('pageshow',event=>{
  if(history.state?.hobbyGap==null) return
  const {hobbyGap,...rest} = history.state
  history.replaceState(rest,'')
  if(event.persisted || performance.getEntriesByType('navigation')[0]?.type!=='back_forward') return
  // 让带锚点的首帧排版完成，再恢复离开时的位置。
  document.fonts.ready.then(()=>requestAnimationFrame(()=>{
    requestAnimationFrame(()=>scrollTo(0,document.documentElement.scrollHeight - innerHeight - hobbyGap))
  }))
})
$('#dismiss').setAttribute('aria-label',label('close'))
