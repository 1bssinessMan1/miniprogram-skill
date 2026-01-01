/**
 * Miniprogram Skill 执行引擎 - Node.js 版本
 */

const fs = require('fs');
const path = require('path');

class MiniprogramExecutor {
    constructor(skillRoot = null) {
        this.skillRoot = skillRoot || path.join(__dirname, '..', '..');
        this.intentHandlers = {
            'init_miniapp_project': this.handleInitMiniprogramProject.bind(this),
            'generate_ui_style_guide': this.handleGenerateUIStyleGuide.bind(this),
            'generate_page_from_ui_mock': this.handleGeneratePageFromUIMock.bind(this),
            'generate_node_backend_stub': this.handleGenerateNodeBackendStub.bind(this),
            'generate_auth_and_session_flow': this.handleGenerateAuthAndSessionFlow.bind(this),
            'generate_component_library': this.handleGenerateComponentLibrary.bind(this),
        };
    }

    async execute(intentInput) {
        const { intentName, params } = intentInput;

        if (!this.intentHandlers[intentName]) {
            return {
                status: 'error',
                humanReadable: `Unknown intent: ${intentName}`,
                artifacts: [],
                error: `Intent '${intentName}' is not implemented`
            };
        }

        try {
            return await this.intentHandlers[intentName](params);
        } catch (error) {
            return {
                status: 'error',
                humanReadable: `Error executing ${intentName}`,
                artifacts: [],
                error: error.message
            };
        }
    }

    handleInitMiniprogramProject(params) {
        const {
            project_name: projectName = 'my-miniapp',
            platform = 'wechat',
            use_typescript: useTs = false,
            ui_theme: uiTheme = 'default'
        } = params;

        const files = [];
        const ext = useTs ? '.ts' : '.js';

        // app.json
        const appJson = {
            pages: ['pages/index/index'],
            window: {
                backgroundTextStyle: 'light',
                navigationBarBackgroundColor: '#ffffff',
                navigationBarTitleText: projectName,
                navigationBarTextStyle: 'black'
            },
            style: 'v2',
            sitemapLocation: 'sitemap.json'
        };
        files.push({ path: 'app.json', content: JSON.stringify(appJson, null, 2), language: 'json' });

        // app.wxss
        const appWxss = `page {
  --primary-color: #1890ff;
  --secondary-color: #52c41a;
  --text-color: #333333;
  --text-color-secondary: #666666;
  --border-color: #e8e8e8;
  --background-color: #f5f5f5;
  --spacing-xs: 8rpx;
  --spacing-sm: 16rpx;
  --spacing-md: 24rpx;
  --spacing-lg: 32rpx;
  --font-size-sm: 28rpx;
  --font-size-md: 32rpx;
  --font-size-lg: 36rpx;
  --border-radius-sm: 8rpx;
  --border-radius-md: 16rpx;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
  font-size: var(--font-size-md);
  color: var(--text-color);
  background-color: var(--background-color);
}`;
        files.push({ path: 'app.wxss', content: appWxss, language: 'css' });

        // app.js
        const appJs = `App({
  globalData: {
    userInfo: null,
    systemInfo: null
  },
  onLaunch() {
    this.globalData.systemInfo = wx.getSystemInfoSync();
  }
});`;
        files.push({ path: `app${ext}`, content: appJs, language: useTs ? 'typescript' : 'javascript' });

        // project.config.json
        const projectConfig = {
            description: '项目配置文件',
            packOptions: { ignore: [{ type: 'folder', value: 'node_modules' }] },
            setting: { urlCheck: true, es6: true, enhance: true, postcss: true, minified: true },
            compileType: 'miniprogram',
            libVersion: '2.25.0',
            appid: 'your-appid-here',
            projectname: projectName
        };
        files.push({ path: 'project.config.json', content: JSON.stringify(projectConfig, null, 2), language: 'json' });

        // pages/index/index.wxml
        const indexWxml = `<view class="container">
  <view class="header">
    <text class="title">欢迎使用 ${projectName}</text>
  </view>
  <view class="content">
    <button class="btn-primary" bindtap="onTapButton">开始使用</button>
  </view>
</view>`;
        files.push({ path: 'pages/index/index.wxml', content: indexWxml, language: 'wxml' });

        // pages/index/index.wxss
        const indexWxss = `.container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-lg);
}
.title {
  font-size: var(--font-size-lg);
  font-weight: 600;
  margin-bottom: 48rpx;
}
.btn-primary {
  width: 80%;
  height: 88rpx;
  background-color: var(--primary-color);
  color: #ffffff;
  border-radius: var(--border-radius-md);
}`;
        files.push({ path: 'pages/index/index.wxss', content: indexWxss, language: 'css' });

        // pages/index/index.js
        const indexJs = `Page({
  data: {},
  onLoad() {},
  onTapButton() {
    wx.showToast({ title: '欢迎！', icon: 'success' });
  }
});`;
        files.push({ path: `pages/index/index${ext}`, content: indexJs, language: useTs ? 'typescript' : 'javascript' });

        // pages/index/index.json
        files.push({ path: 'pages/index/index.json', content: '{"navigationBarTitleText": "首页"}', language: 'json' });

        return {
            status: 'success',
            humanReadable: `## 项目 \`${projectName}\` 初始化完成\n\n- 平台: ${platform}\n- TypeScript: ${useTs}\n- 主题: ${uiTheme}\n- 生成了 ${files.length} 个文件`,
            artifacts: files,
            metadata: { projectName, filesCount: files.length }
        };
    }

    handleGenerateUIStyleGuide(params) {
        const {
            ui_theme: uiTheme = 'default',
            brand_colors: brandColors = { primary: '#1890ff', secondary: '#52c41a' }
        } = params;

        const files = [];

        // design-tokens.json
        const tokens = {
            colors: {
                primary: brandColors.primary || '#1890ff',
                secondary: brandColors.secondary || '#52c41a',
                text: { primary: '#333333', secondary: '#666666' },
                background: { default: '#f5f5f5', paper: '#ffffff' },
                border: { default: '#e8e8e8' }
            },
            spacing: { xs: '8rpx', sm: '16rpx', md: '24rpx', lg: '32rpx', xl: '48rpx' },
            typography: { fontSize: { sm: '28rpx', md: '32rpx', lg: '36rpx', xl: '44rpx' } },
            borderRadius: { sm: '8rpx', md: '16rpx', lg: '24rpx' }
        };
        files.push({ path: 'design-tokens.json', content: JSON.stringify(tokens, null, 2), language: 'json' });

        // theme/variables.wxss
        const variablesWxss = `page {
  --color-primary: ${brandColors.primary || '#1890ff'};
  --color-secondary: ${brandColors.secondary || '#52c41a'};
  --color-text-primary: #333333;
  --color-text-secondary: #666666;
  --color-bg-default: #f5f5f5;
  --color-bg-paper: #ffffff;
  --spacing-xs: 8rpx;
  --spacing-sm: 16rpx;
  --spacing-md: 24rpx;
  --spacing-lg: 32rpx;
  --font-size-sm: 28rpx;
  --font-size-md: 32rpx;
  --font-size-lg: 36rpx;
  --border-radius-sm: 8rpx;
  --border-radius-md: 16rpx;
}`;
        files.push({ path: 'theme/variables.wxss', content: variablesWxss, language: 'css' });

        return {
            status: 'success',
            humanReadable: `## UI 风格指南生成完成\n\n- 主题: ${uiTheme}\n- 主色: ${brandColors.primary}`,
            artifacts: files
        };
    }

    handleGeneratePageFromUIMock(params) {
        const {
            target_page: targetPage = 'pages/demo/demo',
            use_native_components: useNative = true
        } = params;

        const files = [];
        const pageName = targetPage.split('/').pop();

        // wxml
        const wxml = `<view class="page-container">
  <view class="header">
    <text class="header-title">${pageName} 页面</text>
  </view>
  <scroll-view class="content" scroll-y>
    <view class="list">
      <view class="list-item" wx:for="{{items}}" wx:key="id">
        <image class="item-image" src="{{item.image}}" mode="aspectFill" lazy-load />
        <view class="item-info">
          <text class="item-title">{{item.title}}</text>
          <text class="item-desc">{{item.desc}}</text>
        </view>
      </view>
    </view>
  </scroll-view>
</view>`;
        files.push({ path: `${targetPage}.wxml`, content: wxml, language: 'wxml' });

        // wxss
        const wxss = `.page-container { min-height: 100vh; display: flex; flex-direction: column; }
.header { padding: var(--spacing-md); background: var(--color-bg-paper); }
.header-title { font-size: var(--font-size-lg); font-weight: 600; }
.content { flex: 1; padding: var(--spacing-md); }
.list { background: var(--color-bg-paper); border-radius: var(--border-radius-md); }
.list-item { display: flex; padding: var(--spacing-md); border-bottom: 1rpx solid #e8e8e8; }
.item-image { width: 120rpx; height: 120rpx; border-radius: var(--border-radius-sm); margin-right: var(--spacing-md); }
.item-info { flex: 1; }
.item-title { font-size: var(--font-size-md); margin-bottom: var(--spacing-xs); }
.item-desc { font-size: var(--font-size-sm); color: var(--color-text-secondary); }`;
        files.push({ path: `${targetPage}.wxss`, content: wxss, language: 'css' });

        // js
        const js = `Page({
  data: { items: [] },
  onLoad() { this.loadData(); },
  async loadData() {
    this.setData({
      items: [
        { id: 1, title: '项目 1', desc: '描述内容', image: '/assets/placeholder.png' },
        { id: 2, title: '项目 2', desc: '描述内容', image: '/assets/placeholder.png' }
      ]
    });
  }
});`;
        files.push({ path: `${targetPage}.js`, content: js, language: 'javascript' });

        // json
        files.push({ path: `${targetPage}.json`, content: `{"navigationBarTitleText": "${pageName}"}`, language: 'json' });

        return {
            status: 'success',
            humanReadable: `## 页面 \`${targetPage}\` 生成完成\n\n- 使用原生组件: ${useNative}`,
            artifacts: files
        };
    }

    handleGenerateNodeBackendStub(params) {
        const {
            backend_framework: framework = 'express',
            db = 'mysql',
            auth = 'jwt'
        } = params;

        const files = [];

        // app.js
        const appJs = `const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use('/api', routes);
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(\`Server running on port \${PORT}\`));

module.exports = app;`;
        files.push({ path: 'server/app.js', content: appJs, language: 'javascript' });

        // Dockerfile
        const dockerfile = `FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["node", "app.js"]`;
        files.push({ path: 'server/Dockerfile', content: dockerfile, language: 'dockerfile' });

        // docker-compose.yml
        const compose = `version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - DB_HOST=db
    depends_on:
      - db
  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: password
      MYSQL_DATABASE: miniapp
    volumes:
      - mysql_data:/var/lib/mysql
volumes:
  mysql_data:`;
        files.push({ path: 'server/docker-compose.yml', content: compose, language: 'yaml' });

        return {
            status: 'success',
            humanReadable: `## 后端项目生成完成\n\n- 框架: ${framework}\n- 数据库: ${db}\n- 认证: ${auth}`,
            artifacts: files
        };
    }

    handleGenerateAuthAndSessionFlow(params) {
        const { auth_method: authMethod = 'wechat-code' } = params;

        const files = [];

        // miniapp/utils/auth.js
        const authJs = `const API_BASE = 'https://your-api.com/api';

class AuthService {
  constructor() {
    this.token = wx.getStorageSync('token') || null;
  }

  async login() {
    const { code } = await new Promise((resolve, reject) => {
      wx.login({ success: resolve, fail: reject });
    });
    
    const res = await this.request('/auth/login', { method: 'POST', data: { code } });
    
    if (res.code === 0) {
      this.token = res.data.token;
      wx.setStorageSync('token', this.token);
      return { success: true, user: res.data.user };
    }
    return { success: false };
  }

  logout() {
    this.token = null;
    wx.removeStorageSync('token');
  }

  request(url, options = {}) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: \`\${API_BASE}\${url}\`,
        method: options.method || 'GET',
        data: options.data,
        header: { 'Authorization': this.token ? \`Bearer \${this.token}\` : '' },
        success: (res) => resolve(res.data),
        fail: reject
      });
    });
  }
}

export default new AuthService();`;
        files.push({ path: 'miniapp/utils/auth.js', content: authJs, language: 'javascript' });

        // server/middlewares/auth.js
        const middleware = `const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ code: 401, message: 'Unauthorized' });
  }
  try {
    const token = authHeader.split(' ')[1];
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({ code: 401, message: 'Invalid token' });
  }
};`;
        files.push({ path: 'server/middlewares/auth.js', content: middleware, language: 'javascript' });

        return {
            status: 'success',
            humanReadable: `## 认证流程生成完成\n\n- 认证方式: ${authMethod}`,
            artifacts: files
        };
    }

    handleGenerateComponentLibrary(params) {
        const { components_list: components = ['button', 'card', 'list-item'] } = params;

        const files = [];

        for (const comp of components) {
            files.push({
                path: `components/${comp}/${comp}.wxml`,
                content: `<view class="${comp}-container"><slot></slot></view>`,
                language: 'wxml'
            });
            files.push({
                path: `components/${comp}/${comp}.wxss`,
                content: `.${comp}-container { /* styles */ }`,
                language: 'css'
            });
            files.push({
                path: `components/${comp}/${comp}.js`,
                content: 'Component({ properties: {}, data: {}, methods: {} });',
                language: 'javascript'
            });
            files.push({
                path: `components/${comp}/${comp}.json`,
                content: '{"component": true}',
                language: 'json'
            });
        }

        return {
            status: 'success',
            humanReadable: `## 组件库生成完成\n\n- 组件数量: ${components.length}\n- 组件: ${components.join(', ')}`,
            artifacts: files
        };
    }
}

module.exports = { MiniprogramExecutor };
