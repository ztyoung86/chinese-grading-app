
import type { GradingRule, GradingResult, CriterionScore } from '../types';
import type { ModelConfig, ModelProvider, LLMProvider } from './llm/types';
import { DEFAULT_MODELS } from './llm/types';
import { AnthropicProvider } from './llm/anthropic';
import { AliyunProvider } from './llm/aliyun';
import { ZhipuProvider } from './llm/zhipu';

export class GradingService {
  private config: ModelConfig = {
    provider: 'anthropic',
    apiKey: '',
    modelName: DEFAULT_MODELS.anthropic,
  };

  constructor() {
    this.loadConfig();
  }

  private loadConfig() {
    try {
      const savedConfig = localStorage.getItem('grading_model_config');
      if (savedConfig) {
        this.config = JSON.parse(savedConfig);
      } else {
        // 兼容旧的存储方式
        const oldApiKey = localStorage.getItem('claude_api_key');
        if (oldApiKey) {
          this.config = {
            provider: 'anthropic',
            apiKey: oldApiKey,
            modelName: DEFAULT_MODELS.anthropic,
          };
          this.saveConfig(this.config);
        }
      }
    } catch (e) {
      console.error('Failed to load config', e);
    }
  }

  setConfig(config: ModelConfig) {
    this.config = config;
    this.saveConfig(config);
  }

  private saveConfig(config: ModelConfig) {
    localStorage.setItem('grading_model_config', JSON.stringify(config));
    // 为了兼容性，如果是 anthropic，也保存到旧的 key
    if (config.provider === 'anthropic') {
      localStorage.setItem('claude_api_key', config.apiKey);
    }
  }

  getConfig(): ModelConfig {
    return { ...this.config };
  }

  private getProvider(provider: ModelProvider): LLMProvider {
    switch (provider) {
      case 'anthropic':
        return new AnthropicProvider();
      case 'aliyun':
        return new AliyunProvider();
      case 'zhipu':
        return new ZhipuProvider();
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  }

  async gradeAnswer(
    imageData: string,
    rule: GradingRule
  ): Promise<GradingResult> {
    if (!this.config.apiKey) {
      throw new Error('请先设置模型 API Key');
    }

    const criteriaDescriptions = rule.criteria
      .map(c => `${c.title}（${c.score}分）：${c.description}`)
      .join('\n');

    const prompt = `
你是一位专业的语文阅卷老师。请根据以下评分规则，对学生的答题截图进行评分：

题目：${rule.questionTitle}
题目描述：${rule.questionDescription}
总分：${rule.totalScore}分

评分规则：
${criteriaDescriptions}

请分析学生的答题内容，严格按照评分规则给出分数，并提供详细的评语。

请以JSON格式返回评分结果，格式如下：
{
  "score": 实际得分（数字）,
  "feedback": "总体评语",
  "details": [
    {
      "criterionId": "评分标准ID",
      "score": "该项得分",
      "comment": "该项评语"
    }
  ]
}

注意：
1. 总分不能超过${rule.totalScore}分
2. 每项评分标准的得分不能超过该标准设定的分值
3. 评语要具体、中肯，帮助学生理解
4. 必须只返回JSON格式，不要包含其他文字
`;

    try {
      console.log(`=== LLM Request (${this.config.provider} - ${this.config.modelName}) ===`);
      console.log('--- Prompt Start ---');
      console.log(prompt);
      console.log('--- Prompt End ---');

      const provider = this.getProvider(this.config.provider);
      const response = await provider.generateCompletion(imageData, prompt, this.config);
      
      console.log('--- LLM Response Start ---');
      console.log(response);
      console.log('--- LLM Response End ---');

      const content = response.content;

      // 解析返回的 JSON
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('无法解析评分结果');
      }

      const result = JSON.parse(jsonMatch[0]) as {
        score: number;
        feedback: string;
        details: CriterionScore[];
      };
      
      return {
        score: result.score,
        feedback: result.feedback,
        details: result.details.map((d: CriterionScore) => ({
          criterionId: d.criterionId,
          score: d.score,
          comment: d.comment,
        })),
      };
    } catch (error) {
      console.error('阅卷错误:', error);
      throw error;
    }
  }
}

export const gradingService = new GradingService();
