"""
Miniprogram Skill 执行引擎 - Python 版本

用于执行微信小程序开发相关的 Intent。
"""

import os
import json
import sys
from pathlib import Path
from typing import Dict, Any, Optional, List
from dataclasses import dataclass, field
from datetime import datetime
import argparse

@dataclass
class IntentInput:
    """Intent 输入参数"""
    intent_name: str
    params: Dict[str, Any]

@dataclass
class IntentOutput:
    """Intent 输出结果"""
    status: str
    human_readable: str
    artifacts: List[Dict] = field(default_factory=list)
    metadata: Dict[str, Any] = field(default_factory=dict)
    error: Optional[str] = None

class MiniprogramExecutor:
    """小程序 Skill 执行引擎"""
    
    def __init__(self, skill_root: str = None):
        self.skill_root = Path(skill_root) if skill_root else Path(__file__).parent.parent
        self.intent_handlers = {
            "init_miniapp_project": self.handle_init_miniapp_project,
            "generate_ui_style_guide": self.handle_generate_ui_style_guide,
            "generate_page_from_ui_mock": self.handle_generate_page_from_ui_mock,
            "generate_node_backend_stub": self.handle_generate_node_backend_stub,
            "generate_auth_and_session_flow": self.handle_generate_auth_and_session_flow,
            "generate_component_library": self.handle_generate_component_library,
        }
    
    def execute(self, intent_input: IntentInput) -> IntentOutput:
        """执行 Intent"""
        intent_name = intent_input.intent_name
        
        if intent_name not in self.intent_handlers:
            return IntentOutput(
                status="error",
                human_readable=f"Unknown intent: {intent_name}",
                error=f"Intent '{intent_name}' is not implemented"
            )
        
        try:
            handler = self.intent_handlers[intent_name]
            return handler(intent_input.params)
        except Exception as e:
            return IntentOutput(
                status="error",
                human_readable=f"Error executing {intent_name}",
                error=str(e)
            )

    def handle_init_miniapp_project(self, params: Dict[str, Any]) -> IntentOutput:
        """初始化小程序项目"""
        project_name = params.get("project_name", "my-miniapp")
        platform = params.get("platform", "wechat")
        use_ts = params.get("use_typescript", False)
        ui_theme = params.get("ui_theme", "default")
        
        files = []
        
        # app.json
        app_json = {
            "pages": ["pages/index/index"],
            "window": {
                "backgroundTextStyle": "light",
                "navigationBarBackgroundColor": "#ffffff",
                "navigationBarTitleText": project_name,
                "navigationBarTextStyle": "black"
            },
            "style": "v2",
            "sitemapLocation": "sitemap.json"
        }
        files.append({"path": "app.json", "content": json.dumps(app_json, indent=2, ensure_ascii=False), "language": "json"})
        
        # app.wxss
        app_wxss = """page {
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
}"""
        files.append({"path": "app.wxss", "content": app_wxss, "language": "css"})
        
        # app.js
        ext = ".ts" if use_ts else ".js"
        app_js = """App({
  globalData: {
    userInfo: null,
    systemInfo: null
  },
  onLaunch() {
    this.globalData.systemInfo = wx.getSystemInfoSync();
  }
});"""
        files.append({"path": f"app{ext}", "content": app_js, "language": "typescript" if use_ts else "javascript"})
        
        # project.config.json
        project_config = {
            "description": "项目配置文件",
            "packOptions": {"ignore": [{"type": "folder", "value": "node_modules"}]},
            "setting": {"urlCheck": True, "es6": True, "enhance": True, "postcss": True, "minified": True},
            "compileType": "miniprogram",
            "libVersion": "2.25.0",
            "appid": "your-appid-here",
            "projectname": project_name
        }
        files.append({"path": "project.config.json", "content": json.dumps(project_config, indent=2, ensure_ascii=False), "language": "json"})
        
        # pages/index/index.wxml
        index_wxml = """<view class="container">
  <view class="header">
    <text class="title">欢迎使用 """ + project_name + """</text>
  </view>
  <view class="content">
    <button class="btn-primary" bindtap="onTapButton">开始使用</button>
  </view>
</view>"""
        files.append({"path": "pages/index/index.wxml", "content": index_wxml, "language": "wxml"})
        
        # pages/index/index.wxss
        index_wxss = """.container {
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
  margin-bottom: var(--spacing-xl);
}
.btn-primary {
  width: 80%;
  height: 88rpx;
  background-color: var(--primary-color);
  color: #ffffff;
  border-radius: var(--border-radius-md);
}"""
        files.append({"path": "pages/index/index.wxss", "content": index_wxss, "language": "css"})
        
        # pages/index/index.js
        index_js = """Page({
  data: {},
  onLoad() {},
  onTapButton() {
    wx.showToast({ title: '欢迎！', icon: 'success' });
  }
});"""
        files.append({"path": f"pages/index/index{ext}", "content": index_js, "language": "typescript" if use_ts else "javascript"})
        
        # pages/index/index.json
        files.append({"path": "pages/index/index.json", "content": '{"navigationBarTitleText": "首页"}', "language": "json"})
        
        return IntentOutput(
            status="success",
            human_readable=f"## 项目 `{project_name}` 初始化完成\n\n- 平台: {platform}\n- TypeScript: {use_ts}\n- 主题: {ui_theme}\n- 生成了 {len(files)} 个文件",
            artifacts=files,
            metadata={"project_name": project_name, "files_count": len(files)}
        )

    def handle_generate_ui_style_guide(self, params: Dict[str, Any]) -> IntentOutput:
        """生成 UI 风格指南"""
        ui_theme = params.get("ui_theme", "default")
        brand_colors = params.get("brand_colors", {"primary": "#1890ff", "secondary": "#52c41a"})
        
        files = []
        
        # design-tokens.json
        tokens = {
            "colors": {
                "primary": brand_colors.get("primary", "#1890ff"),
                "secondary": brand_colors.get("secondary", "#52c41a"),
                "text": {"primary": "#333333", "secondary": "#666666"},
                "background": {"default": "#f5f5f5", "paper": "#ffffff"},
                "border": {"default": "#e8e8e8"}
            },
            "spacing": {"xs": "8rpx", "sm": "16rpx", "md": "24rpx", "lg": "32rpx", "xl": "48rpx"},
            "typography": {"fontSize": {"sm": "28rpx", "md": "32rpx", "lg": "36rpx", "xl": "44rpx"}},
            "borderRadius": {"sm": "8rpx", "md": "16rpx", "lg": "24rpx"}
        }
        files.append({"path": "design-tokens.json", "content": json.dumps(tokens, indent=2, ensure_ascii=False), "language": "json"})
        
        # theme/variables.wxss
        variables_wxss = f"""page {{
  --color-primary: {brand_colors.get("primary", "#1890ff")};
  --color-secondary: {brand_colors.get("secondary", "#52c41a")};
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
}}"""
        files.append({"path": "theme/variables.wxss", "content": variables_wxss, "language": "css"})
        
        return IntentOutput(
            status="success",
            human_readable=f"## UI 风格指南生成完成\n\n- 主题: {ui_theme}\n- 主色: {brand_colors.get('primary')}",
            artifacts=files
        )

    def handle_generate_page_from_ui_mock(self, params: Dict[str, Any]) -> IntentOutput:
        """根据 UI Mock 生成页面"""
        target_page = params.get("target_page", "pages/demo/demo")
        use_native = params.get("use_native_components", True)
        
        files = []
        page_name = target_page.split("/")[-1]
        
        # wxml
        wxml = f"""<view class="page-container">
  <view class="header">
    <text class="header-title">{page_name} 页面</text>
  </view>
  <scroll-view class="content" scroll-y>
    <view class="list">
      <view class="list-item" wx:for="{{{{items}}}}" wx:key="id">
        <image class="item-image" src="{{{{item.image}}}}" mode="aspectFill" lazy-load />
        <view class="item-info">
          <text class="item-title">{{{{item.title}}}}</text>
          <text class="item-desc">{{{{item.desc}}}}</text>
        </view>
      </view>
    </view>
  </scroll-view>
</view>"""
        files.append({"path": f"{target_page}.wxml", "content": wxml, "language": "wxml"})
        
        # wxss
        wxss = """.page-container { min-height: 100vh; display: flex; flex-direction: column; }
.header { padding: var(--spacing-md); background: var(--color-bg-paper); }
.header-title { font-size: var(--font-size-lg); font-weight: 600; }
.content { flex: 1; padding: var(--spacing-md); }
.list { background: var(--color-bg-paper); border-radius: var(--border-radius-md); }
.list-item { display: flex; padding: var(--spacing-md); border-bottom: 1rpx solid var(--color-border-default); }
.item-image { width: 120rpx; height: 120rpx; border-radius: var(--border-radius-sm); margin-right: var(--spacing-md); }
.item-info { flex: 1; }
.item-title { font-size: var(--font-size-md); margin-bottom: var(--spacing-xs); }
.item-desc { font-size: var(--font-size-sm); color: var(--color-text-secondary); }"""
        files.append({"path": f"{target_page}.wxss", "content": wxss, "language": "css"})
        
        # js
        js = """Page({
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
});"""
        files.append({"path": f"{target_page}.js", "content": js, "language": "javascript"})
        
        # json
        files.append({"path": f"{target_page}.json", "content": f'{{"navigationBarTitleText": "{page_name}"}}', "language": "json"})
        
        return IntentOutput(
            status="success",
            human_readable=f"## 页面 `{target_page}` 生成完成\n\n- 使用原生组件: {use_native}",
            artifacts=files
        )

    def handle_generate_node_backend_stub(self, params: Dict[str, Any]) -> IntentOutput:
        """生成 Node.js 后端骨架"""
        framework = params.get("backend_framework", "express")
        db = params.get("db", "mysql")
        auth = params.get("auth", "jwt")
        
        files = []
        
        # app.js
        app_js = """const express = require('express');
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
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

module.exports = app;"""
        files.append({"path": "server/app.js", "content": app_js, "language": "javascript"})
        
        # routes/index.js
        routes = """const express = require('express');
const router = express.Router();
const authRoutes = require('./auth');
const userRoutes = require('./user');
const authMiddleware = require('../middlewares/auth');

router.use('/auth', authRoutes);
router.use('/users', authMiddleware, userRoutes);

module.exports = router;"""
        files.append({"path": "server/routes/index.js", "content": routes, "language": "javascript"})
        
        # Dockerfile
        dockerfile = """FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["node", "app.js"]"""
        files.append({"path": "server/Dockerfile", "content": dockerfile, "language": "dockerfile"})
        
        # docker-compose.yml
        compose = """version: '3.8'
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
  mysql_data:"""
        files.append({"path": "server/docker-compose.yml", "content": compose, "language": "yaml"})
        
        return IntentOutput(
            status="success",
            human_readable=f"## 后端项目生成完成\n\n- 框架: {framework}\n- 数据库: {db}\n- 认证: {auth}",
            artifacts=files
        )

    def handle_generate_auth_and_session_flow(self, params: Dict[str, Any]) -> IntentOutput:
        """生成认证流程"""
        auth_method = params.get("auth_method", "wechat-code")
        
        files = []
        
        # miniapp/utils/auth.js
        auth_js = """const API_BASE = 'https://your-api.com/api';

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
        url: `${API_BASE}${url}`,
        method: options.method || 'GET',
        data: options.data,
        header: { 'Authorization': this.token ? `Bearer ${this.token}` : '' },
        success: (res) => resolve(res.data),
        fail: reject
      });
    });
  }
}

export default new AuthService();"""
        files.append({"path": "miniapp/utils/auth.js", "content": auth_js, "language": "javascript"})
        
        # server/middlewares/auth.js
        middleware = """const jwt = require('jsonwebtoken');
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
};"""
        files.append({"path": "server/middlewares/auth.js", "content": middleware, "language": "javascript"})
        
        return IntentOutput(
            status="success",
            human_readable=f"## 认证流程生成完成\n\n- 认证方式: {auth_method}",
            artifacts=files
        )

    def handle_generate_component_library(self, params: Dict[str, Any]) -> IntentOutput:
        """生成组件库"""
        components = params.get("components_list", ["button", "card", "list-item"])
        
        files = []
        
        for comp in components:
            # wxml
            files.append({
                "path": f"components/{comp}/{comp}.wxml",
                "content": f'<view class="{comp}-container"><slot></slot></view>',
                "language": "wxml"
            })
            # wxss
            files.append({
                "path": f"components/{comp}/{comp}.wxss",
                "content": f'.{comp}-container {{ /* styles */ }}',
                "language": "css"
            })
            # js
            files.append({
                "path": f"components/{comp}/{comp}.js",
                "content": f'Component({{ properties: {{}}, data: {{}}, methods: {{}} }});',
                "language": "javascript"
            })
            # json
            files.append({
                "path": f"components/{comp}/{comp}.json",
                "content": '{"component": true}',
                "language": "json"
            })
        
        return IntentOutput(
            status="success",
            human_readable=f"## 组件库生成完成\n\n- 组件数量: {len(components)}\n- 组件: {', '.join(components)}",
            artifacts=files
        )


def main():
    parser = argparse.ArgumentParser(description="Miniprogram Skill 执行引擎")
    parser.add_argument("intent", help="要执行的 Intent 名称")
    parser.add_argument("--params", "-p", type=json.loads, default={}, help="JSON 格式的参数")
    parser.add_argument("--output", "-o", help="输出目录")
    parser.add_argument("--dry-run", action="store_true", help="预览模式")
    
    args = parser.parse_args()
    
    executor = MiniprogramExecutor()
    result = executor.execute(IntentInput(intent_name=args.intent, params=args.params))
    
    print(result.human_readable)
    
    if result.status == "success" and not args.dry_run:
        output_dir = Path(args.output) if args.output else Path(".")
        for f in result.artifacts:
            file_path = output_dir / f["path"]
            file_path.parent.mkdir(parents=True, exist_ok=True)
            with open(file_path, 'w', encoding='utf-8') as fp:
                fp.write(f["content"])
            print(f"✓ Created: {file_path}")


if __name__ == "__main__":
    main()
