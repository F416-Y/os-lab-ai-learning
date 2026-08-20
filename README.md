# OS Lab｜AI 驱动的计算机系统交互学习应用

> **Vue 3 · Flask · 可选 LLM 讲解 · Docker · GitHub Actions · 自动化测试**

OS Lab 是一个面向编程初学者的交互式学习应用，将二进制转换、进程调度、虚拟内存和 Unix 权限等抽象系统概念转化为可操作、可验证的浏览器实验。项目从 Java 控制台猜数课程作业原型出发，独立扩展为 Vue 3 前端、Flask API、受控 AI 讲解和工程化交付配置的完整学习应用。

## 项目亮点

- **将课堂算法可视化**：围绕“十进制连续除以 2、记录余数、逆序读取”的实际课堂方法设计二进制转换练习，而非只返回答案。
- **提供可计算的系统实验**：支持自定义进程的 FCFS/非抢占优先级调度、4 KiB 分页地址翻译和 Unix 八进制权限解析。
- **保证 AI 讲解不篡改计算事实**：判题、调度和地址计算均使用本地确定性逻辑；后端对前端上下文进行类型、范围和关联关系校验，再将可信结果交给可选 LLM 讲解。
- **无模型密钥仍可学习**：当未配置密钥、模型超时或上游异常时，应用自动回退到本地规则讲解，不阻断核心学习流程。
- **具备基础工程化交付能力**：包含前后端单元/API 回归测试、GitHub Actions CI、Docker 多阶段构建、Compose 启动和运行说明。

## 功能模块

| 模块 | 用户可完成的操作 | 涉及的系统概念 |
|---|---|---|
| 二进制猜数 | 通过 6 次数字集合选择还原 0–63 中的目标数字 | 二进制位权与编码 |
| 除二取余练习 | 输入转换结果，展开每一步“被除数 ÷ 2 = 商 …… 余数”，并逆序读取余数 | 十进制转二进制 |
| CPU 调度实验 | 新增、删除和恢复进程；切换 FCFS 与非抢占优先级调度；查看甘特图和平均等待时间 | 到达时间、运行时间、优先级、等待时间 |
| 虚拟内存实验 | 输入虚拟地址，查看页号、页内偏移、物理帧/物理地址或缺页 | 分页、页表、缺页 |
| Unix 权限实验 | 输入三位八进制权限，例如 `754` | `rwx`、所有者/同组用户/其他用户 |
| AI 学伴 | 根据已验证的学习结果生成简短中文讲解，也支持受限追问 | 受控 Prompt、fallback 设计 |

## 技术实现

```text
Vue 3 + Vite
├─ 组件化实验：BinaryDivisionLab / SchedulingLab / MemoryLab / PermissionLab
├─ 响应式状态：练习进度、调度输入、地址翻译、权限解析、AI 请求状态
├─ 确定性领域逻辑：binary.js、os.js
├─ localStorage：本地学习统计
└─ /api 代理
     ↓
Flask API
├─ 输入和场景校验
├─ 服务端复算/验证可信上下文
├─ DashScope OpenAI-compatible Chat Completions（可选）
└─ 本地教学讲解 fallback
```

### AI 可靠性设计

AI 不负责计算或判题。后端仅在验证以下事实后才允许生成讲解：

- 二进制答案必须是有效的 6 位编码，且与十进制目标一致；
- 自定义进程列表必须满足 ID、到达时间、运行时间和优先级的范围约束，服务端会重新计算调度结果；
- 虚拟地址会基于固定教学页表重新计算页号、偏移、物理地址或缺页；
- 八进制权限会在服务端重新解析为 `rwx`；
- 数组、字符串等非对象 JSON 请求会返回 `400`，不会导致 API 500 错误。

该设计避免将客户端可伪造的数据直接作为 AI 的“可信事实”。

## 工程质量与验证

当前代码库包含并已通过：

| 验证项 | 结果 |
|---|---|
| 前端 Vitest | 10 个测试通过：二进制位权、除二取余、调度、分页、权限解析等核心逻辑 |
| 后端 unittest | 8 个 API 回归测试通过：异常 JSON、伪造上下文、二进制/调度/分页/权限一致性校验 |
| Vue 生产构建 | `npm run build` 成功 |
| CI | GitHub Actions 分别执行前端测试/构建、后端回归测试和 Docker 镜像构建 |
| 容器化 | 提供 Node 多阶段构建 + Python 运行时的 Dockerfile 与 Compose 配置 |

## 本地运行

### 前端开发模式

```powershell
Set-Location frontend
npm install
npm run dev
```

### 后端 API

```powershell
Set-Location backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

开发环境下，Vite 会将 `/api` 请求代理到 `http://127.0.0.1:5000`。

### Docker 一键启动

```powershell
Set-Location "D:\University\03_长期项目\课程项目\binary-learning-assistant"
docker compose up --build
```

启动后访问 `http://localhost:5000`。未配置模型密钥时，所有实验仍可运行，并使用本地讲解 fallback。

如需启用模型讲解，请通过本机环境变量传入密钥，禁止提交密钥：

```powershell
$env:LLM_API_KEY = "your-api-key"
docker compose up --build
```

## 验证命令

```powershell
# frontend/
npm run test
npm run build

# backend/
python -m py_compile app.py test_app.py
python -m unittest discover -p "test_*.py" -v
```

## 项目边界与演进

- 本项目是**教学用概念模拟器**，不宣称运行或实现完整操作系统内核。
- 原始 Java 猜数作业仅是起点；Vue 交互、Flask API、系统实验、AI 讲解、测试与交付配置均为后续实际扩展。
- 当前学习记录存于浏览器 `localStorage`，尚未实现账户体系和云端同步。
- 后续可继续扩展 Round Robin、页面置换策略、错题路径和端到端测试。

---

**关键词：** `Vue 3` · `Vite` · `Flask` · `Python` · `JavaScript` · `LLM` · `API Security` · `Docker` · `GitHub Actions` · `Operating Systems` · `EdTech`
