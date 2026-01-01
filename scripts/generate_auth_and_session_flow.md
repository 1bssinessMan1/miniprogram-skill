---
description: 生成微信登录与会话管理流程
---

# generate_auth_and_session_flow 执行脚本

## 输入参数

| 参数 | 必填 | 类型 | 说明 |
|------|------|------|------|
| auth_method | ❌ | enum | wechat-code/jwt/custom，默认 wechat-code |
| refresh_strategy | ❌ | enum | auto-refresh/manual/sliding-window |
| sensitive_fields | ❌ | array | 敏感字段列表 |

---

## 执行步骤

### 步骤 1：认证流程图

```mermaid
sequenceDiagram
    participant MP as 小程序
    participant Server as 后端服务
    participant WX as 微信服务器

    MP->>MP: wx.login() 获取 code
    MP->>Server: POST /api/auth/login { code }
    Server->>WX: GET jscode2session
    WX-->>Server: { openid, session_key }
    Server->>Server: 创建/更新用户
    Server->>Server: 生成 JWT token
    Server-->>MP: { token, userInfo }
    MP->>MP: 存储 token
    
    Note over MP,Server: 后续请求携带 token
    MP->>Server: GET /api/user (Authorization: Bearer token)
    Server->>Server: 验证 JWT
    Server-->>MP: { userData }
```

### 步骤 2：小程序端登录封装

**utils/auth.js:**
```javascript
const API_BASE = 'https://your-api.com/api';

class AuthService {
  constructor() {
    this.token = wx.getStorageSync('token') || null;
    this.userInfo = wx.getStorageSync('userInfo') || null;
  }

  /** 微信登录 */
  async login() {
    try {
      // 1. 获取 code
      const { code } = await this.wxLogin();
      
      // 2. 发送到后端换取 token
      const res = await this.request('/auth/login', { method: 'POST', data: { code } });
      
      if (res.code === 0) {
        this.token = res.data.token;
        this.userInfo = res.data.user;
        
        wx.setStorageSync('token', this.token);
        wx.setStorageSync('userInfo', this.userInfo);
        
        return { success: true, user: this.userInfo };
      }
      
      return { success: false, error: res.message };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /** 检查登录状态 */
  async checkLogin() {
    if (!this.token) return false;
    
    try {
      await wx.checkSession();
      // 验证 token 有效性
      const res = await this.request('/auth/verify');
      return res.code === 0;
    } catch {
      return false;
    }
  }

  /** 刷新 token */
  async refreshToken() {
    try {
      const res = await this.request('/auth/refresh', { method: 'POST' });
      if (res.code === 0) {
        this.token = res.data.token;
        wx.setStorageSync('token', this.token);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  /** 登出 */
  logout() {
    this.token = null;
    this.userInfo = null;
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
  }

  /** 封装 wx.login */
  wxLogin() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: resolve,
        fail: reject
      });
    });
  }

  /** 请求封装 */
  request(url, options = {}) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: `${API_BASE}${url}`,
        method: options.method || 'GET',
        data: options.data,
        header: {
          'Authorization': this.token ? `Bearer ${this.token}` : '',
          'Content-Type': 'application/json'
        },
        success: (res) => resolve(res.data),
        fail: reject
      });
    });
  }
}

export default new AuthService();
```

### 步骤 3：请求拦截器（自动刷新 token）

**utils/request.js:**
```javascript
import auth from './auth';

const API_BASE = 'https://your-api.com/api';
let isRefreshing = false;
let refreshSubscribers = [];

function subscribeTokenRefresh(cb) {
  refreshSubscribers.push(cb);
}

function onRefreshed(token) {
  refreshSubscribers.forEach(cb => cb(token));
  refreshSubscribers = [];
}

async function request(url, options = {}) {
  const token = auth.token;
  
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${API_BASE}${url}`,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Authorization': token ? `Bearer ${token}` : '',
        'Content-Type': 'application/json'
      },
      success: async (res) => {
        // Token 过期处理
        if (res.statusCode === 401) {
          if (!isRefreshing) {
            isRefreshing = true;
            const refreshed = await auth.refreshToken();
            isRefreshing = false;
            
            if (refreshed) {
              onRefreshed(auth.token);
              // 重试原请求
              resolve(request(url, options));
            } else {
              // 刷新失败，跳转登录
              auth.logout();
              wx.navigateTo({ url: '/pages/login/login' });
              reject(new Error('Token expired'));
            }
          } else {
            // 等待 token 刷新完成后重试
            subscribeTokenRefresh(() => {
              resolve(request(url, options));
            });
          }
          return;
        }
        
        resolve(res.data);
      },
      fail: reject
    });
  });
}

export default request;
```

### 步骤 4：后端 JWT 中间件

**middlewares/auth.js:**
```javascript
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ code: 401, message: 'Unauthorized' });
  }
  
  const token = authHeader.split(' ')[1];
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ code: 401, message: 'Token expired' });
    }
    return res.status(401).json({ code: 401, message: 'Invalid token' });
  }
};
```

---

## 安全注意事项

> [!WARNING]
> 1. **session_key 不要传给前端**，只在后端使用
> 2. **JWT Secret 使用强密钥**，至少 256 位
> 3. **敏感数据加密存储**，如手机号、身份证号
> 4. **HTTPS 必须开启**，保护传输安全

---

## 输出格式

```json
{
  "status": "success",
  "human_readable": "## 认证流程生成完成\n\n- 认证方式: {auth_method}\n- 刷新策略: {refresh_strategy}",
  "artifacts": [
    { "path": "miniapp/utils/auth.js", "language": "javascript" },
    { "path": "miniapp/utils/request.js", "language": "javascript" },
    { "path": "server/middlewares/auth.js", "language": "javascript" },
    { "path": "docs/auth-flow.md", "language": "markdown" }
  ],
  "auth_flow_diagram": "mermaid sequence diagram..."
}
```
