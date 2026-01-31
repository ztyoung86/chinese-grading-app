import { useState } from 'react';
import { Layout, Button, Space, Card, List, Typography, Progress, Modal, message } from 'antd';
import {
  FileTextOutlined,
  PlusOutlined,
  RocketOutlined,
  DownloadOutlined,
  SettingOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import type { GradingRule, StudentAnswer } from './types';
import { gradingService } from './services/gradingService';
import { RuleEditor } from './components/RuleEditor';
import { AnswerUploader } from './components/AnswerUploader';
import { ModelSettings } from './components/ModelSettings';

import type { ModelConfig } from './services/llm/types';

const { Header, Content } = Layout;
const { Title, Paragraph } = Typography;

function App() {
  const [rules, setRules] = useState<GradingRule[]>([]);
  const [currentRule, setCurrentRule] = useState<GradingRule | null>(null);
  const [answers, setAnswers] = useState<StudentAnswer[]>([]);
  const [editingRule, setEditingRule] = useState<GradingRule | null>(null);
  const [isGrading, setIsGrading] = useState(false);
  // apiKey 用于控制"开始阅卷"按钮的可用状态
  const [apiKey, setApiKey] = useState(() => gradingService.getConfig().apiKey);

  const handleConfigUpdate = (config: ModelConfig) => {
    setApiKey(config.apiKey);
  };

  const handleSaveRule = (rule: GradingRule) => {
    setRules([...rules, rule]);
    setCurrentRule(rule);
    setEditingRule(null);
    message.success('评分规则已保存');
  };

  const handleSelectRule = (rule: GradingRule) => {
    setCurrentRule(rule);
    setAnswers([]);
  };

  const handleGradeAll = async () => {
    if (!currentRule) {
      message.warning('请先选择评分规则');
      return;
    }

    if (answers.length === 0) {
      message.warning('请先上传学生答题');
      return;
    }

    setIsGrading(true);

    for (let i = 0; i < answers.length; i++) {
      const answer = answers[i];
      try {
        setAnswers(prev =>
          prev.map((a, idx) =>
            idx === i ? { ...a, status: 'grading' } : a
          )
        );

        // 将图片转换为 base64
        const base64 = await fileToBase64(answer.imageFile);

        const result = await gradingService.gradeAnswer(base64, currentRule);

        setAnswers(prev =>
          prev.map((a, idx) =>
            idx === i
              ? {
                  ...a,
                  score: result.score,
                  feedback: result.feedback,
                  status: 'completed',
                }
              : a
          )
        );
      } catch (error) {
        console.error('阅卷失败:', error);
        setAnswers(prev =>
          prev.map((a, idx) =>
            idx === i
              ? {
                  ...a,
                  status: 'error',
                  error: error instanceof Error ? error.message : '阅卷失败',
                }
              : a
          )
        );
      }
    }

    setIsGrading(false);
    message.success('阅卷完成');
  };

  const handleExport = () => {
    if (answers.length === 0) {
      message.warning('没有可导出的数据');
      return;
    }

    const data = {
      rule: currentRule,
      answers: answers.map(a => ({
        studentName: a.studentName,
        score: a.score,
        feedback: a.feedback,
        status: a.status,
        error: a.error,
      })),
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `阅卷结果-${currentRule?.questionTitle}-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    message.success('已导出结果');
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.onerror = reject;
    });
  };

  const completedCount = answers.filter(a => a.status === 'completed').length;
  const progress = (completedCount / answers.length) * 100;

  return (
    <Layout style={{ minHeight: '100vh', background: '#f5f5f5' }}>
      <Header style={{ background: '#fff', padding: '0 24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <FileTextOutlined style={{ fontSize: 24, color: '#1890ff' }} />
            <Title level={3} style={{ margin: 0 }}>
              语文自动阅卷系统
            </Title>
          </div>
          <Space>
            <ModelSettings onConfigUpdate={handleConfigUpdate} />
            <Button icon={<SettingOutlined />}>设置</Button>
          </Space>
        </div>
      </Header>

      <Content style={{ padding: 24 }}>
        {!currentRule ? (
          <Card>
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <FileTextOutlined style={{ fontSize: 72, color: '#1890ff', marginBottom: 16 }} />
                <Title level={2}>欢迎使用语文自动阅卷系统</Title>
                <Paragraph style={{ color: '#666', maxWidth: 600, margin: '0 auto' }}>
                  基于 AI 的智能阅卷系统，帮助您快速、准确地批阅学生的语文答卷。
                  只需设置评分规则，上传学生答题截图，即可自动完成阅卷。
                </Paragraph>
              </div>

              {rules.length === 0 ? (
                <Button
                  type="primary"
                  size="large"
                  icon={<PlusOutlined />}
                  onClick={() => setEditingRule({} as GradingRule)}
                >
                  创建评分规则
                </Button>
              ) : (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                    <Title level={3}>评分规则列表</Title>
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() => setEditingRule({} as GradingRule)}
                    >
                      新建规则
                    </Button>
                  </div>
                  <List
                    dataSource={rules}
                    renderItem={(rule) => (
                      <List.Item
                        actions={[
                          <Button type="primary" onClick={() => handleSelectRule(rule)}>
                            使用此规则
                          </Button>,
                        ]}
                      >
                        <List.Item.Meta
                          title={<strong>{rule.questionTitle}</strong>}
                          description={`${rule.questionDescription} (总分: ${rule.totalScore}分)`}
                        />
                      </List.Item>
                    )}
                  />
                </div>
              )}
            </Space>
          </Card>
        ) : (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <Card>
              <Space direction="vertical" size="small" style={{ width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <Title level={3} style={{ margin: 0 }}>
                      {currentRule.questionTitle}
                    </Title>
                    <Paragraph style={{ margin: '4px 0 0', color: '#666' }}>
                      {currentRule.questionDescription}
                    </Paragraph>
                  </div>
                  <Space>
                    <Button onClick={() => setCurrentRule(null)}>返回</Button>
                    <Button icon={<DownloadOutlined />} onClick={handleExport} disabled={answers.length === 0}>
                      导出结果
                    </Button>
                  </Space>
                </div>
                <div style={{ padding: '12px', background: '#f5f5f5', borderRadius: '4px' }}>
                  <strong>评分标准：</strong>
                  <List
                    size="small"
                    dataSource={currentRule.criteria}
                    renderItem={(c) => (
                      <List.Item style={{ padding: '4px 0' }}>
                        {c.title} ({c.score}分): {c.description}
                      </List.Item>
                    )}
                  />
                </div>
              </Space>
            </Card>

            <AnswerUploader answers={answers} onAnswersChange={setAnswers} />

            {answers.length > 0 && (
              <Card>
                <Space direction="vertical" size="large" style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Title level={4} style={{ margin: 0 }}>
                      阅卷进度 ({completedCount}/{answers.length})
                    </Title>
                    <Button
                      type="primary"
                      size="large"
                      icon={<RocketOutlined />}
                      onClick={handleGradeAll}
                      loading={isGrading}
                      disabled={!apiKey}
                    >
                      {isGrading ? '阅卷中...' : '开始阅卷'}
                    </Button>
                  </div>
                  <Progress percent={Math.round(progress)} status={isGrading ? 'active' : 'normal'} />

                  {answers.filter(a => a.status === 'completed').length > 0 && (
                    <div>
                      <Title level={4}>评分结果</Title>
                      <List
                        dataSource={answers.filter(a => a.status === 'completed')}
                        renderItem={(answer) => (
                          <List.Item
                            actions={[
                              <Button
                                type="link"
                                onClick={() => {
                                  Modal.info({
                                    title: `${answer.studentName} - 评分详情`,
                                    width: 600,
                                    content: (
                                      <div>
                                        <p>
                                          <strong>得分：</strong>
                                          <span style={{ fontSize: 24, color: '#52c41a' }}>
                                            {answer.score}
                                          </span>{' '}
                                          / {currentRule.totalScore} 分
                                        </p>
                                        <p>
                                          <strong>评语：</strong>
                                          <br />
                                          {answer.feedback}
                                        </p>
                                      </div>
                                    ),
                                  });
                                }}
                              >
                                查看详情
                              </Button>,
                            ]}
                          >
                            <List.Item.Meta
                              avatar={<CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a' }} />}
                              title={<strong>{answer.studentName}</strong>}
                              description={
                                <Space>
                                  <span>得分: {answer.score} 分</span>
                                  {answer.feedback && <span>{answer.feedback.substring(0, 50)}...</span>}
                                </Space>
                              }
                            />
                          </List.Item>
                        )}
                      />
                    </div>
                  )}

                  {answers.filter(a => a.status === 'error').length > 0 && (
                    <div>
                      <Title level={4}>阅卷失败</Title>
                      <List
                        dataSource={answers.filter(a => a.status === 'error')}
                        renderItem={(answer) => (
                          <List.Item>
                            <List.Item.Meta
                              title={<strong>{answer.studentName}</strong>}
                              description={<span style={{ color: '#ff4d4f' }}>{answer.error}</span>}
                            />
                          </List.Item>
                        )}
                      />
                    </div>
                  )}
                </Space>
              </Card>
            )}
          </Space>
        )}
      </Content>

      {editingRule && (
        <RuleEditor
          rule={editingRule.id ? editingRule : null}
          onSave={handleSaveRule}
          onCancel={() => setEditingRule(null)}
        />
      )}
    </Layout>
  );
}

export default App;
