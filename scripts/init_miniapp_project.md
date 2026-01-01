---
description: 初始化微信小程序项目骨架
---

# init_miniapp_project 执行脚本

## 输入参数

| 参数 | 必填 | 类型 | 说明 |
|------|------|------|------|
| project_name | ✅ | string | 项目名称 |
| platform | ❌ | enum | 平台：wechat/alipay/bytedance，默认 wechat |
| use_typescript | ❌ | boolean | 是否使用 TypeScript，默认 false |
| ui_theme | ❌ | string | UI 主题，默认 default |

---

## 执行步骤

### 步骤 1：创建目录结构

```
{project_name}/
├── app.js (或 app.ts)
├── app.json
├── app.wxss
├── project.config.json
├── sitemap.json
├── pages/
│   └── index/
│       ├── index.wxml
│       ├── index.wxss
│       ├── index.js (或 index.ts)
│       └── index.json
├── components/
├── utils/
├── assets/
│   └── icons/
├── design-tokens.json
└── README.md
```

### 步骤 2：生成 app.json

```json
{
  "pages": [
    "pages/index/index"
  ],
  "window": {
    "backgroundTextStyle": "light",
    "navigationBarBackgroundColor": "#ffffff",
    "navigationBarTitleText": "{project_name}",
    "navigationBarTextStyle": "black"
  },
  "style": "v2",
  "sitemapLocation": "sitemap.json"
}
```

### 步骤 3：生成 app.wxss（含 CSS 变量）

```css
page {
  --primary-color: #1890ff;
  --secondary-color: #52c41a;
  --warning-color: #faad14;
  --error-color: #ff4d4f;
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
}
```

### 步骤 4：生成 app.js / app.ts

**JavaScript 版本：**
```javascript
App({
  globalData: {
    userInfo: null,
    systemInfo: null
  },

  onLaunch() {
    // 获取系统信息
    this.globalData.systemInfo = wx.getSystemInfoSync();
    
    // 检查登录状态
    this.checkLogin();
  },

  checkLogin() {
    wx.checkSession({
      success: () => {
        console.log('Session valid');
      },
      fail: () => {
        console.log('Session expired');
      }
    });
  }
});
```

**TypeScript 版本：**
```typescript
interface IGlobalData {
  userInfo: WechatMiniprogram.UserInfo | null;
  systemInfo: WechatMiniprogram.SystemInfo | null;
}

App<IGlobalData>({
  globalData: {
    userInfo: null,
    systemInfo: null
  },

  onLaunch() {
    this.globalData.systemInfo = wx.getSystemInfoSync();
    this.checkLogin();
  },

  checkLogin() {
    wx.checkSession({
      success: () => console.log('Session valid'),
      fail: () => console.log('Session expired')
    });
  }
});
```

### 步骤 5：生成 project.config.json

```json
{
  "description": "项目配置文件",
  "packOptions": {
    "ignore": [
      { "type": "file", "value": ".eslintrc.js" },
      { "type": "folder", "value": "node_modules" }
    ]
  },
  "setting": {
    "urlCheck": true,
    "es6": true,
    "enhance": true,
    "postcss": true,
    "minified": true,
    "newFeature": true
  },
  "compileType": "miniprogram",
  "libVersion": "2.25.0",
  "appid": "your-appid-here",
  "projectname": "{project_name}"
}
```

### 步骤 6：生成首页 pages/index/index

**index.wxml:**
```xml
<view class="container">
  <view class="header">
    <text class="title">欢迎使用 {project_name}</text>
  </view>
  
  <view class="content">
    <button class="btn-primary" bindtap="onTapButton">
      开始使用
    </button>
  </view>
</view>
```

**index.wxss:**
```css
.container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-lg);
}

.header {
  margin-bottom: var(--spacing-xl);
}

.title {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--text-color);
}

.btn-primary {
  width: 80%;
  height: 88rpx;
  line-height: 88rpx;
  background-color: var(--primary-color);
  color: #ffffff;
  border-radius: var(--border-radius-md);
  font-size: var(--font-size-md);
}
```

**index.js:**
```javascript
Page({
  data: {
    message: 'Hello World'
  },

  onLoad() {
    console.log('Page loaded');
  },

  onTapButton() {
    wx.showToast({
      title: '欢迎！',
      icon: 'success'
    });
  }
});
```

---

## 输出格式

```json
{
  "status": "success",
  "human_readable": "## 项目 {project_name} 初始化完成\n\n- 平台: {platform}\n- TypeScript: {use_typescript}\n- 生成了 X 个文件",
  "artifacts": [
    { "path": "app.json", "content": "...", "language": "json" },
    { "path": "app.wxss", "content": "...", "language": "css" },
    { "path": "app.js", "content": "...", "language": "javascript" }
  ],
  "metadata": {
    "estimated_time_min": 2,
    "tags": ["miniapp", "init", "scaffold"]
  }
}
```
