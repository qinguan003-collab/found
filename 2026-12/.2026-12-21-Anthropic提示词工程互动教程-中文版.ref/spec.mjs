import { readFileSync } from "node:fs";

const MD = "D:/Obsidian_Rag/海外捕捞/2026-12/2026-12-21-Anthropic提示词工程互动教程-中文版.md";
const lines = readFileSync(MD, "utf-8").split("\n");

function findFrom(idx, prefix, text) {
  for (let i = idx; i < lines.length; i++) {
    if (lines[i].trim() === prefix + text) return i;
  }
  return -1;
}
function find(prefix, text) { return findFrom(0, prefix, text); }

// 每个工作表：[名称, 起始行, 结束行(不含)]
const H1 = (t) => find("# ", t);
const H2 = (t, from = 0) => findFrom(from, "## ", t);

const idxGuide   = H2("使用指南（Tutorial How-To）");
const idxIntro   = H2("简介与目录（Intro & Table of Contents）");
const idxCh1     = H1("第 1 章 基础提示词结构");
const idxCh2     = H1("第 2 章 清晰、直接");
const idxCh3     = H1("第 3 章 分配角色（角色提示）");
const idxCh4     = H1("第 4 章 数据与指令分离");
const idxCh5     = H1("第 5 章 输出格式化与替 Claude 说话");
const idxCh6     = H1("第 6 章 预认知（逐步思考）");
const idxCh7     = H1("第 7 章 使用示例（少样本提示）");
const idxCh8     = H1("第 8 章 避免幻觉");
const idxCh9     = H1("第 9 章 从零构建复杂提示词");
const idxApA     = H1("附录 A：超越标准提示 — 提示词链（Chaining Prompts）");
const idxApB     = H1("附录 B：函数调用（Function Calling）");
const idxApC     = H1("附录 C：搜索与检索（Search & Retrieval）");
const idxEnd     = H2("全文完");
const docEnd     = lines.length;

function practiceStart(from, to) { const p = H2("练习", from); return (p >= from && p < to) ? p : to; }
function sec9(t, from, to) { const p = H2(t, from); return (p >= from && p < to) ? p : to; }

const s9_1 = sec9("9.1 从零构建 — 职业教练聊天机器人", idxCh9, idxApA);
const s9_2 = sec9("9.2 法律服务复杂提示词", idxCh9, idxApA);
const s9_3 = sec9("9.3 金融服务复杂提示词（练习）", idxCh9, idxApA);
const s9_4 = sec9("9.4 编程复杂提示词（练习）", idxCh9, idxApA);
const s9_5 = sec9("9.5 恭喜与下一步", idxCh9, idxApA);

const sections = [
  ["01 使用指南", idxGuide, idxIntro],
  ["02 简介与目录", idxIntro, idxCh1],
  ["03 第1课-基础提示词结构-课程", idxCh1, practiceStart(idxCh1, idxCh2)],
  ["04 第1课-练习", practiceStart(idxCh1, idxCh2), idxCh2],
  ["05 第2课-清晰直接-课程", idxCh2, practiceStart(idxCh2, idxCh3)],
  ["06 第2课-练习", practiceStart(idxCh2, idxCh3), idxCh3],
  ["07 第3课-分配角色-课程", idxCh3, practiceStart(idxCh3, idxCh4)],
  ["08 第3课-练习", practiceStart(idxCh3, idxCh4), idxCh4],
  ["09 第4课-数据与指令分离-课程", idxCh4, practiceStart(idxCh4, idxCh5)],
  ["10 第4课-练习", practiceStart(idxCh4, idxCh5), idxCh5],
  ["11 第5课-输出格式化-课程", idxCh5, practiceStart(idxCh5, idxCh6)],
  ["12 第5课-练习", practiceStart(idxCh5, idxCh6), idxCh6],
  ["13 第6课-预认知-课程", idxCh6, practiceStart(idxCh6, idxCh7)],
  ["14 第6课-练习", practiceStart(idxCh6, idxCh7), idxCh7],
  ["15 第7课-使用示例-课程", idxCh7, practiceStart(idxCh7, idxCh8)],
  ["16 第7课-练习", practiceStart(idxCh7, idxCh8), idxCh8],
  ["17 第8课-避免幻觉-课程", idxCh8, practiceStart(idxCh8, idxCh9)],
  ["18 第8课-练习", practiceStart(idxCh8, idxCh9), idxCh9],
  ["19 第9课-职业教练聊天机器人", s9_1, s9_2],
  ["20 第9课-法律服务", s9_2, s9_3],
  ["21 第9课-金融服务", s9_3, s9_4],
  ["22 第9课-编程练习", s9_4, s9_5],
  ["23 第9课-毕业与下一步", s9_5, idxApA],
  ["24 附录A-提示词链", idxApA, idxApB],
  ["25 附录B-函数调用", idxApB, idxApC],
  ["26 附录C-搜索与检索", idxApC, docEnd],
];

function cell(v, style) {
  if (v === null || v === undefined || v === "") return { v: null, style };
  let s = String(v);
  // 以 = 开头的都是教学用公式示例文本（原表靠插件运行），加前导空格避免被当成真公式
  if (s.startsWith("=")) s = " " + s;
  return { v: s, style };
}

function buildRows(start, end) {
  const rows = [];
  const merges = [];
  let inCode = false;
  let codeBuf = [];
  function flushCode() {
    if (codeBuf.length) {
      const text = codeBuf.join("\n");
      const r = rows.length + 1;
      rows.push([cell("提示词原文", "label"), cell(text, "code")]);
      codeBuf = [];
    }
  }
  function push(title, label, text, style, merge) {
    const r = rows.length + 1;
    rows.push([cell(label, "label"), cell(text, style)]);
    if (merge) merges.push(`A${r}:B${r}`);
  }

  for (let i = start; i < end; i++) {
    const raw = lines[i];
    const t = raw.trim();
    if (t === "" ) { if (!inCode) continue; else { codeBuf.push(""); continue; } }

    if (t.startsWith("```")) {
      if (!inCode) { inCode = true; codeBuf = []; }
      else { inCode = false; flushCode(); }
      continue;
    }
    if (inCode) { codeBuf.push(raw); continue; }

    if (t === "---") { continue; }
    if (t.startsWith("# ")) {
      push(null, null, t.slice(2), "h1", true);
    } else if (t.startsWith("## ")) {
      push(null, null, t.slice(3), "h2", true);
    } else if (t.startsWith("### ")) {
      push(null, null, t.slice(4), "h3", true);
    } else if (t.startsWith("> ")) {
      push(null, "提示", t.slice(2), "note", false);
    } else if (t.startsWith("- ") || t.startsWith("• ")) {
      push(null, "•", t.replace(/^[-•]\s*/, ""), "body", false);
    } else if (/^\d+\.\s/.test(t)) {
      push(null, "步骤", t.replace(/^\d+\.\s*/, ""), "body", false);
    } else if (t.startsWith("| ")) {
      push(null, "表格", t, "table", false);
    } else if (t.startsWith("**") && t.endsWith("**") && t.indexOf("**", 2) === t.length - 2) {
      push(null, "要点", t.slice(2, -2), "boldline", false);
    } else {
      push(null, "正文", t, "body", false);
    }
  }
  flushCode();
  if (rows.length === 0) rows.push([cell("（本节无内容）", "body"), cell(null, "body")]);
  return { rows, merges };
}

const styles = {
  h1:       { bold: true, size: 16, color: "#FFFFFF", fill: "#2F5597", valign: "center", wrap: true },
  h2:       { bold: true, size: 13, color: "#FFFFFF", fill: "#4472C4", valign: "center", wrap: true },
  h3:       { bold: true, size: 11, color: "#2F5597", fill: "#D9E2F3", valign: "center", wrap: true },
  label:    { bold: true, size: 10, color: "#2F5597", fill: "#EEF3FA", valign: "top", wrap: true, align: "center" },
  body:     { size: 10, color: "#212121", valign: "top", wrap: true, align: "left" },
  boldline: { bold: true, size: 11, color: "#212121", valign: "top", wrap: true },
  note:     { size: 10, color: "#7F6000", fill: "#FFF2CC", valign: "top", wrap: true },
  code:     { size: 10, color: "#1A1A1A", fill: "#F2F2F2", font: "Consolas", valign: "top", wrap: true },
  table:    { size: 10, color: "#212121", font: "Consolas", valign: "top", wrap: true },
};

const sheets = sections.map(([name, s, e]) => {
  const { rows, merges } = buildRows(s, e);
  return {
    name,
    rows,
    merges,
    columns: { A: 12, B: 96 },
    freeze: { rows: 1, cols: 0 },
    styles,
  };
});

export default { sheets };
