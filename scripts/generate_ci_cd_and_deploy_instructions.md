---
description: 生成 CI/CD 配置与部署说明
---

# generate_ci_cd_and_deploy_instructions 执行脚本

## 输入参数

| 参数 | 必填 | 类型 | 说明 |
|------|------|------|------|
| ci_provider | ❌ | enum | github-actions/gitlab-ci/jenkins |
| deploy_targets | ❌ | array | 部署目标列表 |
| build_commands | ❌ | object | 构建命令配置 |

---

## 执行步骤

### 步骤 1：生成 GitHub Actions CI

**.github/workflows/ci.yml:**
```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run linter
        run: npm run lint
      
      - name: Run tests
        run: npm test
      
      - name: Build
        run: npm run build

  upload-to-wechat:
    runs-on: ubuntu-latest
    needs: build-and-test
    if: github.ref == 'refs/heads/main'
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
      
      - name: Install miniprogram-ci
        run: npm install -g miniprogram-ci
      
      - name: Upload to WeChat
        env:
          WECHAT_APPID: ${{ secrets.WECHAT_APPID }}
          WECHAT_PRIVATE_KEY: ${{ secrets.WECHAT_PRIVATE_KEY }}
        run: |
          echo "$WECHAT_PRIVATE_KEY" > private.key
          miniprogram-ci upload \
            --pp ./ \
            --pkp ./private.key \
            --appid $WECHAT_APPID \
            --uv ${{ github.run_number }} \
            --ud "CI Build #${{ github.run_number }}" \
            -r 1
```

### 步骤 2：生成后端部署 Workflow

**.github/workflows/deploy-backend.yml:**
```yaml
name: Deploy Backend

on:
  push:
    branches: [main]
    paths:
      - 'server/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Login to Docker Hub
        uses: docker/login-action@v3
        with:
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}
      
      - name: Build and push
        uses: docker/build-push-action@v5
        with:
          context: ./server
          push: true
          tags: your-registry/backend:${{ github.sha }}
      
      - name: Deploy to server
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            docker pull your-registry/backend:${{ github.sha }}
            docker-compose -f /app/docker-compose.yml up -d
```

### 步骤 3：Secrets 配置清单

| Secret 名称 | 说明 | 获取方式 |
|------------|------|----------|
| `WECHAT_APPID` | 小程序 AppID | 微信公众平台 |
| `WECHAT_PRIVATE_KEY` | 小程序上传密钥 | 微信公众平台 → 开发 → 开发设置 |
| `DOCKER_USERNAME` | Docker Hub 用户名 | - |
| `DOCKER_PASSWORD` | Docker Hub 密码/Token | - |
| `SERVER_HOST` | 服务器 IP | - |
| `SSH_PRIVATE_KEY` | SSH 私钥 | 生成 SSH Key |

### 步骤 4：本地开发脚本

**package.json scripts:**
```json
{
  "scripts": {
    "dev": "微信开发者工具打开项目",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "test": "jest",
    "build": "npm run lint && npm test",
    "upload:preview": "miniprogram-ci preview --pp ./ --pkp ./private.key --appid $APPID --qr-format image --qr-output ./preview.png",
    "upload:release": "miniprogram-ci upload --pp ./ --pkp ./private.key --appid $APPID --uv 1.0.0 -r 1"
  }
}
```

### 步骤 5：部署说明文档

```markdown
# 部署指南

## 前置条件

1. 在微信公众平台获取小程序上传密钥
2. 配置 GitHub Secrets（见上表）
3. 服务器已安装 Docker

## 小程序发布流程

1. **开发环境**: `develop` 分支 → CI 构建 → 自动上传体验版
2. **生产环境**: `main` 分支 → CI 构建 → 自动上传正式版

## 后端部署流程

1. 推送代码到 `main` 分支
2. GitHub Actions 自动构建 Docker 镜像
3. 推送到镜像仓库
4. SSH 到服务器拉取最新镜像
5. 重启服务

## 回滚

```bash
# 回滚到指定版本
docker pull your-registry/backend:<commit-sha>
docker-compose up -d

# 小程序回滚
# 在微信公众平台 → 版本管理 → 回退
```
```

---

## 输出格式

```json
{
  "status": "success",
  "human_readable": "## CI/CD 配置生成完成\n\n- CI: {ci_provider}\n- 部署目标: {deploy_targets}",
  "artifacts": [
    { "path": ".github/workflows/ci.yml", "language": "yaml" },
    { "path": ".github/workflows/deploy-backend.yml", "language": "yaml" },
    { "path": "docs/deploy-guide.md", "language": "markdown" }
  ]
}
```
