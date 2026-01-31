
import type { LLMProvider, ModelConfig, LLMResponse } from './types';

export class AnthropicProvider implements LLMProvider {
  async generateCompletion(
    imageData: string,
    prompt: string,
    config: ModelConfig
  ): Promise<LLMResponse> {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
        'max-tokens': '4096',
      },
      body: JSON.stringify({
        model: config.modelName,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: 'image/jpeg',
                  data: imageData,
                },
              },
              {
                type: 'text',
                text: prompt,
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Anthropic API 请求失败: ${error}`);
    }

    const data = await response.json();
    return {
      content: data.content[0].text,
    };
  }
}
