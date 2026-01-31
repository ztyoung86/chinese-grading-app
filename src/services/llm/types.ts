
export type ModelProvider = 'anthropic' | 'aliyun' | 'zhipu';

export interface ModelConfig {
  provider: ModelProvider;
  apiKey: string;
  modelName: string;
}

export const DEFAULT_MODELS: Record<ModelProvider, string> = {
  anthropic: 'claude-3-5-sonnet-20241022',
  aliyun: 'qwen-vl-max',
  zhipu: 'glm-4v-flash',
};

export const PROVIDER_NAMES: Record<ModelProvider, string> = {
  anthropic: 'Claude (Anthropic)',
  aliyun: '通义千问 (阿里云)',
  zhipu: '智谱 AI (GLM)',
};

export interface LLMResponse {
  content: string;
}

export interface LLMProvider {
  generateCompletion(
    imageData: string,
    prompt: string,
    config: ModelConfig
  ): Promise<LLMResponse>;
}
