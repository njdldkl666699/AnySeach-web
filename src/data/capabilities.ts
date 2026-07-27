import type { Capability } from '../types'

export const groupNames: Record<string, string> = {
  general: '通用',
  academic: '学术',
  code: '开发',
  business: '商业',
  finance: '金融',
  health: '健康',
  science: '科学与数据',
  legal: '法律与安全',
  travel: '出行与生活',
}

export const capabilities: Capability[] = [
  { tag: 'general.general', name: '通用搜索', description: '跨来源网页与公开信息', group: 'general' },
  { tag: 'resource.image', name: '图片搜索', description: '公开图片资源', group: 'general' },
  { tag: 'social_media.social_media', name: '社交媒体', description: '社交平台公开信息', group: 'general' },

  { tag: 'academic.search', name: '学术论文', description: '跨学科论文与开放获取链接', group: 'academic' },
  { tag: 'academic.preprint', name: '预印本', description: '计算机、物理、数学等预印本', group: 'academic' },
  { tag: 'academic.biomedical', name: '生物医学', description: 'MEDLINE 与 PMC 临床文献', group: 'academic' },
  { tag: 'academic.citation', name: '引用关系', description: 'DOI、PMID 与论文引用网络', group: 'academic', required: ['id'], paramsExample: { id: '10.1038/s41586-021-03819-2' } },
  { tag: 'academic.dataset', name: '科研数据集', description: 'Zenodo、Dryad 与 Figshare', group: 'academic' },

  { tag: 'code.doc', name: '开发文档', description: '指定库或框架的官方文档', group: 'code', required: ['library'], paramsExample: { library: 'vue' } },
  { tag: 'code.snippet', name: '代码片段', description: 'GitHub 仓库与代码片段', group: 'code' },

  { tag: 'business.company', name: '企业信息', description: '企业注册、LEI 与 SEC 信息', group: 'business' },
  { tag: 'business.jobs', name: '招聘职位', description: '通用、远程与联邦职位', group: 'business' },
  { tag: 'business.people', name: '企业联系人', description: '职位与企业域名联系人', group: 'business' },
  { tag: 'business.trade', name: '国际贸易', description: '进出口与双边贸易数据', group: 'business' },

  { tag: 'finance.quote', name: '市场行情', description: '股票、外汇、加密与商品行情', group: 'finance', required: ['type', 'symbol / cn_code'], paramsExample: { type: 'stock', symbol: 'AAPL' } },
  { tag: 'finance.news', name: '财经资讯', description: '新闻、快讯、公告与研报', group: 'finance', required: ['type'], paramsExample: { type: 'general' } },
  { tag: 'finance.fundamental', name: '公司基本面', description: '财报、估值与评级', group: 'finance', required: ['type', 'symbol / cn_code'], paramsExample: { type: 'overview', symbol: 'AAPL' } },
  { tag: 'finance.calendar', name: '财经日历', description: '财报、分红、IPO 与经济日历', group: 'finance', required: ['type'], paramsExample: { type: 'earnings' } },
  { tag: 'finance.macro', name: '宏观指标', description: 'GDP、CPI、利率与货币数据', group: 'finance', required: ['type'], paramsExample: { type: 'gdp' } },
  { tag: 'finance.screen', name: '股票筛选', description: '按行业与国家筛选股票或 ETF', group: 'finance', required: ['type'], paramsExample: { type: 'stock' } },

  { tag: 'health.drug', name: '药品信息', description: '药名、NDC 与 UPC 查询', group: 'health', required: ['type'], paramsExample: { type: 'name' } },
  { tag: 'health.stats', name: '公共卫生', description: '公共卫生统计数据', group: 'health' },
  { tag: 'health.trial', name: '临床试验', description: '临床试验注册与进展', group: 'health' },

  { tag: 'agriculture.fao', name: '农业统计', description: 'FAO 生产、贸易与价格数据', group: 'science' },
  { tag: 'energy.electricity', name: '电力市场', description: '电价、发电、排放与需求', group: 'science' },
  { tag: 'energy.production', name: '能源统计', description: '能源生产与消费数据', group: 'science' },
  { tag: 'environment.aqi', name: '空气质量', description: '全球城市空气质量指数', group: 'science' },
  { tag: 'ip.global', name: '全球专利', description: '专利、申请人和分类检索', group: 'science' },

  { tag: 'legal.case', name: '法院判决', description: '判决书、案卷与法官信息', group: 'legal' },
  { tag: 'legal.legislation', name: '立法进程', description: '美国国会法案进程', group: 'legal' },
  { tag: 'legal.statute', name: '法律法规', description: '多法域法规与历史版本', group: 'legal' },
  { tag: 'security.intel', name: '威胁情报', description: '域名、IP、URL 与文件哈希', group: 'legal', required: ['ioc'], paramsExample: { ioc: 'example.com' } },
  { tag: 'security.noise', name: '背景噪音', description: '互联网扫描噪音识别', group: 'legal', required: ['ip'], paramsExample: { ip: '8.8.8.8' } },
  { tag: 'security.scan', name: '恶意扫描', description: 'IOC 多引擎扫描结果', group: 'legal', required: ['ioc'], paramsExample: { ioc: 'example.com' } },
  { tag: 'security.vuln', name: '漏洞数据库', description: 'CVE、CPE 与安全公告', group: 'legal', required: ['type', 'value'], paramsExample: { type: 'cve', value: 'CVE-2024-3094' } },

  { tag: 'travel.flight', name: '机票搜索', description: '按航线与日期查询航班', group: 'travel', required: ['departure', 'arrival', 'date'], paramsExample: { departure: 'SHA', arrival: 'PEK', date: '2026-08-01' } },
  { tag: 'travel.flight_status', name: '航班动态', description: '航班计划与实时状态', group: 'travel', required: ['departure', 'arrival', 'date'], paramsExample: { departure: 'SHA', arrival: 'PEK', date: '2026-08-01' } },
  { tag: 'gaming.esports', name: '电竞数据', description: '英雄联盟玩家、比赛与排行', group: 'travel', required: ['type'], paramsExample: { type: 'leaderboard' } },
  { tag: 'gaming.store', name: 'Steam 游戏', description: 'Steam 商店游戏搜索', group: 'travel' },
  { tag: 'film.torrent', name: '影视资源', description: '影视资源索引', group: 'travel' },
]

export const groupedCapabilities = Object.keys(groupNames).map((key) => ({
  key,
  name: groupNames[key],
  items: capabilities.filter((item) => item.group === key),
}))

export const findCapability = (tag: string) => capabilities.find((item) => item.tag === tag)
