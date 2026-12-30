// 公开作品。图片与图注均对应此处指明的原文版本。
const review = id => 'https://openreview.net/forum?id=' + id
const catalogue = {
  coevoke: {
    title: 'CoEvoke: Evoking Multi-Agent Collaboration for Trajectory Collection',
    authors: 'Lin Wu, Shu Yao, Yuheng Wang, Jingru Fan, Huatao Li, Yihan Li, Liu Yixuan, Cheng Liu, Jian Chang, Zeyu Zhao, Aohua Zhang, Huiying Zhao, Shuyuan Zhu, Chen Qian',
    venue: 'ICLR 2027 · Accepted',
    year: 2027, arxiv: '2610.14021', records: [['SpZY5zC6JU','ICLR 2027']],
    links: {Dataset:urls.release},
    abstract: 'When agents agree on the first try, their conversation reveals little about how they would catch a mistake. We introduced recoverable errors and limited hints about what to check. Across 4,130 software engineering and reasoning tasks, we collected 4,567 trajectories. At the same training budget, training a judge with these examples raised success on ACPBench-Hard from 35.38% to 42.12%.',
    figure:'arXiv · Fig. 1, p. 2',
    alt:'How agents learn when to check and revise a solution',
    bib:{key:'wu2027coevoke',booktitle:'International Conference on Learning Representations'}
  },
  prism: {
    title:'PRISM: A Benchmark for Long-Horizon Programmatic Spatial Reasoning',
    authors:'Qiran Zhang, Yuheng Wang, Runde Yang, Lin Wu, Jingru Fan, Shu Yao, Jie Zhang, Tianle Zhou, Huatao Li, Ruijie Shi, Yihan Li, Chen Qian',
    venue:'NeurIPS 2026 · Evaluations and Datasets Track · Poster',
    year:2026, url:urls.prism, pdf:'https://openreview.net/pdf?id=XbNjlZYLho',
    records:[['XbNjlZYLho','NeurIPS 2026']],
    links:{Poster:urls.prism, Code:'https://github.com/positionprivacy/PRISM',Dataset:'https://huggingface.co/datasets/posprivacy/PRISM',arXiv:'https://arxiv.org/abs/2605.19382'},
    abstract:'A scene can run without an error while its labels drift off-screen. PRISM pairs 10,372 English and Chinese instructions with animation code across 437 subject categories. It checks whether the code runs and whether objects stay in the right places over time. For seven models, spatial layout pass rates averaged about 41 percentage points below execution success.',
    note:'The earlier preprint is titled “PRISM: A Benchmark for Programmatic Spatial-Temporal Reasoning.”',
    figure:'NeurIPS · Fig. 2, p. 2',alt:'Subject coverage and spatial reasoning scores for seven models',
    bib:{key:'zhang2026prism',booktitle:'Advances in Neural Information Processing Systems, Evaluations and Datasets Track'}
  },
  teachmaster: {
    title:'TeachMaster: Generative Teaching via Code',
    authors:'Yuheng Wang, Runde Yang, Lin Wu, Jie Zhang, Jingru Fan, Tianle Zhou, Ruoyu Fu, Huatao Li, Ruijie Shi, Siheng Chen, Weinan E, Chen Qian',
    venue:'ACL 2026 · Industry Track',
    year:2026, url:urls.acl,pdf:'https://aclanthology.org/2026.acl-industry.7.pdf',
    records:[['jqolUeGklq','ACL 2026']],
    links:{'ACL Anthology':urls.acl,Project:urls.teach,Video:'https://aclanthology.org/2026.acl-industry.7.mp4'},
    abstract:'A teacher may want to slow down a single explanation or adjust one diagram. TeachMaster represents each scene as editable code. Agents plan the lesson, write the narration, generate the animation and check the timing. In the usage records reported in the paper, more than 75.2% of pages needed no manual edits.',
    figure:'ACL · Fig. 2, p. 90',alt:'Lesson editor, generation workflow and quality checks',
    bib:{key:'wang-etal-2026-teachmaster',booktitle:'Proceedings of the 64th Annual Meeting of the Association for Computational Linguistics (Volume 6: Industry Track)', publisher:'Association for Computational Linguistics',pages:'88--98',doi:'10.18653/v1/2026.acl-industry.7'}
  },
  slices: {
    title:'Collaborative Learning and Reasoning over Model Slices',
    authors:'Yuheng Wang, Runde Yang, Zhuohan Bao, Qiran Zhang, Huatao Li, Yiyang Zheng, Lin Wu, Jingru Fan, Shu Yao, Yihan Li, Zhi Li, Chen Qian',
    year:2026, arxiv:'2610.12927',links:{Code:'https://github.com/SJTUFreshman/collaborative-learning'},
    abstract:'A model that starts from a faulty assumption can carry it through an entire solution. We split a comparable parameter budget across smaller, different models so that each can reassess the previous steps. The models learn to continue, revise or hand off the problem. We test them on multi-hop questions, mathematics, code and constrained writing.',
    figure:'arXiv · Fig. 1, p. 2',alt:'Model slicing and learned patterns of collaboration',
    bib:{key:'wang2026collaborative'}
  },
  octonest: {
    title:'OctoNest: Adaptive Cross-Device Execution through Stateful Control',
    authors:'Shu Yao, Yuhua Luo, Qian Long, Jingru Fan, Yuheng Wang, Lin Wu, Zhuoyuan Yu, Yufan Dang, Huatao Li, Chen Qian',
    year:2026, arxiv:'2606.20487',
    abstract:'If a phone loses its connection during a task, a different app may not help. OctoNest lets a device agent change how it works on that device, while a coordinator can move a step to a different device. CAPEBench tests the two kinds of recovery across 158 cases derived from 23 tasks.',
    figure:'arXiv · Fig. 2, p. 4',alt:'A coordinator and device agents respond to changes in device state',
    bib:{key:'yao2026octonest'}
  },
  collective: {
    title:'Towards a Science of Collective AI: LLM-based Multi-Agent Systems Need a Transition from Blind Trial-and-Error to Rigorous Science',
    authors:'Jingru Fan, Dewen Liu, Yufan Dang, Huatao Li, Yuheng Wang, Wei Liu, Feiyu Duan, Xuanwen Ding, Shu Yao, Lin Wu, Ruijie Shi, Wai-Shing Leung, Yuan Cheng, Zhongyu Wei, Cheng Yang, Chen Qian, Zhiyuan Liu, Maosong Sun',
    year:2026, arxiv:'2602.05289',
    abstract:'When a team outperforms a single model, how much of the gain comes from collaboration? This position paper proposes comparing systems with matched resources. It organizes experimental choices by the task, the way work is controlled and the information agents exchange.',
    figure:'arXiv · Fig. 1, p. 2',alt:'A framework for isolating the contribution of collaboration',
    bib:{key:'fan2026collective'}
  }
}
let paperOrder = Object.keys(catalogue)
let localEdition = false
