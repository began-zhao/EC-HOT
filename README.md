<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/echot-banner-dark.png">
    <img src="docs/assets/echot-banner-light.png" alt="ECHOT：国内电商每天的动静很多，真正影响生意的只有几条。淘宝天猫、抖音电商、拼多多等平台的动态经过预筛和双评分，汇成每天 08:00 的电商日报" width="100%">
  </picture>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-176b75?style=flat-square" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Node.js-24-176b75?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js 24">
  <img src="https://img.shields.io/badge/PostgreSQL-17-176b75?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL 17">
  <img src="https://img.shields.io/badge/Docker-Compose-176b75?style=flat-square&logo=docker&logoColor=white" alt="Docker Compose">
  <img src="https://img.shields.io/badge/%E6%97%A5%E6%8A%A5-%E6%AF%8F%E5%A4%A9%2008%3A00-b3402a?style=flat-square" alt="日报 每天 08:00">
</p>

<p align="center">
  <b>面向国内电商操盘手与服务商的高信噪比行业情报站。</b><br>
  自动采集平台规则、垂媒资讯与生态动态，经大模型去水筛选、独立双评分、事件归组与热度排行，每天 08:00 自动出刊《电商日报》。
</p>

<p align="center">
  <a href="#快速启动">快速启动</a> ·
  <a href="#它是怎么工作的">它是怎么工作的</a> ·
  <a href="#什么进精选什么被压下">精选标准</a> ·
  <a href="#公开出口">公开出口</a> ·
  <a href="#目录结构">目录结构</a>
</p>

<br>

## 定位与读者

| | |
|----|---|
| **聚焦平台** | 淘宝/天猫 · 抖音电商 · 拼多多 · 京东 · 小红书电商 · 微信小店/视频号 · 快手电商 · 美团闪购 · 1688 与产业带供应链 |
| **核心读者** | 品牌方 / 卖家操盘手，电商服务商 / SaaS / MCN 从业者 |
| **内容原则** | 压制品牌公关软文、卖课招商广告、消费者单品导购与无据传言；只展示事实摘要和原文链接，不全文搬运 |
| **出刊节奏** | 日报每天 08:00 · 周报每周一 10:00 · 月报每月 1 日 10:30 |

## 它是怎么工作的

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/echot-how-dark.png">
  <img src="docs/assets/echot-how-light.png" alt="六步：采集、预筛、两次评分、写作、事件归组、热点与成刊" width="100%">
</picture>

每条资讯进来先去重、再预筛；可能重要的，由评分模型按**重要性、新颖度、可信度、共鸣度、可执行性**五个维度独立打两次分，两次之和过门槛才进精选。入选的写成中文标题、摘要和推荐理由，再和其他报道归成事件、算进热度，最后按规则编进日报，周报、月报从日报里汇编。每一步的提示词都在 [`industry/prompts/`](industry/prompts/)，改标准不用改代码，详见 [精选与校准](docs/selection.md)。

### 事件归组与热度

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/echot-cluster-dark.png">
  <img src="docs/assets/echot-cluster-light.png" alt="平台公告、垂媒和公众号对同一条保证金新规的五篇报道归成一个事件，进入当前热点榜" width="100%">
</picture>

一条平台新规，规则中心发一篇公告，垂媒跟进解读十篇，公众号再讨论一天，读者只需要看到一次。ECHOT 把它们归成一个**事件**；**热度**按事件算：48 小时内每个独立来源只算一次，24 小时减半，所以排在前面的，是真正有很多人在说的事。详见 [事件归组](docs/grouping.md)。

## 什么进精选，什么被压下

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/echot-selection-dark.png">
  <img src="docs/assets/echot-selection-light.png" alt="会进精选：平台新规、流量机制变动、产品与工具发布、财报战报、运营实操；会被压下：公关软文、卖课招商、消费者导购、无据传言、例行公告。下方是按信源分级的入选门槛" width="100%">
</picture>

评分标准写在 [`industry/prompts/selection-score.md`](industry/prompts/selection-score.md)，门槛写在 [`industry/selection.ts`](industry/selection.ts)。图中门槛是初始值，接入真实信源后需要用标注样本重新校准（`scripts/eval-selection.ts`）。

## 公开出口

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/echot-outputs-dark.png">
  <img src="docs/assets/echot-outputs-light.png" alt="网站、RSS、公开 API、Agent Markdown 和 MCP 五种出口" width="100%">
</picture>

| 出口 | 地址 |
|---|---|
| 网站 | `/` 每日精选 · `/all` 全部动态 · `/hot` 48 小时热点榜 · `/daily` `/weekly` `/monthly` 日报/周报/月报 · `/topics` 主题页 |
| RSS | `/feed.xml` 等 |
| 公开 REST API | `/api/v1/*`，说明见 `/openapi-v1.json` |
| Agent Markdown | `/api/v1/agent` |
| MCP | `/api/mcp`（Streamable HTTP） |

### 支持的信源

在 [`industry/sources.json`](industry/sources.json) 或后台 `/admin/sources` 管理，详见 [信源](docs/sources.md)：

| 类型 | 说明 |
|---|---|
| `rss` | RSS / Atom 订阅 |
| `web_list` | 网页列表页 |
| `json_list` | JSON 接口 |
| `mp_account` | 微信公众号，需 `DAJIALA_KEY` |
| `x_search` | X 账号，需 `SOCIALDATA_API_KEY` |
| `external` | 外部脚本通过 `POST /api/ingest/items` 推送，需 `INGEST_TOKEN` |

## 快速启动

环境要求：Docker / Docker Compose、Node.js 24+。

```bash
# 1. 生成本地 .env（自动创建随机管理员密码与会话密钥，勿提交到 Git）
node scripts/init-env.ts --llm-key <你的模型 API Key>

# 2. 按需补充 .env 中的 LLM_BASE_URL / LLM_MODEL / DAJIALA_KEY / EMBEDDING_*

# 3. 启动 PostgreSQL、迁移初始化、API、Worker 与 Web
docker compose up -d --build
```

启动后访问：

- 前台页面：<http://localhost:3000>
- 管理后台：<http://localhost:3000/admin>（密码见 `.env` 中的 `ADMIN_PASSWORD`）
- 冒烟检查：`node scripts/smoke.ts --base http://localhost:3000`

更多部署方式见 [部署](docs/deploy.md)。

## 开发与检查

```bash
npm install
npm run typecheck
npm run test:standalone
npm run build -w @aihot/web
```

README 里的插图由 `node scripts/readme-images.ts` 生成（浅色、深色各一张），改了文案或配色后重新跑一遍即可。

## 目录结构

| 目录 | 作用 |
|---|---|
| [`industry/`](industry/) | 国内电商行业配置：`taxonomy.ts`（分类/标签/平台主体）、`topics.json`（36 个主题目录）、`sources.json`（信源配置）、`selection.ts`（入选门槛）、`wording.ts`（禁用夸张词）、`prompts/`（各步骤提示词） |
| [`site/`](site/) | 站点品牌与文案：`site.ts`（站名/文案/出刊时间）、`models.ts`（模型预设）、`brand/`（Logo 与报头 SVG）、`pages/`（使用规则与隐私说明）、`public/`（`robots.txt`/`manifest.webmanifest`/`openapi-v1.json`） |
| [`apps/`](apps/) | 运行进程：`apps/api`（Fastify 接口）、`apps/worker`（采集/分析/成刊后台）、`apps/web`（React Router SSR 网页） |
| [`packages/`](packages/) | 核心引擎：`packages/contracts`（共享契约）、`packages/backend`（采集、评审、聚簇、统一读取与发布层） |

## 运营信息与开源许可

- **运营主体**：咖飞
- **联系方式**：微信 `z-begun`
- **开源许可**：代码遵循 [MIT License](LICENSE)，引擎底层基于开源项目 [`KKKKhazix/AIHOT`](https://github.com/KKKKhazix/AIHOT) 构建；`ECHOT` 及 `AIHOT` 各自的名称与 Logo 标识不在代码许可范围内。
