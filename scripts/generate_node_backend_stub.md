---
description: 生成 Node.js 后端骨架
---

# generate_node_backend_stub 执行脚本

## 输入参数

| 参数 | 必填 | 类型 | 说明 |
|------|------|------|------|
| backend_framework | ❌ | enum | express/koa/nest，默认 express |
| db | ❌ | enum | mysql/mongodb/jsonfile，默认 mysql |
| auth | ❌ | enum | jwt/wechat-session/none，默认 jwt |
| endpoints_spec | ❌ | object | 端点规范 |

---

## 执行步骤

### 步骤 1：创建项目结构

```
server/
├── app.js
├── package.json
├── config/
│   ├── database.js
│   └── index.js
├── routes/
│   ├── index.js
│   ├── auth.js
│   └── user.js
├── controllers/
│   ├── authController.js
│   └── userController.js
├── models/
│   └── User.js
├── middlewares/
│   ├── auth.js
│   └── errorHandler.js
├── utils/
│   └── response.js
├── Dockerfile
├── docker-compose.yml
└── README.md
```

### 步骤 2：生成 app.js (Express)

```javascript
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// 中间件
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 路由
app.use('/api', routes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 错误处理
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
```

### 步骤 3：生成路由 routes/index.js

```javascript
const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const userRoutes = require('./user');
const authMiddleware = require('../middlewares/auth');

router.use('/auth', authRoutes);
router.use('/users', authMiddleware, userRoutes);

module.exports = router;
```

### 步骤 4：生成控制器

**controllers/authController.js:**
```javascript
const jwt = require('jsonwebtoken');
const axios = require('axios');
const User = require('../models/User');

const WECHAT_APPID = process.env.WECHAT_APPID;
const WECHAT_SECRET = process.env.WECHAT_SECRET;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

exports.wechatLogin = async (req, res, next) => {
  try {
    const { code } = req.body;
    
    // 换取 openid 和 session_key
    const wxRes = await axios.get('https://api.weixin.qq.com/sns/jscode2session', {
      params: {
        appid: WECHAT_APPID,
        secret: WECHAT_SECRET,
        js_code: code,
        grant_type: 'authorization_code'
      }
    });
    
    const { openid, session_key } = wxRes.data;
    
    // 查找或创建用户
    let user = await User.findOne({ where: { openid } });
    if (!user) {
      user = await User.create({ openid });
    }
    
    // 生成 JWT
    const token = jwt.sign({ userId: user.id, openid }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      code: 0,
      data: { token, user: { id: user.id, nickname: user.nickname } }
    });
  } catch (error) {
    next(error);
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const { userId, openid } = req.user;
    const token = jwt.sign({ userId, openid }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ code: 0, data: { token } });
  } catch (error) {
    next(error);
  }
};
```

### 步骤 5：生成数据库配置

**config/database.js (MySQL):**
```javascript
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'miniapp',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

module.exports = sequelize;
```

**config/database.js (MongoDB):**
```javascript
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/miniapp', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

module.exports = connectDB;
```

### 步骤 6：生成 Dockerfile

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

FROM node:20-alpine AS production
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
WORKDIR /app
COPY --from=builder --chown=nodejs:nodejs /app ./
USER nodejs
EXPOSE 3000
CMD ["node", "app.js"]
```

### 步骤 7：生成 docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - DB_HOST=db
      - DB_NAME=miniapp
      - DB_USER=root
      - DB_PASSWORD=password
    depends_on:
      - db

  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: password
      MYSQL_DATABASE: miniapp
    volumes:
      - mysql_data:/var/lib/mysql
    ports:
      - "3306:3306"

volumes:
  mysql_data:
```

---

## 输出格式

```json
{
  "status": "success",
  "human_readable": "## 后端项目生成完成\n\n- 框架: {backend_framework}\n- 数据库: {db}\n- 认证: {auth}",
  "artifacts": [
    { "path": "server/app.js", "language": "javascript" },
    { "path": "server/routes/index.js", "language": "javascript" },
    { "path": "server/Dockerfile", "language": "dockerfile" },
    { "path": "server/docker-compose.yml", "language": "yaml" }
  ]
}
```
