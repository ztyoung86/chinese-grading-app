
import { useState } from 'react';
import { Modal, Input, Button, message, Select, Form } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import type { ModelConfig, ModelProvider } from '../services/llm/types';
import { DEFAULT_MODELS, PROVIDER_NAMES } from '../services/llm/types';
import { gradingService } from '../services/gradingService';

interface ModelSettingsProps {
  onConfigUpdate: (config: ModelConfig) => void;
}

export const ModelSettings = ({ onConfigUpdate }: ModelSettingsProps) => {
  const [visible, setVisible] = useState(() => !gradingService.getConfig().apiKey);
  const [config, setConfig] = useState<ModelConfig>(() => gradingService.getConfig());

  const handleSave = () => {
    if (!config.apiKey.trim()) {
      message.error('请输入 API Key');
      return;
    }
    
    gradingService.setConfig(config);
    onConfigUpdate(config);
    setVisible(false);
    message.success('模型配置已保存');
  };

  const handleProviderChange = (provider: ModelProvider) => {
    setConfig({
      ...config,
      provider,
      modelName: DEFAULT_MODELS[provider],
      // 切换 provider 时不清空 key，用户体验可能更好，或者清空也可以
      // 这里选择保留，如果用户切回来不用重输
    });
  };

  return (
    <>
      <Button icon={<SettingOutlined />} onClick={() => setVisible(true)}>
        模型设置
      </Button>
      <Modal
        title="模型设置"
        open={visible}
        onOk={handleSave}
        onCancel={() => setVisible(false)}
        okText="保存"
        cancelText="取消"
      >
        <Form layout="vertical">
          <Form.Item label="模型提供商">
            <Select
              value={config.provider}
              onChange={handleProviderChange}
              options={Object.entries(PROVIDER_NAMES).map(([value, label]) => ({
                value,
                label,
              }))}
            />
          </Form.Item>

          <Form.Item label="模型名称">
            <Input
              value={config.modelName}
              onChange={(e) => setConfig({ ...config, modelName: e.target.value })}
              placeholder={DEFAULT_MODELS[config.provider]}
            />
          </Form.Item>

          <Form.Item 
            label="API Key" 
            help={
              <span style={{ fontSize: 12 }}>
                API Key 将保存在本地浏览器中，仅用于请求对应的模型服务。
              </span>
            }
          >
            <Input.Password
              placeholder={`请输入 ${PROVIDER_NAMES[config.provider]} API Key`}
              value={config.apiKey}
              onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
              onPressEnter={handleSave}
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
