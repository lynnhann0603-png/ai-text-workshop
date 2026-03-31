// 拆解结果完整类型定义

export interface Characters {
  protagonist: string;
  villain: string;
}

export interface Pacing {
  qi_0_10: string;
  cheng_10_40: string;
  zhuan_40_80: string;
  he_80_100: string;
}

export interface DeconstructionTable {
  basic_info: string;
  golden_opening: string;
  characters: Characters;
  paywall_cliffhanger: string;
  pacing: Pacing;
  golden_quotes: string[];
  analysis: string;
}

export interface ThreeSnowflakes {
  snowflake_1: string;
  snowflake_2: string;
  snowflake_3: string[];
}

export interface EmotionPoint {
  stage: string;
  tension: number;
}

export interface DeconstructionResult {
  deconstruction_table: DeconstructionTable;
  three_snowflakes: ThreeSnowflakes;
  emotion_curve: EmotionPoint[];
}

export interface RegenerationOutline {
  title: string;
  genre: string;
  snowflake_1: string;
  snowflake_2: string;
  snowflake_3: string[];
}

export interface RegenerationResult {
  outlines: RegenerationOutline[];
}

export interface HistoryItem {
  id: string;
  title: string;
  createdAt: string;
  originalText: string;
  result: DeconstructionResult | null;
  regeneration: RegenerationResult | null;
}

// Gemini JSON Schema for structured output
export const deconstructionSchema = {
  type: "object" as const,
  properties: {
    deconstruction_table: {
      type: "object" as const,
      properties: {
        basic_info: { type: "string" as const, description: "推测的知乎提问标题及主题" },
        golden_opening: { type: "string" as const, description: "前500字的具体冲突事件与情绪钩子" },
        characters: {
          type: "object" as const,
          properties: {
            protagonist: { type: "string" as const, description: "女主身份及核心性格" },
            villain: { type: "string" as const, description: "反派身份及极品特征" },
          },
          required: ["protagonist", "villain"],
        },
        paywall_cliffhanger: { type: "string" as const, description: "精准定位最可能设置付费截断的情节节点及悬念机制" },
        pacing: {
          type: "object" as const,
          properties: {
            qi_0_10: { type: "string" as const, description: "起：矛盾爆发点" },
            cheng_10_40: { type: "string" as const, description: "承：坏人作妖与女主暗中布局" },
            zhuan_40_80: { type: "string" as const, description: "转：爽点密集区/连环打脸细节" },
            he_80_100: { type: "string" as const, description: "合：反派下场与最终结局" },
          },
          required: ["qi_0_10", "cheng_10_40", "zhuan_40_80", "he_80_100"],
        },
        golden_quotes: {
          type: "array" as const,
          items: { type: "string" as const },
          description: "解气或拉仇恨的原话摘录",
        },
        analysis: { type: "string" as const, description: "从情绪价值角度分析此文的爆款基因" },
      },
      required: ["basic_info", "golden_opening", "characters", "paywall_cliffhanger", "pacing", "golden_quotes", "analysis"],
    },
    three_snowflakes: {
      type: "object" as const,
      properties: {
        snowflake_1: { type: "string" as const, description: "一句话核心梗(主角+困境+金手指+结局)" },
        snowflake_2: { type: "string" as const, description: "扩写为起承转合4个自然段，每段独占一行，段间用换行符分隔，格式为：起：...\n承：...\n转：...\n合：..." },
        snowflake_3: {
          type: "array" as const,
          items: { type: "string" as const },
          description: "10-15个核心场景/情节块",
        },
      },
      required: ["snowflake_1", "snowflake_2", "snowflake_3"],
    },
    emotion_curve: {
      type: "array" as const,
      items: {
        type: "object" as const,
        properties: {
          stage: { type: "string" as const, description: "剧情阶段名称" },
          tension: { type: "number" as const, description: "情绪张力1-10分" },
        },
        required: ["stage", "tension"],
      },
      description: "情绪曲线数据点",
    },
  },
  required: ["deconstruction_table", "three_snowflakes", "emotion_curve"],
};

export const regenerationSchema = {
  type: "object" as const,
  properties: {
    outlines: {
      type: "array" as const,
      items: {
        type: "object" as const,
        properties: {
          title: { type: "string" as const, description: "替代大纲标题" },
          genre: { type: "string" as const, description: "题材/频道描述" },
          snowflake_1: { type: "string" as const, description: "一句话核心梗" },
          snowflake_2: { type: "string" as const, description: "起承转合4段大纲，每段以[起：][承：][转：][合：]开头，段间用换行符分隔" },
          snowflake_3: {
            type: "array" as const,
            items: { type: "string" as const },
            description: "8-12个核心场景",
          },
        },
        required: ["title", "genre", "snowflake_1", "snowflake_2", "snowflake_3"],
      },
    },
  },
  required: ["outlines"],
};
