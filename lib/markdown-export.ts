import { DeconstructionResult, RegenerationResult } from "./schemas";

export function deconstructionToMarkdown(
  result: DeconstructionResult,
  originalText?: string
): string {
  const { deconstruction_table: dt, three_snowflakes: sf, emotion_curve: ec } = result;

  let md = `# AI 短篇小说拆解报告\n\n`;
  md += `> 由 AI 拆文工作台自动生成\n\n`;
  md += `---\n\n`;

  // 7维度拆解表
  md += `## 一、知乎实战拆解表\n\n`;

  md += `### 1. 基础信息\n${dt.basic_info}\n\n`;

  md += `### 2. 黄金开头（前500字）\n${dt.golden_opening}\n\n`;

  md += `### 3. 人设标签\n`;
  md += `- **女主**：${dt.characters.protagonist}\n`;
  md += `- **反派**：${dt.characters.villain}\n\n`;

  md += `### 4. 🚨 卡点/付费点\n`;
  md += `> ⚠️ ${dt.paywall_cliffhanger}\n\n`;

  md += `### 5. 剧情节奏图\n`;
  md += `| 阶段 | 内容 |\n|------|------|\n`;
  md += `| 起 (0-10%) | ${dt.pacing.qi_0_10} |\n`;
  md += `| 承 (10-40%) | ${dt.pacing.cheng_10_40} |\n`;
  md += `| 转 (40-80%) | ${dt.pacing.zhuan_40_80} |\n`;
  md += `| 合 (80-100%) | ${dt.pacing.he_80_100} |\n\n`;

  md += `### 6. 金句/情绪点\n`;
  dt.golden_quotes.forEach((q, i) => {
    md += `${i + 1}. "${q}"\n`;
  });
  md += `\n`;

  md += `### 7. 爆款归因分析\n${dt.analysis}\n\n`;

  md += `---\n\n`;

  // 三片雪花
  md += `## 二、逆向三片雪花\n\n`;

  md += `### 第一片：一句话核心梗\n${sf.snowflake_1}\n\n`;

  md += `### 第二片：四段式大纲\n${sf.snowflake_2}\n\n`;

  md += `### 第三片：核心场景列表\n`;
  sf.snowflake_3.forEach((scene, i) => {
    md += `${i + 1}. ${scene}\n`;
  });
  md += `\n`;

  md += `---\n\n`;

  // 情绪曲线
  md += `## 三、情绪曲线数据\n\n`;
  md += `| 剧情阶段 | 情绪张力 (1-10) |\n|---------|---------------|\n`;
  ec.forEach((point) => {
    const bar = "█".repeat(point.tension) + "░".repeat(10 - point.tension);
    md += `| ${point.stage} | ${bar} ${point.tension} |\n`;
  });
  md += `\n`;

  // 原文
  if (originalText) {
    md += `---\n\n`;
    md += `## 附录：原文\n\n`;
    md += originalText.substring(0, 5000);
    if (originalText.length > 5000) {
      md += `\n\n> ... (原文共 ${originalText.length} 字，此处截取前5000字)`;
    }
    md += `\n`;
  }

  return md;
}

export function regenerationToMarkdown(result: RegenerationResult): string {
  let md = `# 同频演化大纲\n\n`;
  md += `> 基于原作结构，在保持核心情绪节奏不变的前提下生成的替代大纲\n\n`;
  md += `---\n\n`;

  result.outlines.forEach((outline, i) => {
    md += `## 大纲 ${i + 1}：${outline.title}\n\n`;
    md += `**题材频道**：${outline.genre}\n\n`;
    md += `### 一句话核心梗\n${outline.snowflake_1}\n\n`;
    md += `### 四段式大纲\n${outline.snowflake_2}\n\n`;
    md += `### 核心场景\n`;
    outline.snowflake_3.forEach((scene, j) => {
      md += `${j + 1}. ${scene}\n`;
    });
    md += `\n---\n\n`;
  });

  return md;
}
