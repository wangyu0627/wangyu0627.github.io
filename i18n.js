// Chinese translations for the homepage. English stays in index.html.
// Each key matches a data-i18n attribute; values are HTML.
// Chinese names follow the CV: 汪宇, 吴乐教授, 张以文教授, 桑磊副教授, 杨永晖博士.
(() => {
  const ext = (url, text) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;
  const hfut = ext('https://www.hfut.edu.cn/', '合肥工业大学');
  const leWu = ext('https://le-wu.com/', '吴乐教授');
  const yiwenZhang = ext('https://cs.ahu.edu.cn/2021/1214/c20806a276955/page.htm', '张以文教授');
  const leiSang = ext('https://leisangcs.github.io/', '桑磊副教授');
  const nus = ext('https://nus.edu.sg/', '新加坡国立大学');
  const yonghuiYang = ext('https://yimutianyang.github.io/', '杨永晖博士');
  const chua = ext('https://www.chuatatseng.com/', 'Tat-Seng Chua 教授');

  window.I18N_ZH = {
    'meta.title': '汪宇 · 学术主页',
    'skip': '跳到正文',
    'brand': '汪宇',
    'nav.about': '关于',
    'nav.news': '动态',
    'nav.publications': '论文',
    'nav.education': '教育',
    'nav.experience': '实习',
    'nav.honors': '荣誉',
    'nav.service': '服务',

    'profile.name': '汪宇',
    'profile.role': '博士二年级',
    'profile.affiliation': '合肥工业大学',
    'profile.location': '新加坡',
    'link.email': '邮箱',
    'link.scholar': '谷歌学术',
    'metric.citations': '引用',
    'metric.hindex': 'h 指数',
    'metric.works': '论文',

    'about.eyebrow': '个人学术主页',
    'about.title': '你好，我是<em>汪宇</em>。',
    'about.intro': `我是${hfut}计算机科学与技术专业的博士二年级学生，导师为${leWu}。2025 年于安徽大学获得硕士学位，导师为${yiwenZhang}和${leiSang}。目前在${nus}访问，合作导师为${yonghuiYang}和${chua}。`,
    'about.research': '我的研究聚焦于<strong>推荐系统</strong>与<strong>大语言模型</strong>，重点探索如何建模用户行为、兴趣意图与多模态偏好，并将其用于构建更具泛化性和推理能力的生成式推荐模型。',
    'about.interests': '研究方向',
    'interest.1.title': '生成式推荐',
    'interest.1.text': '探索语言空间与协同过滤空间的对齐，以及生成式推荐的数据、模型与任务范式。',
    'interest.2.title': '大语言模型驱动的推荐',
    'interest.2.text': '研究大语言模型在序列推荐、多模态推荐与用户意图建模中的应用。',
    'about.contact': '科研合作与交流，欢迎发邮件至 <a href="mailto:wangyu20001162@gmail.com">wangyu20001162@gmail.com</a>。',

    'news.title': '动态',
    'news.caption': '近期亮点',
    'news.memopsd': `发布预印本 ${ext('https://arxiv.org/abs/2612.28748', 'MemOPSD')}，从数据视角研究生成式推荐何时应泛化、何时应记忆。`,
    'news.1': '我们团队在 TAAC–KDD Cup 腾讯 Uni-Rec 挑战赛学术赛道中排名 <strong>22 / 1,873</strong>。',
    'news.2': `${ext('https://arxiv.org/abs/2511.18740', 'HaNoRec')} 被 <strong>SIGIR 2026</strong> 接收；合作论文 ${ext('https://arxiv.org/abs/2512.00679', 'ProEx')} 被 <strong>KDD 2026</strong> 接收，VC-Soup 被 <strong>WWW 2026</strong> 接收。`,
    'news.3': `发布预印本 ${ext('https://arxiv.org/abs/2603.06243', 'MLLMRec-R1')}，研究多模态序列推荐中的推理能力。`,

    'pub.title': '论文发表',
    'pub.scholar': '完整列表见 Google Scholar ↗',
    'pub.note': '第一组为本人一作论文，以及导师一作、本人二作的论文。年份与预印本状态均予保留。',
    'filter.all': '全部',
    'filter.lead': '一作 / 导师一作二作',
    'filter.coauthored': '合作论文',
    'filter.published': '已发表',
    'filter.preprint': '预印本',
    'pub.search': '搜索论文…',
    'pub.ranking': '分区：CCF 2026（优先 A/B）· 中科院 2025（大类）。',

    'edu.title': '教育经历',
    'edu.nus.time': '2026.10 — 至今',
    'edu.nus.name': '新加坡国立大学',
    'edu.nus.degree': '<strong>访问博士生</strong> · 计算机学院',
    'edu.nus.advisor': `合作导师：${yonghuiYang}、${chua}`,
    'edu.hfut.time': '2025.09 — 至今',
    'edu.hfut.name': '合肥工业大学',
    'edu.hfut.degree': '<strong>博士研究生</strong> · 计算机科学与技术',
    'edu.hfut.advisor': `导师：${leWu}`,
    'edu.ahu.name': '安徽大学',
    'edu.ahu.degree': '<strong>硕士</strong> · 计算机科学与技术',
    'edu.ahu.advisor': `导师：${yiwenZhang}、${leiSang}`,

    'exp.title': '实习经历',
    'exp.huawei.time': '2026.11 — 至今',
    'exp.huawei.name': '华为',
    'exp.huawei.role': '<strong>研究实习生</strong> · 新加坡',
    'exp.huawei.mentor': 'Mentor：Yunshan Ma',

    'honors.title': '荣誉奖项',
    'honor.1': '<strong>第 22 名 / 1,873</strong> · TAAC–KDD Cup 腾讯 Uni-Rec 挑战赛学术赛道',
    'honor.2': '<strong>优秀硕士学位论文</strong> · 安徽省计算机学会',
    'honor.3': '<strong>安徽省级优秀毕业生</strong> · <strong>前 2%</strong>',
    'honor.4': '优秀硕士学位论文培育项目',

    'service.title': '学术服务',
    'service.reviewer': '担任以下国际会议和期刊审稿人：',
    'service.projects': '参与多项国家级科研项目，包括国家自然科学基金（NSFC）项目，并多次在学术会议上进行研究报告与成果展示。',

    'footer.copyright': '© 2026 汪宇',
    'footer.updated': '最后更新：2026 年 12 月',
    'footer.top': '返回顶部 ↑',

    // Strings used by app.js when rendering publications
    'ui.group.lead': '本人一作及导师一作二作论文',
    'ui.group.coauthored': '合作论文',
    'ui.works': n => `${n} 篇`,
    'ui.showing': (shown, total) => `显示 ${shown} / ${total} 篇`,
    'ui.empty': '没有匹配的论文，请换个关键词或筛选条件。',
    'ui.paper': '论文 ↗',
    'ui.code': '代码 ↗',
    'ui.firstAuthor': '第一作者',
    'ui.advisorFirst': '第二作者 · 导师一作',
    'ui.scholarUpdated': date => `Google Scholar · 更新于 ${date}`,
    'ui.toggleTheme': '切换深色模式',
    'ui.toggleLang': 'Switch to English',
    'ui.backToTop': '返回顶部'
  };
})();
