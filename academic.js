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
const isSubmission = paper => Boolean(paper.records?.[0][2])
const preprint = paper => 'https://arxiv.org/abs/' + paper.arxiv
const primaryURL = p => isSubmission(p) ? review(p.records[0][0]) : p.url || preprint(p)
const venue = p => isSubmission(p) ? p.records[0][1] + ' · Submitted'
  : p.venue || 'Preprint · ' + p.year

function citation(p, version=0) {
  const submission = isSubmission(p)
  const authors = version === 1 && p.previousAuthors ? p.previousAuthors : p.authors
  const data = {title:`{${p.title}}`,author:authors.split(', ').join(' and '),year:p.year}
  let key, type
  if (submission) {
    key = authors.split(',')[0].split(' ').at(-1).toLowerCase() + p.year + p.id + (version ? 'iclr' : '')
    type = 'unpublished'
    data.note = 'Submitted to ' + p.records[version][1].replaceAll(' · ', ' ')
  } else {
    const {key:bibKey, ...fields} = p.bib
    key = bibKey
    type = fields.booktitle ? 'inproceedings' : 'misc'
    Object.assign(data, fields)
    if (p.arxiv) Object.assign(data, {eprint:p.arxiv,archivePrefix:'arXiv'})
  }
  data.url = submission ? review(p.records[version][0]) : primaryURL(p)
  const lines = Object.entries(data).map(([k,v])=>`  ${k} = {${v}}`)
  return `@${type}{${key},\n${lines.join(',\n')}\n}`
}

function artwork(p, i=0) {
  if (!isSubmission(p)) return {src:'assets/papers/'+p.id+'.webp', source:p.figure}
  const [,batch,asset,number,page] = p.records[i]
  return {
    src:'local/figures/'+asset+'.webp',
    source:`${batch} · Fig. ${number}, p. ${page}`
  }
}

function paperRow(p) {
  const {src,source} = artwork(p)
  const authors = p.authors.split(', ').map(name => name === profile.name ?
    `<strong>${name}</strong>` : `<span>${name}</span>`).join(', ')
  const primary = primaryURL(p)
  const links = {PDF: isSubmission(p) ? 'https://openreview.net/pdf?id='+p.records[0][0] :
    p.pdf || 'https://arxiv.org/pdf/'+p.arxiv}
  if (p.arxiv) links.arXiv = preprint(p)
  Object.assign(links,p.links)
  if (p.records?.length === 1) links.OpenReview = review(p.records[0][0])
  const actions = Object.entries(links).map(([name,url])=>external(url,name)).join('')
  const versions = p.records?.length>1 ? `<div class="versions">${p.records.map(([id,batch],i)=>
    `<div>${external(review(id),batch+' '+icon('arrow'))}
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

const filters = {
  all: {name:'All', match:()=>true},
  lead:{name:'First author',match:p=>p.authors.startsWith(profile.name+',')},
  accepted:{name:'Accepted', match:p=>Boolean(p.venue)},
  other:{name:localEdition?'Submissions':'Preprints',match:p=>!p.venue}
}
let activeFilter='all'
const search = $('#search')
function applyFilters() {
  const q = search.value.toLowerCase().trim()
  let shown = 0
  for (const p of papers) {
    const haystack = [p.id, p.title, p.authors, venue(p), ...p.records?.flat() || [], p.alt].join(' ').toLowerCase()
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
$('#portrait').onclick=()=>showImage(profile.photo,profile.name+' · '+profile.hanzi,profile.name)

function menu(open) {
  $('.bar').classList.toggle('open',open)
  $('#menu').setAttribute('aria-expanded',open)
  $('#menu').innerHTML=icon(open?'close':'menu')
}
$('#menu').onclick=()=>{
  menu(!$('.bar').classList.contains('open'))
  if ($('.bar.open')) $('#toc a').focus({preventScroll:true})
}
document.addEventListener('click',e=>{if(!e.composedPath().includes($('#menu')) && $('.bar.open')) menu(false)})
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

const nav = {about:label('about'),news:'News',papers:label('papers'),experience:'Experience',education:label('education'),honors:'Honors',atlas:label('atlas')}
$('#toc').innerHTML = Object.entries(nav).map(([key,name])=>`<a href="#${key}">${name}</a>`).join('')
$('#toc').setAttribute('aria-label',label('nav'))
$('#menu').setAttribute('aria-label',label('nav'))
menu(false)
$('#name').innerHTML=`<span>${profile.name}</span> <span class="native-name">${profile.hanzi}</span>`
$('#portrait').innerHTML=`<img src="${profile.photo}" alt="${profile.name}" width="960" height="1280">`
$('#portrait').setAttribute('aria-label','Enlarge portrait of Lin Wu')
$('#portrait').title='Enlarge portrait'
$('#bio').innerHTML=intro.map(para=>`<p>${para}</p>`).join('')
$('.contact').innerHTML=`<span class="mail"><a href="mailto:${profile.email}">${icon('letter')}${profile.email}</a>
  <button id="copy-email" aria-label="${label('copy')}" title="${label('copy')}">${icon('copy')}</button></span>
  ${external(profile.links.GitHub,'<img src="assets/icons/github.svg" alt="" width="18" height="18">GitHub')}
  ${external(profile.links.OpenReview,icon('review')+'OpenReview')}`
$('#copy-email').onclick=()=>copyText(profile.email,'copied')
timeline('news',updates)
institutions('education',education)
institutions('experience',experience)
timeline('honors',honors)
search.placeholder='Search papers or authors'
search.setAttribute('aria-label',search.placeholder)
$('.filters').innerHTML=Object.entries(filters).map(([key,f])=>`<button data-filter="${key}">${f.name} <span>${papers.filter(f.match).length}</span></button>`).join('')
$('#empty').innerHTML='<button>No papers found. Clear search and filters</button>'
if(localEdition) {
  const n = papers.reduce((sum,p)=>sum+p.records.length,0)
  $('#edition').hidden = false
  $('#edition').innerHTML = `<span>Local preview · ${n} OpenReview records, including restricted submissions</span>
    <a href="public/index.html#papers">See public edition${icon('arrow')}</a>`
}
$('#publications').innerHTML = papers.map(paperRow).join('')
applyFilters()
$('#dismiss').setAttribute('aria-label',label('close'))
