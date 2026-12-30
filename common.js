// 兼容已收藏的旧链接，保留论文或展厅主题的锚点。
const address = new URL(location.href)
if (address.searchParams.has('lang')) {
  address.searchParams.delete('lang')
  history.replaceState(history.state, '', address)
}

const labels = {
  about:'About', news:'Recent activity', papers:'Publications',
  experience:'Research & internships', education:'Education',
  honors:'Honors & awards', atlas:'My Atlas', top:'Back to top',
  close:'Close', gallery:'Habit', home:'Lin Wu',
  manual:'Select the text to copy it.',
  copy:'Copy email', copied:'Email copied', bib:'Copy BibTeX', cited:'BibTeX copied',
  abstract:'Abstract', nav:'Main navigation'
}

const shapes = {
  arrow: '<path d="M5 15 15 5M6 5h9v9"/>',
  back: '<path d="M18 10H2m7-7-7 7 7 7"/>',
  forward: '<path d="M2 10h16m-7-7 7 7-7 7"/>',
  copy: '<rect x="7" y="7" width="10" height="11" rx="2"/><path d="M4.6 13H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v.5"/>',
  tick: '<path d="M3 10l5 5 9-10"/>',
  letter: '<rect x="1.25" y="3.25" width="17.5" height="13.5" rx="2.4"/><path d="m1.9 4.55 7.03 5.29a1.8 1.8 0 0 0 2.14 0l7.03-5.29"/>',
  review: '<path d="M10.8 1.25H4.9a1.9 1.9 0 0 0-1.9 1.9v13.7c0 1.05.85 1.9 1.9 1.9h10.2a1.9 1.9 0 0 0 1.9-1.9V7.4zM10.8 1.3v4.3c0 1 .8 1.8 1.8 1.8h4.3"/><path d="m6.7 12.5 2.1 2.1 4.45-4.4"/>',
  up: '<path d="M10 18V2M3 9l7-7 7 7"/>',
  search: '<circle cx="8.5" cy="8.5" r="6"/><path d="m13 13 5 5"/>',
  menu: '<path d="M2 6h16M2 14h16"/>',
  zoom: '<circle cx="8.5" cy="8.5" r="6"/><path d="m13 13 5 5M6 8.5h5M8.5 6v5"/>',
  minus: '<circle cx="8.5" cy="8.5" r="6"/><path d="m13 13 5 5M6 8.5h5"/>',
  down: '<path d="m5 8 5 5 5-5"/>',
  close: '<path d="M4 4l12 12M4 16 16 4"/>',
  expand: '<path d="M10 4v12M4 10h12"/>',
}

const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 20 20">${shapes[name]}</svg>`
const $ = selector => document.querySelector(selector)
const $$ = selector => document.querySelectorAll(selector)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const label = key => labels[key]
$$('[data-text]').forEach(node => node.textContent = label(node.dataset.text))
$$('[data-icon]').forEach(node => node.innerHTML = icon(node.dataset.icon))
