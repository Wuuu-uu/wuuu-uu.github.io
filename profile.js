// 公开资料与个人经历在这里维护。
const profile = {
  name: 'Lin Wu', hanzi: '武霖', photo: 'assets/portrait.webp',
  email: 'linwuai2026@gmail.com',
  links: {
    GitHub: 'https://github.com/Wuuu-uu',
    OpenReview: 'https://openreview.net/profile?id=~Lin_Wu11'
  }
}
const urls = {
  sjtu: 'https://www.sjtu.edu.cn/', sai: 'https://sai.sjtu.edu.cn/',
  aail: 'https://www.aail.cn/', people: 'https://www.aail.cn/#people',
  qian: 'https://qianc62.github.io/', news: 'https://qianc62.github.io/#news',
  nankai: 'https://www.nankai.edu.cn/', ai: 'https://ai.nankai.edu.cn/',
  degree: 'https://ai.nankai.edu.cn/bkjy/znkxyjszy.htm',
  pku: 'https://wict.pku.edu.cn/', robot: 'https://robot.nankai.edu.cn/',
  irais: 'https://aien.nankai.edu.cn/2021/1105/c27377a411048/page.htm',
  thunlp: 'https://ai.cs.tsinghua.edu.cn/info/1154/1129.htm', thuOrg: 'https://github.com/thunlp',
  zzfls: 'https://szxy.hner.cn/school/1866',
  teach: 'https://www.teachmaster.cn/', pilot: 'https://news.sjtu.edu.cn/jdzh/20260716/224699.html',
  acl: 'https://aclanthology.org/2026.acl-industry.7/',
  prism: 'https://neurips.cc/virtual/2026/loc/sydney/poster/139319',
  release: 'https://huggingface.co/datasets/Some-thy/CoEvoke',
  contest: 'https://www.mcm.edu.cn/'
}
function citeSite(key,text) {
  return `<a href="${urls[key]}" target="_blank" rel="noopener noreferrer">${text}</a>`
}
const intro = [
  `I’m a master’s student in the ${citeSite('sai','School of Artificial Intelligence')} at ${citeSite('sjtu','Shanghai Jiao Tong University')}, advised by ${citeSite('qian','Prof. Chen Qian')} in the ${citeSite('people','Agentic AI Lab (AAIL)')}. I hold a bachelor’s degree in ${citeSite('degree','Intelligent Science and Technology')} from ${citeSite('nankai','Nankai University')}.`,
  'I study reinforcement learning for language model agents and multi-agent collaboration. My work explores how to evaluate actions from changes in the environment when no reference answer is available, and how to train agents to check and correct each other’s work.',
  'In <a href="#coevoke">CoEvoke</a> (ICLR 2027), we collected trajectories of agents working together and used them to train agents to evaluate proposed solutions. I also helped develop <a href="#teachmaster">TeachMaster</a>, a system for generating educational videos, and <a href="#prism">PRISM</a>, a benchmark for programmatic spatial reasoning.'
]

const updates = [
  ['Dec 2026', `My first-author paper <a href="#coevoke">CoEvoke</a> was ${citeSite('news','accepted at ICLR 2027')}.`],
  ['Nov 2026', `We released the ${citeSite('release','CoEvoke dataset')} with 11,815 examples of collaboration from 4,567 trajectories.`],
  ['Fall 2026', 'I was a teaching assistant for undergraduate Natural Language Processing at SJTU. I reviewed project proposals and assessed final presentations.'],
  ['Oct 2026', 'I prepared an interactive lab session on model distillation, comparing learning from a teacher’s examples with getting feedback on a student’s own attempts.'],
  ['Sep 2026', `${citeSite('prism','PRISM')} was accepted as a poster in the NeurIPS 2026 Evaluations and Datasets Track.`],
  ['Jul 2026', `${citeSite('acl','TeachMaster')} appeared in the ACL Industry Track. ${citeSite('pilot','Four universities piloted the system')} in courses including operating systems and fluid mechanics.`]
]
const experience = [
  {
    site:'sai', mark:'sai.png',
    name:'School of Artificial Intelligence, Shanghai Jiao Tong University',
    dates:'2025–2029',
    detail:`${citeSite('aail','AAIL')} · Research collaboration on <a href="#collective"><span style="white-space:nowrap">multi-agent</span> systems</a>`
  },
  {
    site:'thunlp', mark:'thunlp.png',
    name:'Natural Language Processing Lab, Tsinghua University',
    dates:'2025–2029',
    detail:`${citeSite('thuOrg','THUNLP')} · Research collaboration on <a href="#collective">multi-agent systems</a>`
  },
  {
    site:'pku', mark:'wict.png',
    name:'Wangxuan Institute of Computer Technology, Peking University',
    dates:'2024–2025',
    detail:'Large language models, vector graphics, and reinforcement learning'
  },
  {
    site:'robot', mark:'robot.svg',
    name:'Institute of Robotics and Automatic Information System, Nankai University',
    dates:'2023–2024',
    detail:`Deep learning research internship at ${citeSite('irais','IRAIS')}, College of Artificial Intelligence`
  }
]
const education = [
  {
    site:'sjtu', mark:'sjtu.png', name:'Shanghai Jiao Tong University',
    dates:'2026 – present',
    detail:`Master’s student in Computer Science and Technology, ${citeSite('sai','School of Artificial Intelligence')}`
  },
  {
    site:'nankai', mark:'nankai.svg', name:'Nankai University',
    dates:'2022 – 2026',
    detail:`Bachelor’s degree in ${citeSite('degree','Intelligent Science and Technology')}, ${citeSite('ai','College of Artificial Intelligence')}. Ranked first in my major (1/126).`
  },
  {site:'zzfls', mark:'zzfls.png', name:'Zhengzhou Foreign Language School', dates:'2019–2022', detail:'High school, main campus'}
]

const honors = [
  ['2026','First-Class Graduate Academic Scholarship, Shanghai Jiao Tong University'],
  ['2026','Outstanding Graduate, Nankai University'],
  ['2025','National Scholarship for Undergraduates, Ministry of Education'],
  ['2024',`First prize in Tianjin, ${citeSite('contest','China Undergraduate Mathematical Contest in Modeling')} · Team captain`],
  ['2023 & 2024','Gongneng Scholarship and Outstanding Student, Nankai University, each awarded twice'],
  ['2023','Second prize, Chinese Mathematics Competitions for College Students, non-mathematics category A']
]
