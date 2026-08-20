# OS Lab · AI 系统基础交互学习应用

> 从 Java 控制台猜数课程作业演进的 Vue 3 + Flask 学习应用。

OS Lab 面向刚接触计算机系统的学习者，将抽象概念拆成可操作、可验证的浏览器内实验：二进制编码、CPU 调度、虚拟内存地址翻译和 Unix 文件权限。AI 学伴仅负责解释本地模拟器已经计算出的事实；它不参与判题，也不伪造“运行真实操作系统”。

## 学习内容

| 模块 | 学习什么 | 可交互内容 |
|---|---|---|
| 二进制猜数 | 位权与 0–63 的六位二进制编码 | 通过 6 次数字卡片选择还原十进制数 |
| 数制转换 | 十进制连续除以 2、记录余数与逆序读数 | 先作答，再展开每一步的商和余数，并从最后一步向上读取结果 |
| 进程调度 | 到达时间、运行时间、等待时间与 CPU 分配 | 新增/删除进程，对比 FCFS、非抢占优先级调度，查看甘特图和平均等待时间 |
| 虚拟内存 | 页号、页内偏移、页表、物理帧和缺页 | 以 4 KiB 页大小翻译虚拟地址，观察地址映射或缺页 |
| Unix 权限 | 八进制权限与 `rwx` 标志 | 将三位八进制权限解析为所有者、同组用户和其他用户权限 |

## AI 的职责与边界

- **本地计算是权威**：二进制结果、调度顺序、平均等待时间、页号/偏移、缺页与权限解析全部由前端确定性函数计算。
- **AI 只讲解**：后端将受控的本地计算结果与学习者问题发送给模型，生成简短中文解释与下一步提示。
- **无 AI 也可用**：未设置密钥、模型超时或上游异常时，后端返回按对应实验编写的本地讲解。
- **不宣称真实 OS 执行**：进程、页表和权限是教学用简化模型，目的是理解概念，不是模拟完整内核。

## 技术架构

```text
Vue 3 + Vite
  ├─ components/：调度、分页和权限的独立 Vue 实验组件
  ├─ 交互实验、甘特图、地址/权限可视化
  ├─ binary.js：二进制编码、位权卡片、除二取余步骤与判题
  ├─ os.js：调度、分页地址翻译、权限解析
  ├─ Vitest：验证核心确定性逻辑
  └─ localStorage：仅在浏览器保存学习记录
       ↓ /api
Flask API
  ├─ 输入、场景与上下文长度校验
  ├─ 受控 prompt：只传入本地模拟器事实
  ├─ DashScope OpenAI-compatible Chat Completions API（可选）
  └─ 本地讲解 fallback
```

## 项目结构

```text
binary-learning-assistant/
├─ backend/
│  ├─ app.py                 # Flask API、AI 调用和本地降级
│  ├─ requirements.txt
│  └─ .env.example
├─ frontend/
│  ├─ src/
│  │  ├─ App.vue             # Vue 学习界面
│  │  ├─ style.css
│  │  └─ lib/
│  │     ├─ binary.js        # 二进制核心逻辑
│  │     ├─ binary.test.js
│  │     ├─ os.js            # OS 教学模拟器
│  │     └─ os.test.js
│  ├─ package.json
│  └─ vite.config.js
└─ README.md
```

## 本地运行

### 1. 启动 Flask 后端

需要 Python 3.10+。在 `backend` 目录中执行：

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

默认地址是 `http://127.0.0.1:5000`。即使没有模型密钥，应用也以本地讲解模式正常运行。

### 2. 启动 Vue 前端

需要 Node.js 20+。另开一个终端，在 `frontend` 目录执行：

```powershell
npm install
npm run dev
```

开发环境会将 `/api` 请求代理到 Flask。生产构建后，`python backend/app.py` 也可直接提供 `frontend/dist` 中的静态页面。

### 3. 可选：配置 AI 讲解

将 `backend/.env.example` 复制为 `backend/.env`，并填写自己的密钥：

```dotenv
LLM_API_KEY=你的密钥
LLM_MODEL=qwen-plus
LLM_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
```

`.env` 已被 Git 忽略；密钥不会提供给浏览器，也不应提交到仓库。

## 验证命令

```powershell
# 前端二进制和操作系统核心逻辑测试
npm run test

# Vue 生产构建
npm run build

# Python 语法检查（在 backend 目录）
python -m py_compile app.py
```

## 与原始课程作业的关系

[`../guess-number-java`](../guess-number-java) 是保留的原始 Java 控制台课程作业。OS Lab 是后续独立升级：实际新增 Vue 交互、OS 概念模拟、AI 教学反馈、离线降级和自动化测试。对外说明应写作“基于课程作业原型持续迭代”，不要将这些后续功能归为原课程作业成果。

## 后续可真实增强的方向

- 新增 Round Robin、最短作业优先等算法，并支持保存和对比多组自定义进程实验。
- 增加 TLB、不同页面替换策略和缺页统计等虚拟内存学习实验。
- 新增 Shell 文件操作沙盒、系统调用流程图和错题学习路径。
- 增加端到端测试、GitHub Actions 与在线部署；如需账号系统，再将学习记录迁移到后端。

## Docker 部署

项目提供单容器部署：Docker 在构建阶段生成 Vue 静态文件，运行阶段由 Flask 同时提供前端页面和 API。

```powershell
# 在项目根目录运行
Set-Location "D:\University\03_长期项目\课程项目\binary-learning-assistant"
docker compose up --build
```

打开 `http://localhost:5000`。未配置 `LLM_API_KEY` 时仍可运行，AI 讲解会使用本地 fallback。

如需启用模型讲解，请在启动前通过本机环境变量设置密钥，而不要把它写进 `compose.yaml`：

```powershell
$env:LLM_API_KEY = "你的密钥"
docker compose up --build
```

停止服务：

```powershell
docker compose down
```

## GitHub 发布与项目预览

- GitHub Actions 工作流位于 [`.github/workflows/ci.yml`](.github/workflows/ci.yml)，会分别执行 Vue 单元测试/生产构建、Python API 回归测试和 Docker 镜像构建。
- 真实演示流程与截图清单见 [`docs/demo-script.md`](docs/demo-script.md)。请在本机运行后再录屏或截图，不要使用虚构的 Demo 素材。
- 创建仓库、检查敏感信息和推送后的操作见 [`docs/github-release-checklist.md`](docs/github-release-checklist.md)。

建议仓库名：`os-lab-ai-learning`。仓库公开前，请确认 `.env`、API Key、个人路径和浏览器账号信息均未进入提交记录。
