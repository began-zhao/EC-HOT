// 精选的门槛。评分标准本身写在 prompts/selection-score.md；这里只决定“多少分算入选”。
// 每篇资料由评分模型独立打两次分（0–100），两次之和 ≥ 2 × 门槛才成为精选候选；
// 确认新闻身份与新增价值后，由发布规则决定展示（见 docs/selection.md），卡片上显示两次的平均分。
// 门槛按信源分级区分：官方一手信源的门槛低一些，媒体和个人的高一些；信源类别再把某些高频但偏琐碎的源门槛抬高。
// 接入真实信源后，务必抽 100–200 条标注样本用 scripts/eval-selection.ts 重新校准（见 docs/selection.md）。

export const SELECTION = {
  /**
   * 信源分级 → 入选门槛（平均分）。分级在后台“信源”里给每个源设置：
   *   T1 官方一手（商务部/市场监管总局公告、平台规则中心、上市公司 IR 与财报公告）
   *   T1_5 官方账号、准官方生态号（主流电商平台官方公众号）
   *   T2 权威数据机构与深度商业媒体（Marketplace Pulse、魔镜洞察、晚点 LatePost、亿邦动力、天下网商、品牌方舟等）
   * 分级 EXCLUDE_MP 以及这里没有列出的分级，不参与精选评分（只进“全部动态”）。
   */
  thresholds: { T1: 60, T1_5: 65, T2: 76 } as Record<string, number>,
  /**
   * 信源类别 → 门槛下限。某些官方通知、数据机构或高频商业源发文频率高、例行动态多，
   * 老板只关心其中真正影响利润、合规与方向的拐点变化，就在后台“信源”里给它选一个类别，把门槛抬到不低于这里的数。
   *   platform_announcement 平台常规通知：日常规则小修、例行活动报名、个别违规公示等高频官号
   *   data_institution 数据与研究机构：电商大盘数据机构、平台生态与消费趋势月报源
   *   high_volume_media 高频商业快讯：日更条数多、夹杂小卖家杂闻的商业/跨境媒体（如雨果跨境）
   */
  classes: {
    platform_announcement: { label: "平台常规通知", threshold: 70 },
    data_institution: { label: "数据与研究机构", threshold: 74 },
    high_volume_media: { label: "高频商业快讯", threshold: 78 },
  } as Record<string, { label: string; threshold: number }>,
  /**
   * 没入选、但平均分高于这个数的资料，也用精选的写法（内容理解：标题、摘要、经营影响）来写，
   * 其余用更便宜的“标题摘要生成”。
   */
  understandFloor: 50,
  /**
   * 浏览“全部动态”（网页列表、接口和 RSS 的全部模式）只出平均分不低于这个数的资料，没评上分的照常出；
   * 搜索仍覆盖全部。用来把操作教程、单品八卦、软文通稿和低价值水稿挡在公共信息流外。
   */
  browseFloor: 50,
} as const;
