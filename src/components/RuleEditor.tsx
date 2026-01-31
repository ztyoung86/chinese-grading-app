import { useState } from 'react';
import { Button, Input, InputNumber, Space, List, Modal, Form, message } from 'antd';
import { PlusOutlined, DeleteOutlined, SaveOutlined } from '@ant-design/icons';
import type { GradingRule, Criterion } from '../types';

interface RuleEditorProps {
  rule: GradingRule | null;
  onSave: (rule: GradingRule) => void;
  onCancel: () => void;
}

export const RuleEditor = ({ rule, onSave, onCancel }: RuleEditorProps) => {
  const [form] = Form.useForm();
  const [criteria, setCriteria] = useState<Criterion[]>(
    rule?.criteria || [{ id: 'initial', title: '', description: '', score: 10 }]
  );

  const addCriterion = () => {
    setCriteria([
      ...criteria,
      { id: Date.now().toString(), title: '', description: '', score: 10 },
    ]);
  };

  const removeCriterion = (id: string) => {
    if (criteria.length === 1) {
      message.warning('至少需要一个评分标准');
      return;
    }
    setCriteria(criteria.filter(c => c.id !== id));
  };

  const updateCriterion = (id: string, field: keyof Criterion, value: string | number) => {
    setCriteria(criteria.map(c => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const totalScore = criteria.reduce((sum, c) => sum + (c.score || 0), 0);

      const newRule: GradingRule = {
        id: rule?.id || Date.now().toString(),
        questionTitle: values.questionTitle,
        questionDescription: values.questionDescription,
        criteria: criteria,
        totalScore,
        createdAt: rule?.createdAt || new Date().toISOString(),
      };

      onSave(newRule);
    } catch (error) {
      console.error('保存失败:', error);
    }
  };

  return (
    <Modal
      open={true}
      title={rule ? '编辑评分规则' : '新建评分规则'}
      onCancel={onCancel}
      width={800}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          取消
        </Button>,
        <Button key="save" type="primary" icon={<SaveOutlined />} onClick={handleSave}>
          保存规则
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" initialValues={rule || {}}>
        <Form.Item
          label="题目名称"
          name="questionTitle"
          rules={[{ required: true, message: '请输入题目名称' }]}
        >
          <Input placeholder="例如：阅读理解题" />
        </Form.Item>

        <Form.Item
          label="题目描述"
          name="questionDescription"
          rules={[{ required: true, message: '请输入题目描述' }]}
        >
          <Input.TextArea rows={3} placeholder="描述题目的具体内容" />
        </Form.Item>
      </Form>

      <div style={{ marginBottom: 16 }}>
        <Space style={{ marginBottom: 8 }}>
          <span style={{ fontWeight: 600 }}>评分标准</span>
          <Button type="primary" size="small" icon={<PlusOutlined />} onClick={addCriterion}>
            添加标准
          </Button>
        </Space>
        <div style={{ color: '#999', fontSize: 12 }}>
          总分: {criteria.reduce((sum, c) => sum + (c.score || 0), 0)} 分
        </div>
      </div>

      <List
        dataSource={criteria}
        renderItem={(criterion, index) => (
          <List.Item
            key={criterion.id}
            style={{ display: 'block', marginBottom: 8, padding: '12px', border: '1px solid #d9d9d9', borderRadius: '4px' }}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <Space>
                <span style={{ fontWeight: 600 }}>评分点 {index + 1}</span>
                <Input
                  placeholder="评分项名称"
                  value={criterion.title}
                  onChange={(e) => updateCriterion(criterion.id, 'title', e.target.value)}
                  style={{ width: 200 }}
                />
                <InputNumber
                  placeholder="分值"
                  value={criterion.score}
                  onChange={(value) =>
                    updateCriterion(criterion.id, 'score', value ?? 0)
                  }
                  min={0}
                  max={100}
                  style={{ width: 100 }}
                />
                <span>分</span>
                <Button
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => removeCriterion(criterion.id)}
                />
              </Space>
              <Input.TextArea
                placeholder="评分说明"
                value={criterion.description}
                onChange={(e) => updateCriterion(criterion.id, 'description', e.target.value)}
                rows={2}
              />
            </Space>
          </List.Item>
        )}
      />
    </Modal>
  );
};
