// 英文版用的行业词：类别、标签、主题和平台的英文名。键是 taxonomy.ts、topics.json 里的中文写法或 key；
// 换行业时和它们一起改。即使当前站点只开中文版，contracts/taxonomy.ts 与测试也会校验这里的完整映射。
import type { CATEGORIES } from "./taxonomy.ts";

type CategoryKey = (typeof CATEGORIES)[number]["key"];

/** 类别：筛选标签、分类 RSS 标题、日报栏目。 */
export const CATEGORY_EN: Record<CategoryKey, { label: string; feedLabel: string; section: string }> = {
  "platform-rules": { label: "Policy", feedLabel: "Policy & Compliance", section: "Policy & compliance" },
  industry: { label: "Channels", feedLabel: "Channels & Market", section: "Channels & market" },
  "trend-report": { label: "Trends", feedLabel: "Industry Trends", section: "Industry trends" },
  opinion: { label: "Insights", feedLabel: "Benchmarks & Insights", section: "Benchmarks & insights" },
};

/** 标签（含 TAG_DISPLAY 里给读者看的短词）。 */
export const TAG_EN: Record<string, string> = {
  // 分类标签
  平台新规: "Platform rules",
  "政策/合规": "Policy & compliance",
  政策合规: "Policy & compliance",
  "渠道/格局": "Channels & market",
  渠道格局: "Channels & market",
  "财报/战略": "Earnings & strategy",
  财报战略: "Earnings & strategy",
  "大促/战报": "Promotions & results",
  大促战报: "Promotions & results",
  "市场/数据": "Market data",
  市场数据: "Market data",
  "标杆/案例": "Benchmarks & cases",
  标杆案例: "Benchmarks & cases",
  "AI电商": "AI in e-commerce",
  "供应链/物流": "Supply chain & logistics",
  供应链物流: "Supply chain & logistics",
  行业观点: "Executive insights",
  其他: "Other",
  // 老板经营议题标签
  "费率/保证金": "Fees & deposits",
  费率保证金: "Fees & deposits",
  "售后/仅退款": "After-sales & refunds",
  售后规则: "After-sales & refunds",
  "税务/监管": "Tax & regulation",
  税务监管: "Tax & regulation",
  "国补/消费政策": "Consumer subsidies",
  国补政策: "Consumer subsidies",
  即时零售: "Instant retail",
  内容电商: "Content commerce",
  "出海/跨境": "Global & cross-border",
  出海跨境: "Global & cross-border",
  "价格/毛利": "Pricing & margins",
  价格毛利: "Pricing & margins",
  "AI提效": "AI efficiency",
  "618/双11": "618 & Double 11",
};

/** 主题（topics.json 的 slug）：名字和一句话介绍。 */
export const TOPIC_EN: Record<string, { name: string; definition: string }> = {
  // 核心平台
  taotian: { name: "Taobao & Tmall", definition: "Fee and deposit rules, after-sales shifts, earnings and channel strategy on Taobao and Tmall." },
  douyin: { name: "Douyin E-Commerce", definition: "Douyin shelf and content commerce shifts, take rates, return governance and corporate strategy." },
  jd: { name: "JD.com", definition: "JD retail and marketplace ecosystem, subsidies, instant retail expansion and financial updates." },
  pinduoduo: { name: "Pinduoduo", definition: "Pinduoduo merchant policies, subsidy strategy, fee and refund adjustments, and earnings." },
  xiaohongshu: { name: "Xiaohongshu E-Commerce", definition: "Xiaohongshu commercialization shifts, buyer ecosystem and brand conversion trends." },
  "wechat-shop": { name: "WeChat Shop / Channels", definition: "WeChat Shop ecosystem rules, social gifting growth, Channels commerce and private-domain retention." },
  amazon: { name: "Amazon", definition: "Amazon seller fee and ad take rates, FBA cost structure, compliance red lines and Amazon Haul." },
  "tiktok-shop": { name: "TikTok Shop", definition: "TikTok Shop global expansion, commission and compliance shifts, and social commerce dynamics." },
  // 老板必盯议题
  "fees-aftersales": { name: "Platform Fees & After-Sales", definition: "Commission rates, service fees, deposits, refund-only policies and return-insurance shifts." },
  "tax-compliance": { name: "Tax & Regulatory Compliance", definition: "E-commerce taxation, SAMR enforcement, consumer protection, ad compliance and subsidy policies." },
  "instant-retail": { name: "Instant Retail", definition: "On-demand retail battle among Meituan Instashopping, JD Now and Taobao Flash Delivery." },
  "global-channels": { name: "Global Expansion & Cross-Border", definition: "Amazon, TikTok Shop, Temu and SHEIN competition, tariff compliance and Chinese brand globalization." },
  "brand-cases": { name: "Brand Profit & Benchmarks", definition: "Consumer brand unit economics, earnings teardowns, turnaround lessons and postmortems." },
  "ai-ecommerce": { name: "AI Cost Efficiency", definition: "Proven AI organizational cost-reduction benchmarks and enterprise e-commerce adoption." },
};

/** 主题分组（topics.json 的 groups）。 */
export const TOPIC_GROUP_EN: Record<string, { name: string; blurb: string }> = {
  company: { name: "Core Platforms", blurb: "Track domestic and global e-commerce platforms' policy red lines, earnings and channel shifts" },
  field: { name: "Executive Issues", blurb: "Follow core commercial issues shaping margins, compliance and growth" },
};

/** 日报报头重点发布单位（RELEASE 为 null 时不展示，保留导出以兼容类型）。 */
export const RELEASE_UNIT_EN = { one: "policy update", many: "policy updates" };
