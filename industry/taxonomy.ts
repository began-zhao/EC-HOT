// 消费品牌与电商一号位商业简报的分类体系：四个决策维度、老板核心经营议题标签、主流海内外平台名录，以及防止张冠李戴的身份词典。
// 换行业或调整词表时：CATEGORIES 的 key 会出现在网址里（/all?category=…），上线后不要再改；标签和名录可以随时增减。

/**
 * 网页上的类别（筛选栏、卡片角标、RSS 分类订阅）。key 是网址和接口里的身份，上线后不要改。
 * section 是日报里的分节标题（几个类别可以共用一节，按这里的顺序排）；guide 告诉结构抽取模型这一类收什么、
 * 和相邻类别的边界在哪（总的归类原则写在 prompts/structure.md 里）。
 * commentary 标出评论/标杆类：日报写过的事又有评论或复盘类的后续报道，只占一行快讯（报道它的信源够多时除外）。
 * 没归上类的资料在日报里放进第一个 key 为 industry 的类别所在的节（没有就放最后一节）。
 * tagColor 是飞书推送卡片里跟在标题后面的这一类小标签的颜色（飞书 text_tag 的颜色名）。
 * feedLabel 是分类 RSS 标题里的名字（不写就用 label）。公开接口、RSS 和 MCP 里要把一类并进另一类发布，写在站点设置里（site/site.ts 的 PUBLIC_CATEGORIES）。
 */
export const CATEGORIES = [
  {
    key: "platform-rules",
    tagColor: "indigo",
    label: "政策红线",
    feedLabel: "政策与红线",
    section: "政策与红线",
    guide: "主流电商平台直接影响商家利润与经营红线的佣金/费率/保证金、仅退款与售后规则、核心流量与商业化机制大改，以及国家层面的电商税务、市场监管、消保、广告法、产品质量抽检与消费补贴/关税合规新政。常规大促报名或微小按钮改动不归此类。",
  },
  {
    key: "industry",
    tagColor: "orange",
    label: "渠道格局",
    feedLabel: "渠道与格局",
    section: "渠道与格局",
    guide: "主流海内外电商平台及核心商业基础设施（淘天、抖音、京东、拼多多、小红书、微信小店、美团闪购、Amazon、TikTok Shop、Temu、SHEIN 等）的季度财报业绩、重大战略与组织调整、618/双11 大盘战报、即时零售与海外渠道扩张、供应链物流大事件、投融资并购与监管处罚。",
  },
  {
    key: "trend-report",
    tagColor: "violet",
    label: "行业趋势",
    feedLabel: "行业与趋势",
    section: "行业与趋势",
    guide: "由权威调研机构、统计部门或平台官方发布的电商大盘增速、市场份额、消费分级与价格带迁移、高增长消费赛道宏观数据报告，以及 Amazon/TikTok Shop 等海外电商市场结构性趋势研究。",
  },
  {
    key: "opinion",
    tagColor: "purple",
    label: "标杆洞察",
    feedLabel: "标杆与洞察",
    section: "标杆与洞察",
    guide: "头部消费品牌与电商品牌的盈利模型、破局增长、渠道转型或踩坑深度复盘，经过业务验证的 AI 组织降本增效标杆案例，以及平台高管、头部品牌创始人或一线商业研究者的战略研判与深度访谈。普通一线后台操作教程与无数据软文不归此类。",
    commentary: true,
  },
] as const satisfies ReadonlyArray<{ key: string; tagColor: string; label: string; feedLabel?: string; section: string; guide: string; commentary?: true }>;

/**
 * 报头重点发布计数：当前设成 null，日报报头不单独展示该计数字段。
 */
export const RELEASE: { category: string; tag: string; unit: string } | null = null;

/** 周报月报的总述可以直接写、不必在报道里找到出处的行业通用词（小写）。站名会自动算进去。 */
export const PLAIN_TERMS: readonly string[] = [
  "gmv", "roi", "roas", "ctr", "cvr", "uv", "pv", "sku", "spu", "asp",
  "erp", "crm", "saas", "mcn", "kol", "koc", "ugc", "pgc",
  "o2o", "b2b", "b2c", "c2m", "oem", "odm", "ai", "kpi", "ipo", "ceo", "app", "api",
];

/**
 * 内容理解一步给每篇资料判的“内容类型”（写在 prompts/content-understanding.md 里，改了类型要同步改那份提示词）。
 * 评分提示词（prompts/selection-score.md）按类型给五个维度不同的权重。
 */
export const ITEM_TYPES = [
  "policy_rule",
  "product_tool",
  "industry_event",
  "data_report",
  "playbook_method",
  "opinion_analysis",
  "case_study",
] as const;

// ── 标签词表（修改时需同步更新 industry/prompts/content-understanding.md） ──────────────

/** 每篇资料的第一个标签必须是这些“分类标签”之一。 */
export const CATEGORY_TAGS = [
  "平台新规", "政策/合规", "渠道/格局", "财报/战略", "大促/战报",
  "市场/数据", "标杆/案例", "AI电商", "供应链/物流", "行业观点", "其他",
] as const;

/** 可选的主题标签（纵轴：老板跨品类必盯的核心经营议题）。 */
export const TOPIC_TAGS = [
  "费率/保证金", "售后/仅退款", "税务/监管", "国补/消费政策",
  "即时零售", "内容电商", "出海/跨境", "价格/毛利", "AI提效", "618/双11",
] as const;

/** 可选的实体标签（国内外主流电商与出海渠道平台）。 */
export const ENTITY_TAGS = [
  "淘宝/天猫", "抖音电商", "拼多多", "京东", "小红书电商",
  "微信小店", "快手电商", "美团闪购", "Amazon", "TikTok Shop", "Temu", "SHEIN",
] as const;

/** 模型常写的近义词，统一成词表里的写法。 */
export const TAG_SYNONYMS: Readonly<Record<string, string>> = {
  // 分类近义词
  平台规则: "平台新规", 规则调整: "平台新规", 规则变更: "平台新规", 新规: "平台新规", 政策红线: "平台新规",
  监管: "政策/合规", 政策: "政策/合规", 法规: "政策/合规", 消保: "政策/合规", 合规: "政策/合规",
  行业动态: "渠道/格局", 商业动态: "渠道/格局", 公司动态: "渠道/格局", 渠道格局: "渠道/格局", 渠道: "渠道/格局", 生态: "渠道/格局", 流量: "渠道/格局", 算法: "渠道/格局",
  财报: "财报/战略", 投融资: "财报/战略", 融资: "财报/战略", 并购: "财报/战略", "财报/投融资": "财报/战略", 战略: "财报/战略",
  大促: "大促/战报", 战报: "大促/战报",
  数据报告: "市场/数据", 行业趋势: "市场/数据", 消费趋势: "市场/数据", 市场份额: "市场/数据", "品类/消费": "市场/数据", "品类/趋势": "市场/数据",
  标杆: "标杆/案例", 案例: "标杆/案例", 品牌案例: "标杆/案例", 商业复盘: "标杆/案例", 复盘: "标杆/案例", "运营/实操": "标杆/案例",
  "AI+电商": "AI电商", "ai电商": "AI电商", 人工智能电商: "AI电商", "产品/工具": "AI电商",
  供应链: "供应链/物流", 物流: "供应链/物流", 快递: "供应链/物流", 仓配: "供应链/物流",
  观点: "行业观点", 访谈: "行业观点", 评论: "行业观点", 洞察: "行业观点",
  // 经营议题近义词
  费率: "费率/保证金", 保证金: "费率/保证金", 佣金: "费率/保证金",
  仅退款: "售后/仅退款", 售后: "售后/仅退款", 运费险: "售后/仅退款",
  税务: "税务/监管", 税务合规: "税务/监管", 市场监管: "税务/监管", 反垄断: "税务/监管", 抽检: "税务/监管",
  国补: "国补/消费政策", 以旧换新: "国补/消费政策", 补贴: "国补/消费政策", 消费券: "国补/消费政策",
  小时达: "即时零售", 闪电仓: "即时零售", 闪购: "即时零售",
  直播电商: "内容电商", 直播: "内容电商", 短视频: "内容电商", 店播: "内容电商", 达播: "内容电商", 种草: "内容电商",
  出海: "出海/跨境", 品牌出海: "出海/跨境", 跨境电商: "出海/跨境", 跨境: "出海/跨境", 关税: "出海/跨境", 海外市场: "出海/跨境", 海外趋势: "出海/跨境",
  价格战: "价格/毛利", 毛利: "价格/毛利", 定价: "价格/毛利", 利润: "价格/毛利", 降本: "价格/毛利",
  双11: "618/双11", "618": "618/双11", 双十一: "618/双11",
  // 平台实体近义词
  淘宝: "淘宝/天猫", 天猫: "淘宝/天猫", 淘天: "淘宝/天猫", 淘天集团: "淘宝/天猫",
  抖音: "抖音电商", 抖店: "抖音电商",
  小红书: "小红书电商", 薯店: "小红书电商",
  微信: "微信小店", 视频号小店: "微信小店", 视频号: "微信小店",
  快手: "快手电商", 美团: "美团闪购",
  亚马逊: "Amazon", amazon: "Amazon", tiktok: "TikTok Shop", "TikTok": "TikTok Shop",
  temu: "Temu", 希音: "SHEIN", shein: "SHEIN",
};

/** 网页前端展示的标签名：把内部斜杠写法换成自然短词，null 表示不对读者展示（存储、接口与后台仍保留原标签）。 */
export const TAG_DISPLAY: Readonly<Record<string, string | null>> = {
  "政策/合规": "政策合规",
  "渠道/格局": "渠道格局",
  "财报/战略": "财报战略",
  "大促/战报": "大促战报",
  "市场/数据": "市场数据",
  "标杆/案例": "标杆案例",
  "供应链/物流": "供应链物流",
  "费率/保证金": "费率保证金",
  "售后/仅退款": "售后规则",
  "税务/监管": "税务监管",
  "国补/消费政策": "国补政策",
  "出海/跨境": "出海跨境",
  "价格/毛利": "价格毛利",
};

// ── 国内外核心电商与出海平台 ──────────────────────────────────────────────────────────────────

/**
 * 平台主题：id → 显示名、卡片上显示的标签（null 表示只用 entity:<id> 归类）、别名。
 * aliases 给结构抽取模型看；orgNames 是这家平台发消息时开头用的组织名，
 * 在它自己的主题页上读者知道说的是谁，可以省去；otherNames 是官方账号名、子业务/营销系统名。
 */
export const ENTITIES: Record<string, { name: string; displayTag: string | null; aliases: string[]; orgNames?: string[]; otherNames?: string[] }> = {
  taotian: { name: "淘天（淘宝/天猫）", displayTag: "淘宝/天猫", aliases: ["淘天", "淘宝", "天猫", "Taobao", "Tmall"], orgNames: ["淘天集团", "淘宝", "天猫", "阿里巴巴"], otherNames: ["千牛", "阿里妈妈", "淘宝闪购", "淘宝小时达", "淘工厂"] },
  douyin: { name: "抖音电商", displayTag: "抖音电商", aliases: ["抖音电商", "抖店", "字节电商"], orgNames: ["抖音电商", "抖音", "字节跳动"], otherNames: ["巨量引擎", "巨量千川", "精选联盟", "抖音商城"] },
  pinduoduo: { name: "拼多多", displayTag: "拼多多", aliases: ["拼多多", "PDD", "多多买菜"], orgNames: ["拼多多", "拼多多集团"], otherNames: ["百亿补贴", "多多推广"] },
  jd: { name: "京东", displayTag: "京东", aliases: ["京东", "JD", "京东零售"], orgNames: ["京东", "京东集团", "京东零售"], otherNames: ["京东物流", "京准通", "京麦", "京东秒送", "京东外卖"] },
  xiaohongshu: { name: "小红书电商", displayTag: "小红书电商", aliases: ["小红书电商", "小红书", "薯店"], orgNames: ["小红书", "小红书电商"], otherNames: ["小红书买手", "蒲公英", "聚光平台"] },
  "wechat-shop": { name: "微信小店 / 视频号", displayTag: "微信小店", aliases: ["微信小店", "视频号小店", "视频号电商", "微信电商"], orgNames: ["微信", "腾讯", "微信小店团队"], otherNames: ["视频号", "微信小店", "腾讯广告"] },
  kuaishou: { name: "快手电商", displayTag: "快手电商", aliases: ["快手电商", "快手小店", "快手"], orgNames: ["快手", "快手电商"], otherNames: ["磁力金牛", "快分销"] },
  meituan: { name: "美团闪购 / 即时零售", displayTag: "美团闪购", aliases: ["美团闪购", "美团", "歪马送酒", "小象超市"], orgNames: ["美团", "美团闪购"], otherNames: ["美团优选", "美团外卖"] },
  amazon: { name: "Amazon（亚马逊）", displayTag: "Amazon", aliases: ["Amazon", "亚马逊"], orgNames: ["Amazon", "亚马逊", "亚马逊全球开店"], otherNames: ["Amazon Haul", "FBA", "Prime"] },
  "tiktok-shop": { name: "TikTok Shop", displayTag: "TikTok Shop", aliases: ["TikTok Shop", "TikTok电商", "TTS"], orgNames: ["TikTok", "TikTok Shop"] },
  temu: { name: "Temu", displayTag: "Temu", aliases: ["Temu", "拼多多跨境"], orgNames: ["Temu"] },
  shein: { name: "SHEIN（希音）", displayTag: "SHEIN", aliases: ["SHEIN", "希音"], orgNames: ["SHEIN", "希音"] },
};

/**
 * 身份词典：摘要和标题里出现的平台，必须在原文里也出现过，否则退回原标题、丢掉摘要（防止模型张冠李戴）。
 */
export const IDENTITY_LEXICON: ReadonlyArray<{ id: string; name: string; patterns: RegExp[] }> = [
  { id: "taotian", name: "淘天（淘宝/天猫）", patterns: [/淘宝|天猫|淘天|千牛|阿里妈妈|淘工厂|\btaobao\b|\btmall\b/i] },
  { id: "douyin", name: "抖音电商", patterns: [/抖音电商|抖店|巨量千川|巨量引擎|精选联盟|抖音/i] },
  { id: "pinduoduo", name: "拼多多", patterns: [/拼多多|\bpdd\b|多多买菜|多多推广/i] },
  { id: "jd", name: "京东", patterns: [/京东|京麦|京准通|京东秒送|\bjd\.com\b/i] },
  { id: "xiaohongshu", name: "小红书电商", patterns: [/小红书|薯店|蒲公英|聚光平台/i] },
  { id: "wechat-shop", name: "微信小店 / 视频号", patterns: [/微信小店|视频号小店|视频号电商|微信生态|视频号/i] },
  { id: "kuaishou", name: "快手电商", patterns: [/快手电商|快手小店|磁力金牛|快分销|快手/i] },
  { id: "meituan", name: "美团闪购", patterns: [/美团闪购|小象超市|美团优选|美团/i] },
  { id: "amazon", name: "Amazon（亚马逊）", patterns: [/亚马逊|\bamazon\b/i] },
  { id: "tiktok-shop", name: "TikTok Shop", patterns: [/tiktok\s?shop|\btiktok\b/i] },
  { id: "temu", name: "Temu", patterns: [/(?<![A-Za-z])temu(?![A-Za-z])/i] },
  { id: "shein", name: "SHEIN（希音）", patterns: [/(?<![A-Za-z])shein(?![A-Za-z])|希音/i] },
];

/** 这些域名上的文章，发布方就是对应的平台。 */
export const PUBLISHER_DOMAINS: ReadonlyArray<{ entityId: string; domains: readonly string[] }> = [
  { entityId: "taotian", domains: ["taobao.com", "tmall.com", "alimama.com", "rule.taobao.com"] },
  { entityId: "douyin", domains: ["jinritemai.com", "oceanengine.com"] },
  { entityId: "pinduoduo", domains: ["pinduoduo.com"] },
  { entityId: "jd", domains: ["jd.com", "jdcloud.com"] },
  { entityId: "xiaohongshu", domains: ["xiaohongshu.com"] },
  { entityId: "kuaishou", domains: ["kuaishou.com"] },
  { entityId: "meituan", domains: ["meituan.com"] },
  { entityId: "amazon", domains: ["aboutamazon.com", "sell.amazon.com"] },
];

/** 原文里的这些写法也算提到了对应平台。 */
export const IDENTITY_CONTEXT_ALIASES: ReadonlyArray<{ entityId: string; pattern: RegExp }> = [
  { entityId: "taotian", pattern: /淘天集团|阿里电商|淘宝闪购/i },
  { entityId: "wechat-shop", pattern: /微信小店|腾讯视频号/i },
  { entityId: "douyin", pattern: /抖店服务市场|抖音商城/i },
  { entityId: "jd", pattern: /京东秒送|京东零售/i },
];
