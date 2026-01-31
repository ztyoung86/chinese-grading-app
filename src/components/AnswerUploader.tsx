import { useCallback, type ChangeEvent } from 'react';
import { message, Card, List, Image, Space, Button, Tag, Input } from 'antd';
import { UploadOutlined, DeleteOutlined } from '@ant-design/icons';
import { useDropzone } from 'react-dropzone';
import type { StudentAnswer } from '../types';

interface AnswerUploaderProps {
  answers: StudentAnswer[];
  onAnswersChange: (answers: StudentAnswer[]) => void;
}

export const AnswerUploader = ({ answers, onAnswersChange }: AnswerUploaderProps) => {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const newAnswers: StudentAnswer[] = acceptedFiles.map((file, index) => ({
        id: `${Date.now()}-${index}`,
        studentName: file.name.replace(/\.[^/.]+$/, ''),
        imageFile: file,
        imageUrl: URL.createObjectURL(file),
        status: 'pending',
      }));

      onAnswersChange([...answers, ...newAnswers]);
      message.success(`成功添加 ${acceptedFiles.length} 份答题`);
    },
    [answers, onAnswersChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
    },
  });

  const removeAnswer = (id: string) => {
    const answer = answers.find(a => a.id === id);
    if (answer) {
      URL.revokeObjectURL(answer.imageUrl);
    }
    onAnswersChange(answers.filter(a => a.id !== id));
  };

  const updateStudentName = (id: string, name: string) => {
    onAnswersChange(answers.map(a => (a.id === id ? { ...a, studentName: name } : a)));
  };

  const getStatusTag = (status: StudentAnswer['status']) => {
    const statusMap = {
      pending: { color: 'default', text: '待评分' },
      grading: { color: 'processing', text: '评分中' },
      completed: { color: 'success', text: '已完成' },
      error: { color: 'error', text: '错误' },
    };
    const { color, text } = statusMap[status];
    return <Tag color={color}>{text}</Tag>;
  };

  return (
    <Card title="学生答题上传" style={{ marginBottom: 16 }}>
      <div
        {...getRootProps()}
        style={{
          border: '2px dashed #d9d9d9',
          borderRadius: '8px',
          padding: '40px',
          textAlign: 'center',
          cursor: 'pointer',
          backgroundColor: isDragActive ? '#e6f7ff' : '#fafafa',
          marginBottom: 16,
        }}
      >
        <input {...getInputProps()} />
        <UploadOutlined style={{ fontSize: 48, color: '#1890ff' }} />
        <p style={{ marginTop: 16, marginBottom: 0 }}>
          {isDragActive ? '拖放图片到此处' : '拖放图片到此处，或点击选择文件'}
        </p>
        <p style={{ color: '#999', marginTop: 8 }}>
          支持 PNG、JPG、JPEG、GIF、WebP 格式
        </p>
      </div>

      {answers.length > 0 && (
        <>
          <div style={{ marginBottom: 12 }}>
            <strong>已上传 {answers.length} 份答题</strong>
          </div>
          <List
            grid={{ gutter: 16, column: 3 }}
            dataSource={answers}
            renderItem={(answer) => (
              <List.Item>
                <Card
                  hoverable
                  style={{ width: '100%' }}
                  cover={
                    <div style={{ height: 200, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f5f5' }}>
                      <Image src={answer.imageUrl} alt={answer.studentName} style={{ maxWidth: '100%', maxHeight: '100%' }} />
                    </div>
                  }
                >
                  <Card.Meta
                    title={
                      <Input
                        value={answer.studentName}
                        onChange={(e: ChangeEvent<HTMLInputElement>) =>
                          updateStudentName(answer.id, e.target.value)
                        }
                        placeholder="学生姓名"
                        bordered={false}
                        style={{ fontWeight: 600 }}
                      />
                    }
                    description={
                      <Space direction="vertical" style={{ width: '100%' }}>
                        {getStatusTag(answer.status)}
                        {answer.score !== undefined && (
                          <div>
                            得分: <strong style={{ color: '#52c41a' }}>{answer.score}</strong> 分
                          </div>
                        )}
                        <Button
                          type="text"
                          danger
                          size="small"
                          icon={<DeleteOutlined />}
                          onClick={() => removeAnswer(answer.id)}
                        >
                          删除
                        </Button>
                      </Space>
                    }
                  />
                </Card>
              </List.Item>
            )}
          />
        </>
      )}
    </Card>
  );
};
