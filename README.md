# 语文自动阅卷系统

基于 AI 的智能语文阅卷系统，帮助您快速、准确地批阅学生的语文答卷。

## 功能特性

- ✨ **评分规则管理**：创建和编辑自定义评分规则
- 📤 **批量上传**：支持拖拽上传多张学生答题截图
- 🤖 **AI 智能阅卷**：基于 Claude AI 进行自动评分和评语
- 📊 **结果展示**：实时显示阅卷进度和评分结果
- 📥 **数据导出**：支持将评分结果导出为 JSON 文件

## 技术栈

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite
- **UI 组件库**：Ant Design
- **AI 服务**：Claude API

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

应用将在 http://localhost:5173/ 运行

### 构建生产版本

```bash
npm run build
```

## 使用指南

### 1. 设置 API Key

首次使用时，需要设置 Claude API Key：

1. 点击右上角的「设置 API Key」按钮
2. 输入您的 Claude API Key（格式：`sk-ant-...`）
3. 点击保存

**注意**：API Key 将保存在本地浏览器中，不会发送到除 Claude API 之外的任何地方。

### 2. 创建评分规则

1. 点击「创建评分规则」按钮
2. 填写题目名称和描述
3. 添加评分标准（可以添加多个）
   - 评分点名称
   - 分值
   - 评分说明
4. 点击「保存规则」

### 3. 上传学生答题

1. 在评分规则页面，点击上传区域
2. 选择或拖拽学生答题截图（支持 PNG、JPG、JPEG、GIF、WebP）
3. 系统会自动生成预览图
4. 可以编辑学生姓名

### 4. 开始阅卷

1. 上传完成后，点击「开始阅卷」按钮
2. 系统会自动处理所有上传的答题
3. 实时显示阅卷进度
4. 阅卷完成后，可以查看每个学生的详细评分

### 5. 导出结果

1. 点击「导出结果」按钮
2. 系统将生成 JSON 格式的评分报告
3. 下载到本地

## 项目结构

```
chinese-grading-app/
├── src/
│   ├── components/        # React 组件
│   │   ├── RuleEditor.tsx    # 评分规则编辑器
│   │   ├── AnswerUploader.tsx # 答题上传器
│   │   └── ApiKeyInput.tsx    # API Key 输入
│   ├── services/          # 业务逻辑
│   │   └── gradingService.ts # 阅卷服务
│   ├── types.ts           # TypeScript 类型定义
│   ├── App.tsx            # 主应用组件
│   ├── main.tsx           # 应用入口
│   └── index.css          # 全局样式
└── package.json           # 项目配置
```

## 注意事项

- 确保已获得有效的 Claude API Key
- 答题图片需要清晰可见，以便 AI 准确识别
- 评分规则应尽量详细具体，以获得更好的阅卷效果
- 批量阅卷会消耗 API 配额，请注意控制

## 许可证

MIT
