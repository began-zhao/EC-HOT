// 生成 README 用的插图（浅色、深色各一张），输出到 docs/assets/echot-*.png。
// 改了 README 里的说法或站点配色后重新跑：node scripts/readme-images.ts
// 只用本地字体和 Playwright 自带的 Chromium，不访问外部服务；图里的事件都是示意。

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const ROOT = resolve(import.meta.dirname, "..");
const OUT = join(ROOT, "docs", "assets");
const FONT = (weight: number) => pathToFileURL(join(ROOT, "assets", "og-fonts", `noto-sans-sc-${weight}.ttf`)).href;

// 与 apps/web/app/app.css 的浅色、深色变量保持一致。
const THEMES = {
  light: {
    bg: "#faf9f6", surface: "#ffffff", sunk: "#f3f3ef", ink: "#202a30", ink2: "#303c42", ink3: "#59656b", ink4: "#8a959a",
    line: "rgba(32,42,48,0.10)", lineSoft: "rgba(32,42,48,0.06)", accent: "#176b75", accentSoft: "rgba(23,107,117,0.09)",
    accentLine: "rgba(23,107,117,0.55)", hot: "#b3402a", hotSoft: "rgba(179,64,42,0.08)", amber: "#b7862f", flow: "rgba(32,42,48,0.16)",
    shadow: "0 1px 2px rgba(32,42,48,0.04), 0 8px 24px rgba(32,42,48,0.05)",
  },
  dark: {
    bg: "#13191c", surface: "#1a2226", sunk: "#182024", ink: "#e7eceb", ink2: "#d2dada", ink3: "#a5b0b3", ink4: "#7d8b91",
    line: "rgba(255,255,255,0.09)", lineSoft: "rgba(255,255,255,0.06)", accent: "#12ccd8", accentSoft: "rgba(18,204,216,0.12)",
    accentLine: "rgba(18,204,216,0.6)", hot: "#d86a52", hotSoft: "rgba(216,106,82,0.12)", amber: "#d3b26a", flow: "rgba(255,255,255,0.14)",
    shadow: "0 1px 2px rgba(0,0,0,0.3)",
  },
};
type Theme = keyof typeof THEMES;

const css = (theme: Theme) => {
  const t = THEMES[theme];
  return `
@font-face { font-family: "Noto SC"; font-weight: 400; src: url("${FONT(400)}"); }
@font-face { font-family: "Noto SC"; font-weight: 700; src: url("${FONT(700)}"); }
:root { --bg:${t.bg}; --surface:${t.surface}; --sunk:${t.sunk}; --ink:${t.ink}; --ink2:${t.ink2}; --ink3:${t.ink3}; --ink4:${t.ink4};
  --line:${t.line}; --line-soft:${t.lineSoft}; --accent:${t.accent}; --accent-soft:${t.accentSoft}; --accent-line:${t.accentLine};
  --hot:${t.hot}; --hot-soft:${t.hotSoft}; --amber:${t.amber}; --flow:${t.flow}; --shadow:${t.shadow}; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font-family: "Noto SC", "Microsoft YaHei", sans-serif; -webkit-font-smoothing: antialiased; }
.mono { font-family: "Cascadia Mono", "JetBrains Mono", Consolas, monospace; }
#card { width: 1000px; padding: 46px 50px 50px; background: var(--bg); }
.eyebrow { display: flex; align-items: center; gap: 14px; color: var(--accent); font: 700 12px/1 "Cascadia Mono", Consolas, monospace; letter-spacing: .32em; }
.eyebrow::before { content: ""; width: 22px; height: 1.5px; background: var(--accent); }
.head { display: flex; justify-content: space-between; align-items: flex-end; gap: 30px; }
h2 { margin: 16px 0 0; font-size: 33px; line-height: 1.25; font-weight: 700; letter-spacing: .01em; }
.side { text-align: right; color: var(--ink3); font-size: 14px; line-height: 1.75; }
.side code, code { font-family: "Cascadia Mono", Consolas, monospace; color: var(--accent); font-size: .95em; }
.panel { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; box-shadow: var(--shadow); }
.tag { display: inline-flex; align-items: center; height: 20px; padding: 0 8px; border-radius: 999px; font-size: 11.5px; background: var(--accent-soft); color: var(--accent); white-space: nowrap; }
.tag.hot { background: var(--hot-soft); color: var(--hot); }
.tag.mute { background: var(--sunk); color: var(--ink3); }
.foot { margin-top: 22px; color: var(--ink4); font-size: 12px; display: flex; justify-content: space-between; }
.wm { display: inline-flex; align-items: center; line-height: 1; font-weight: 700; }
.wm b { color: var(--ink); letter-spacing: -.03em; }
.wm i { display: inline-flex; align-items: center; justify-content: center; width: .42em; height: .42em; margin: 0 .2em; border-radius: 50%; background: var(--accent-soft); }
.wm i::after { content: ""; width: .22em; height: .22em; border-radius: 50%; background: var(--accent); }
.wm em { font-style: normal; color: var(--accent); letter-spacing: .01em; }
`;
};

const wordmark = (size: number) => `<span class="wm" style="font-size:${size}px"><b>EC</b><i></i><em>HOT</em></span>`;
const curve = (x1: number, y1: number, x2: number, y2: number) => {
  const mx = (x1 + x2) / 2;
  return `M${x1} ${y1} C${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
};

// ── 1. 头图 ────────────────────────────────────────────────
function banner() {
  const platforms = ["淘宝 / 天猫", "抖音电商", "拼多多", "京东", "小红书电商", "微信小店", "快手电商", "美团闪购", "1688 产业带"];
  const W = 470, H = 330, nodeX = 330, nodeY = 165, filterX = 240;
  const rows = platforms.map((name, i) => ({ name, y: 22 + i * 35.5 }));
  // 每个平台后面再跟几条细线，表示一家平台每天有很多条动态；大部分在门槛前停下，只有少数走到中间。
  const flows: string[] = [];
  rows.forEach((r, i) => {
    for (let k = 0; k < 4; k++) {
      const y1 = r.y + (k - 1.5) * 3;
      const passes = (i * 4 + k) % 7 === 2;
      const endY = nodeY + (y1 - nodeY) * (passes ? 0 : 0.55);
      if (passes) flows.push(`<path d="${curve(98, y1, nodeX - 22, nodeY)}" stroke="var(--accent-line)" stroke-width="1.6" fill="none"/>`);
      else flows.push(`<path d="${curve(98, y1, filterX, endY)}" stroke="var(--flow)" stroke-width="1" fill="none"/>`);
    }
  });
  const svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${flows.join("")}
    <line x1="${filterX}" y1="40" x2="${filterX}" y2="${H - 40}" stroke="var(--ink4)" stroke-width="1.2"/>
    <line x1="${filterX - 6}" y1="40" x2="${filterX + 6}" y2="40" stroke="var(--ink4)" stroke-width="1.2"/>
    <line x1="${filterX - 6}" y1="${H - 40}" x2="${filterX + 6}" y2="${H - 40}" stroke="var(--ink4)" stroke-width="1.2"/>
    <text x="${filterX}" y="${H - 18}" text-anchor="middle" font-size="11" fill="var(--ink3)">预筛 · 双评分</text>
    ${rows.map((r) => `<g><rect x="0" y="${r.y - 11}" width="96" height="22" rx="11" fill="var(--surface)" stroke="var(--line)"/>
      <text x="48" y="${r.y + 4}" text-anchor="middle" font-size="11.5" fill="var(--ink2)">${r.name}</text></g>`).join("")}
    <circle cx="${nodeX}" cy="${nodeY}" r="32" fill="none" stroke="var(--accent-soft)" stroke-width="10"/>
    <circle cx="${nodeX}" cy="${nodeY}" r="22" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>
    <path d="M${nodeX} ${nodeY - 9} L${nodeX + 2.6} ${nodeY - 2.6} L${nodeX + 9} ${nodeY} L${nodeX + 2.6} ${nodeY + 2.6} L${nodeX} ${nodeY + 9} L${nodeX - 2.6} ${nodeY + 2.6} L${nodeX - 9} ${nodeY} L${nodeX - 2.6} ${nodeY - 2.6}Z" fill="var(--accent)"/>
    <path d="M${nodeX + 22} ${nodeY} L${nodeX + 42} ${nodeY}" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>
    <g transform="translate(${nodeX + 46} ${nodeY - 78})">
      <rect width="92" height="156" rx="10" fill="var(--surface)" stroke="var(--line)"/>
      <text x="12" y="24" font-size="13" font-weight="700" fill="var(--hot)">电商日报</text>
      <text x="12" y="40" font-size="9.5" fill="var(--ink4)" class="mono">每天 08:00</text>
      <line x1="12" y1="50" x2="80" y2="50" stroke="var(--line)"/>
      ${[0, 1, 2, 3].map((i) => `<rect x="12" y="${60 + i * 22}" width="${[62, 52, 58, 40][i]}" height="5" rx="2.5" fill="var(--ink2)" opacity="${1 - i * 0.18}"/>
        <rect x="12" y="${70 + i * 22}" width="${[68, 60, 48, 56][i]}" height="3.5" rx="1.75" fill="var(--ink4)" opacity=".45"/>`).join("")}
    </g>
  </svg>`;
  return `<div id="card" style="padding:44px 50px 40px">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:24px">
      <div style="width:420px">
        ${wordmark(46)}
        <div style="margin-top:22px;font-size:29px;line-height:1.38;font-weight:700">国内电商每天的动静很多，<br><span style="color:var(--accent)">真正影响生意的，只有几条。</span></div>
        <p style="margin:16px 0 0;color:var(--ink3);font-size:14px;line-height:1.8">盯住平台规则、垂媒与生态动态，用大模型去水、独立打两次分，把同一件事的多篇报道归成一个事件，每天早上 8 点出一份《电商日报》。</p>
        <div style="margin-top:20px;display:flex;flex-wrap:wrap;gap:8px">
          <span class="tag">每日精选</span><span class="tag hot">48 小时热点榜</span><span class="tag">日报 · 周报 · 月报</span><span class="tag mute">RSS · API · MCP</span>
        </div>
      </div>
      ${svg}
    </div>
  </div>`;
}

// ── 2. 工作流程 ────────────────────────────────────────────
function how() {
  const ill = (i: number) => {
    const s = (body: string) => `<svg width="100%" viewBox="0 0 128 96" style="display:block;max-width:128px">${body}</svg>`;
    switch (i) {
      case 0: return s([0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
        const y = 8 + k * 11, o = (k * 23) % 60;
        return `<path d="M0 ${y} C 32 ${y - 5}, 64 ${y + 5}, 128 ${y}" stroke="var(--flow)" fill="none"/><rect x="${20 + o}" y="${y - 1.4}" width="22" height="2.8" rx="1.4" fill="var(--ink2)"/>`;
      }).join(""));
      case 1: return s([0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
        const y = 8 + k * 11, pass = k === 2 || k === 5;
        return pass ? `<line x1="0" y1="${y}" x2="128" y2="${y}" stroke="var(--accent)" stroke-width="1.6"/>` : `<line x1="0" y1="${y}" x2="80" y2="${y}" stroke="var(--flow)"/><circle cx="80" cy="${y}" r="2" fill="var(--ink4)"/>`;
      }).join("") + `<line x1="84" y1="2" x2="84" y2="94" stroke="var(--ink3)" stroke-width="1.2"/>`);
      case 2: return s(`<rect x="2" y="6" width="46" height="28" rx="14" fill="var(--surface)" stroke="var(--line)"/><text x="25" y="25" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink2)" class="mono">78</text>
        <rect x="2" y="44" width="46" height="28" rx="14" fill="var(--surface)" stroke="var(--line)"/><text x="25" y="63" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink2)" class="mono">74</text>
        <path d="${curve(48, 20, 76, 39)}M48 58 C 62 58, 62 39, 76 39" stroke="var(--ink4)" fill="none"/>
        <rect x="76" y="24" width="50" height="30" rx="15" fill="var(--accent-soft)" stroke="var(--accent)"/><text x="101" y="44" text-anchor="middle" font-size="15" font-weight="700" fill="var(--accent)" class="mono">76</text>
        <text x="2" y="92" font-size="10.5" fill="var(--ink3)" class="mono">78+74 ≥ 2×76</text>`);
      case 3: return s(`<rect x="4" y="4" width="120" height="86" rx="9" fill="var(--surface)" stroke="var(--line)"/>
        <circle cx="16" cy="17" r="3" fill="var(--accent)"/><rect x="24" y="15" width="34" height="4" rx="2" fill="var(--ink4)" opacity=".5"/>
        <rect x="14" y="28" width="84" height="7" rx="2" fill="var(--ink2)"/>
        <rect x="14" y="42" width="100" height="3.5" rx="1.75" fill="var(--ink4)" opacity=".45"/><rect x="14" y="50" width="92" height="3.5" rx="1.75" fill="var(--ink4)" opacity=".45"/><rect x="14" y="58" width="66" height="3.5" rx="1.75" fill="var(--ink4)" opacity=".45"/>
        <rect x="14" y="74" width="26" height="9" rx="4.5" fill="var(--accent-soft)"/><rect x="44" y="74" width="26" height="9" rx="4.5" fill="var(--accent-soft)"/>`);
      case 4: return s([0, 1, 2, 3, 4].map((k) => {
        const y = 8 + k * 20;
        return `<rect x="0" y="${y - 7}" width="20" height="14" rx="4" fill="var(--surface)" stroke="var(--line)"/><path d="${curve(20, y, 94, 48)}" stroke="var(--accent-line)" fill="none" ${k === 4 ? 'stroke-dasharray="3 3"' : ""}/>`;
      }).join("") + `<circle cx="106" cy="48" r="13" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.8"/><circle cx="106" cy="48" r="4" fill="var(--accent)"/>`);
      default: return s([0, 1, 2, 3].map((k) => `<text x="2" y="${16 + k * 19}" font-size="12" font-weight="700" fill="${k < 3 ? "var(--hot)" : "var(--ink4)"}" class="mono">${k + 1}</text><rect x="18" y="${9 + k * 19}" width="${[70, 56, 42, 26][k]}" height="6" rx="3" fill="var(--ink2)" opacity="${1 - k * 0.2}"/>`).join("")
        + `<text x="100" y="17" font-size="10" fill="var(--accent)" font-weight="700">新</text><line x1="0" y1="80" x2="128" y2="80" stroke="var(--line)"/><text x="2" y="94" font-size="10.5" fill="var(--ink3)" class="mono">08:00 日报</text>`);
    }
  };
  const steps = [
    ["采集", "RSS、网页列表、JSON 接口、公众号、X 账号和外部脚本推送；同一篇只留一份。"],
    ["预筛", "先问一句：跟国内电商经营有关吗？卖课招商、单品导购在这里就拦下。"],
    ["两次评分", "重要性、新颖度、可信度、共鸣度、可执行性五个维度，独立打两次分，过门槛才入选。"],
    ["写作", "中文标题、事实摘要、推荐理由和标签；只放摘要和原文链接，不搬全文。"],
    ["事件归组", "平台公告、垂媒、公众号说的同一件事归成一个事件，后续进展挂在后面。"],
    ["热点与成刊", "按独立来源算热度；每天 08:00 出日报，周一出周报，每月 1 日出月报。"],
  ];
  return `<div id="card">
    <div class="head">
      <div><div class="eyebrow">HOW IT WORKS</div><h2>一条资讯，怎么走进一份日报</h2></div>
      <div class="side">每一步的提示词都在 <code>industry/prompts/</code><br>改标准，不用改代码</div>
    </div>
    <div class="panel" style="margin-top:30px;display:grid;grid-template-columns:repeat(6,1fr)">
      ${steps.map(([title, desc], i) => `<div style="padding:22px 16px 24px;${i ? "border-left:1px solid var(--line-soft)" : ""}">
        ${ill(i)}
        <div class="mono" style="margin-top:16px;color:var(--accent);font-size:12px;font-weight:700">0${i + 1}</div>
        <div style="margin-top:6px;font-size:18px;font-weight:700">${title}</div>
        <div style="margin-top:8px;color:var(--ink3);font-size:12.5px;line-height:1.75">${desc}</div>
      </div>`).join("")}
    </div>
  </div>`;
}

// ── 3. 事件归组与热度 ──────────────────────────────────────
function cluster() {
  const sources = [
    { from: "平台规则中心", tag: "一手", title: "关于调整部分类目商家保证金标准的公告" },
    { from: "亿邦动力", title: "某平台下调类目保证金，中小商家减负" },
    { from: "派代 / 电商派", title: "保证金新规解读：哪些类目受影响、何时生效" },
    { from: "网经社", title: "某平台保证金调整，商家资金压力有望缓解" },
    { from: "公众号", tag: "讨论", dashed: true, title: "“保证金降了，但这几个条款要注意”" },
  ];
  const cardH = 72, gap = 14, H = sources.length * cardH + (sources.length - 1) * gap;
  const nodeX = 440, nodeY = H / 2;
  const lines = sources.map((s, i) => {
    const y = i * (cardH + gap) + cardH / 2;
    return `<path d="${curve(330, y, nodeX - 30, nodeY)}" stroke="var(--accent-line)" stroke-width="1.4" fill="none" ${s.dashed ? 'stroke-dasharray="4 4"' : ""}/><circle cx="330" cy="${y}" r="3" fill="var(--accent)"/>`;
  }).join("");
  const hot = [
    { t: "某平台调整保证金标准", src: ["平", "亿", "派", "网"], n: 27, mark: `<span class="tag">新</span>` },
    { t: "某平台上线 AI 数字人工具", src: ["抖", "钛"], n: 19, mark: "↗" },
    { t: "多平台公布双 11 大促战报", src: ["联", "网"], n: 13, mark: "↗" },
    { t: "某产业带白牌出海案例复盘", src: ["人"], n: 6, mark: "—" },
  ];
  const dot = (c: string, k: number) => `<span style="display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;margin-left:-5px;border:2px solid var(--surface);font-size:10px;font-weight:700;color:#fff;background:${["#176b75", "#8a6a3b", "#4f6b8a", "#6b4f8a"][k % 4]}">${c}</span>`;
  return `<div id="card">
    <div class="eyebrow">CLUSTERING &amp; HEAT</div>
    <h2>同一件事，只出现一次；说的人越多，排得越靠前</h2>
    <div style="position:relative;margin-top:36px;height:${H}px">
      <svg style="position:absolute;inset:0" width="900" height="${H}" viewBox="0 0 900 ${H}">
        ${lines}
        <circle cx="${nodeX}" cy="${nodeY}" r="44" fill="none" stroke="var(--accent-soft)" stroke-width="12"/>
        <circle cx="${nodeX}" cy="${nodeY}" r="30" fill="var(--surface)" stroke="var(--accent)" stroke-width="2"/>
        <circle cx="${nodeX}" cy="${nodeY}" r="7" fill="var(--accent)"/>
        <text x="${nodeX}" y="${nodeY + 70}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--accent)">一个事件</text>
        <text x="${nodeX}" y="${nodeY + 90}" text-anchor="middle" font-size="12" fill="var(--ink3)">5 个独立来源</text>
        <path d="${curve(nodeX + 30, nodeY, 520, 70)}" stroke="var(--accent)" stroke-width="1.8" fill="none"/>
        <path d="M512 64 L521 70 L512 76" stroke="var(--accent)" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      </svg>
      ${sources.map((s, i) => `<div class="panel" style="position:absolute;left:0;top:${i * (cardH + gap)}px;width:326px;height:${cardH}px;padding:12px 16px;${s.dashed ? "border-style:dashed;box-shadow:none" : ""}">
        <div style="display:flex;align-items:center;gap:8px;color:var(--ink4);font-size:11.5px;letter-spacing:.06em">${s.from}${s.tag ? `<span class="tag ${s.dashed ? "mute" : ""}">${s.tag}</span>` : ""}</div>
        <div style="margin-top:7px;font-size:14px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${s.title}</div>
      </div>`).join("")}
      <div style="position:absolute;left:530px;top:0;width:370px">
        <div class="panel" style="padding:16px 18px 6px">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px"><b><span style="color:var(--hot)">●</span> 当前热点</b><span style="color:var(--ink4);font-size:12px">过去 48 小时</span></div>
          ${hot.map((h, i) => `<div style="display:flex;align-items:center;gap:10px;padding:11px 0;${i ? "border-top:1px solid var(--line-soft)" : "margin-top:6px"}">
            <span class="mono" style="width:12px;font-weight:700;color:${i < 3 ? "var(--hot)" : "var(--ink4)"}">${i + 1}</span>
            <span style="flex:1;font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${h.t}</span>
            <span style="display:inline-flex;padding-left:5px">${h.src.map(dot).join("")}</span>
            <span style="width:56px;text-align:right;font-size:11px;color:var(--ink4)"><b class="mono" style="font-size:14px;color:var(--ink)">${h.n}</b> 热度</span>
            <span style="width:22px;text-align:center;color:var(--hot);font-size:12px">${h.mark}</span>
          </div>`).join("")}
        </div>
        <div style="margin-top:18px;display:grid;gap:12px;font-size:12.5px;line-height:1.7;color:var(--ink3)">
          <div><b class="mono" style="color:var(--accent)">01</b> <b style="color:var(--ink)">找候选</b>：用标题摘要的向量，在最近两周里找可能是同一件事的报道。</div>
          <div><b class="mono" style="color:var(--accent)">02</b> <b style="color:var(--ink)">判关系</b>：模型判断是同一件事、后续进展，还是两件事；写入前再复核一遍。</div>
          <div><b class="mono" style="color:var(--accent)">03</b> <b style="color:var(--ink)">算热度</b>：48 小时内每个独立来源只算一次，24 小时减半；一家发十篇也只算一次。</div>
        </div>
      </div>
    </div>
    <div class="foot"><span>图中事件与数字均为示意，不是真实报道。</span><span class="mono">ECHOT</span></div>
  </div>`;
}

// ── 4. 收什么，压什么 ──────────────────────────────────────
function selection() {
  const keep = [
    ["新规", "佣金、保证金、费率与售后规则调整", "平台规则中心、监管与税务的新政"],
    ["新规", "推荐算法、流量机制和全站推广变动", "直接改变投流和自然流量的分配方式"],
    ["产品", "商家后台、投放工具、SaaS / AI 工具发布", "正式上线或重大升级，不收概念预告"],
    ["行业", "财报业绩、大促战报、投融资与人事", "有可核对的数字和明确的主体"],
    ["实操", "可复用的投流、直播与种草打法复盘", "带数据和方法拆解，能照着做"],
  ];
  const drop = [
    ["品牌公关软文", "没有 GMV、成本、方法拆解的“亮相峰会、荣获大奖”"],
    ["卖课与招商广告", "“揭秘月入百万”“加群领资料”“招募代运营”"],
    ["消费者导购", "好物清单、拼单优惠、单店折扣预告"],
    ["无据传言", "“某平台要凉了”之类的情绪宣泄和小道消息"],
    ["例行琐碎公告", "常规报名提醒、个别店铺违规公示"],
  ];
  const tiers = [["T1 官方一手", 60, "平台规则中心、监管部门、上市公司 IR"], ["T1.5 官方账号", 65, "平台官方公众号、头部服务商官方号"], ["T2 媒体与个人", 76, "电商垂媒、操盘手专栏、行业研究者"]] as const;
  const row = (title: string, desc: string, kept: boolean) => `<div style="display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--line-soft)">
    <span style="width:18px;height:18px;flex:none;margin-top:2px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;${kept ? "background:var(--accent-soft);color:var(--accent)" : "background:var(--hot-soft);color:var(--hot)"}">${kept ? "✓" : "✕"}</span>
    <div style="flex:1"><div style="font-size:13.5px;${kept ? "font-weight:700" : "color:var(--ink3)"}">${title}</div><div style="margin-top:3px;font-size:12px;color:var(--ink4);line-height:1.6">${desc}</div></div>
  </div>`;
  const pos = (v: number) => `${(v - 40) / 60 * 100}%`;
  return `<div id="card">
    <div class="head">
      <div><div class="eyebrow">SIGNAL vs NOISE</div><h2>什么进精选，什么被压下</h2></div>
      <div class="side">写给品牌方 / 卖家操盘手和服务商 / SaaS / MCN 从业者<br>标准写在 <code>industry/prompts/selection-score.md</code></div>
    </div>
    <div style="margin-top:30px;display:grid;grid-template-columns:1fr 1fr;gap:20px">
      <div class="panel" style="padding:20px 22px 8px">
        <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">会进精选</b><span class="tag">影响生意的事实</span></div>
        <div style="margin-top:12px">${keep.map(([tag, text, desc]) => row(`<span class="tag" style="margin-right:8px">${tag}</span>${text}`, desc, true)).join("")}</div>
      </div>
      <div class="panel" style="padding:20px 22px 8px">
        <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">会被压下</b><span class="tag hot">噪声压制</span></div>
        <div style="margin-top:12px">${drop.map(([title, desc]) => row(title, desc, false)).join("")}</div>
      </div>
    </div>
    <div class="panel" style="margin-top:20px;padding:18px 22px">
      <div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:14px">入选门槛（两次评分的平均分）</b><span style="font-size:12px;color:var(--ink4)">按信源分级，接入真实信源后用标注样本重新校准</span></div>
      <div style="position:relative;margin-top:14px;height:66px">
        <div style="position:absolute;left:0;right:0;top:30px;height:6px;border-radius:3px;background:var(--sunk)"></div>
        <div style="position:absolute;left:${pos(60)};right:0;top:30px;height:6px;border-radius:3px;background:linear-gradient(90deg,var(--accent-soft),var(--accent))"></div>
        ${[40, 50, 60, 70, 80, 90, 100].map((v) => `<span class="mono" style="position:absolute;top:46px;left:${pos(v)};transform:translateX(-50%);font-size:10px;color:var(--ink4)">${v}</span>`).join("")}
        ${tiers.map(([name, v], i) => `<span style="position:absolute;top:24px;left:${pos(v)};transform:translateX(-50%);width:18px;height:18px;border-radius:50%;background:var(--surface);border:3px solid var(--accent)"></span>
          <span style="position:absolute;top:0;left:${pos(v)};transform:translateX(${i === 0 ? "calc(-100% + 6px)" : "-6px"});white-space:nowrap;font-size:11.5px;font-weight:700;color:var(--accent)">${name} · ${v}</span>`).join("")}
      </div>
      <div style="margin-top:12px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;font-size:12px;line-height:1.6;color:var(--ink3)">${tiers.map(([name, , desc]) => `<div><b style="color:var(--ink2)">${name}</b><br>${desc}</div>`).join("")}</div>
    </div>
  </div>`;
}

// ── 5. 公开出口 ────────────────────────────────────────────
function outputs() {
  const icon = (i: number) => {
    const p = [
      `<rect x="3" y="5" width="22" height="18" rx="3"/><line x1="3" y1="10" x2="25" y2="10"/><circle cx="7" cy="7.5" r=".6"/>`,
      `<path d="M6 22a0 0 0 0 1 0 0"/><circle cx="7" cy="21" r="1.6"/><path d="M5 13a10 10 0 0 1 10 10M5 7a16 16 0 0 1 16 16"/>`,
      `<path d="M10 8 5 14l5 6M18 8l5 6-5 6M15.5 6l-3 16"/>`,
      `<rect x="5" y="4" width="18" height="20" rx="2.5"/><path d="M9 10h10M9 14h10M9 18h6"/>`,
      `<circle cx="14" cy="14" r="4"/><path d="M14 4v6M14 18v6M4 14h6M18 14h6"/>`,
    ][i];
    return `<svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="var(--accent)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  };
  const outs = [
    ["网站", "/  /hot  /daily", "每日精选、全部动态、48 小时热点榜、日报周报月报和 36 个主题页。"],
    ["RSS 订阅", "/feed.xml", "按精选或类别订阅，放进任何 RSS 阅读器，不用注册。"],
    ["公开 API", "/api/v1/*", "精选、热点、事件、日报周报月报，说明见 /openapi-v1.json。"],
    ["Agent Markdown", "/api/v1/agent", "给大模型直接读的 Markdown：最新、搜索、热点、日报。"],
    ["MCP 服务", "/api/mcp", "Streamable HTTP MCP，接进支持 MCP 的客户端就能问。"],
  ];
  const code = (lines: string[]) => lines.map((l) => l.startsWith("#") ? `<div style="color:var(--ink4)">${l}</div>` : `<div>${l.replace(/^(\$ )/, '<span style="color:var(--accent)">$ </span>')}</div>`).join("");
  return `<div id="card">
    <div class="head">
      <div><div class="eyebrow">OUTPUTS</div><h2>一份内容，人和 Agent 都能直接拿</h2></div>
      <div class="side">所有出口都从同一个读取层出数据<br>内容匿名公开，读者打开页面不触发模型调用</div>
    </div>
    <div style="margin-top:30px;display:grid;grid-template-columns:repeat(5,1fr);gap:14px">
      ${outs.map(([name, path, desc], i) => `<div class="panel" style="padding:18px 16px 20px">
        ${icon(i)}
        <div style="margin-top:12px;font-size:15.5px;font-weight:700">${name}</div>
        <div class="mono" style="margin-top:6px;font-size:11.5px;color:var(--accent)">${path}</div>
        <div style="margin-top:10px;font-size:12px;color:var(--ink3);line-height:1.7">${desc}</div>
      </div>`).join("")}
    </div>
    <div style="margin-top:16px;display:grid;grid-template-columns:1.25fr 1fr;gap:14px">
      <div class="panel mono" style="padding:16px 20px;font-size:12.5px;line-height:1.9;color:var(--ink2);white-space:pre">${code([
        "# 最新一期日报（JSON）",
        "$ curl https://你的域名/api/v1/dailies/latest",
        "# 当前热点，给 Agent 读的 Markdown",
        "$ curl https://你的域名/api/v1/agent/hot",
      ])}</div>
      <div class="panel mono" style="padding:16px 20px;font-size:12.5px;line-height:1.9;color:var(--ink2);white-space:pre">${code([
        "# MCP 客户端配置",
        `{ "mcpServers": { "echot": {`,
        `    "url": "https://你的域名/api/mcp" } } }`,
      ])}</div>
    </div>
  </div>`;
}

const IMAGES = { banner, how, cluster, selection, outputs };

mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "echot-readme-"));
const browser = await chromium.launch({ channel: "chromium" });
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 2 });
  for (const [name, render] of Object.entries(IMAGES)) {
    for (const theme of Object.keys(THEMES) as Theme[]) {
      const file = join(tmp, `${name}-${theme}.html`);
      writeFileSync(file, `<!doctype html><html><head><meta charset="utf-8"><style>${css(theme)}</style></head><body>${render()}</body></html>`);
      await page.goto(pathToFileURL(file).href);
      await page.evaluate(() => document.fonts.ready);
      const out = join(OUT, `echot-${name}-${theme}.png`);
      await page.locator("#card").screenshot({ path: out });
      console.log(out);
    }
  }
} finally {
  await browser.close();
  rmSync(tmp, { recursive: true, force: true });
}
