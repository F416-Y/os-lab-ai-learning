# GitHub 发布清单

## 发布前

- [ ] 运行 `frontend` 中的 `npm run test` 与 `npm run build`。
- [ ] 运行 `backend` 中的 `python -m unittest discover -p "test_*.py" -v`。
- [ ] 使用 `docker compose up --build` 启动一次，并访问 `http://localhost:5000/api/health`。
- [ ] 检查 `backend/.env` 没有被提交；API Key 只能保存在本机环境变量、`.env` 或 GitHub Secrets。
- [ ] 根据 [`demo-script.md`](demo-script.md) 录制真实 Demo，并保存真实截图。
- [ ] 在 README 中只描述实际实现、实际测试和实际部署能力。

## 创建仓库

建议仓库名：`os-lab-ai-learning`。

GitHub About 区可使用：

```text
Interactive Vue + Flask learning lab for binary conversion and operating-system fundamentals, with guarded AI explanations.
```

建议主题标签：`vue`、`flask`、`education`、`operating-systems`、`binary`、`ai-learning`。

首次提交前，在项目根目录执行：

```powershell
Set-Location "D:\University\03_长期项目\课程项目\binary-learning-assistant"
git init
git add README.md .gitignore .dockerignore Dockerfile compose.yaml .github backend frontend docs
git commit -m "feat: release OS Lab learning application"
git branch -M main
git remote add origin <YOUR_GITHUB_REPOSITORY_URL>
git push -u origin main
```

替换 `<YOUR_GITHUB_REPOSITORY_URL>` 为你在 GitHub 创建的空仓库地址。不要在仓库 URL、提交信息或 README 中包含密钥。

## 推送后

- [ ] 在 GitHub 的 Actions 页面确认 `CI` 工作流通过。
- [ ] 确认仓库中没有 `.env`、`node_modules`、`dist`、`.venv` 或 `__pycache__`。
- [ ] 添加真实截图后，在 README 中补充项目预览。
- [ ] 选择并添加许可证；MIT 适合允许他人复用代码，但选择前应确认你希望授予的权限。
- [ ] 如果部署到公网，将 LLM 密钥配置为部署平台的 Secret，绝不写进镜像或前端代码。
