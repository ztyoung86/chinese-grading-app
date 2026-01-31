
import type { LLMProvider, ModelConfig, LLMResponse } from './types';

export class AliyunProvider implements LLMProvider {
  async generateCompletion(
    imageData: string,
    prompt: string,
    config: ModelConfig
  ): Promise<LLMResponse> {
    const response = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: config.modelName,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${imageData}`,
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
      throw new Error(`阿里云 API 请求失败: ${error}`);
    }

    const data = await response.json();
    return {
      content: data.choices[0].message.content,
    };
  }
}
