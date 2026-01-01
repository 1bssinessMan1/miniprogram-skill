---
description: 生成 UI 主题与 design tokens
---

# generate_ui_style_guide 执行脚本

## 输入参数

| 参数 | 必填 | 类型 | 说明 |
|------|------|------|------|
| ui_theme | ❌ | string | 主题名称，默认 default |
| brand_colors | ❌ | object | 品牌色彩配置 |
| base_font | ❌ | string | 基础字体，默认 PingFang SC |

---

## 执行步骤

### 步骤 1：定义色彩系统

**主色调生成规则：**
```
primary: 主色（品牌色）
primaryLight: 主色 + 20% 亮度
primaryDark: 主色 - 20% 亮度
```

**语义色彩：**
| 语义 | 默认值 | 用途 |
|------|--------|------|
| success | #52c41a | 成功状态 |
| warning | #faad14 | 警告状态 |
| error | #ff4d4f | 错误状态 |
| info | #1890ff | 信息提示 |

### 步骤 2：生成 design-tokens.json

```json
{
  "colors": {
    "primary": "{brand_colors.primary || '#1890ff'}",
    "primaryLight": "#40a9ff",
    "primaryDark": "#096dd9",
    "secondary": "{brand_colors.secondary || '#52c41a'}",
    "text": {
      "primary": "#333333",
      "secondary": "#666666",
      "disabled": "#999999",
      "inverse": "#ffffff"
    },
    "background": {
      "default": "#f5f5f5",
      "paper": "#ffffff"
    },
    "border": {
      "default": "#e8e8e8",
      "light": "#f0f0f0"
    }
  },
  "spacing": {
    "xs": "8rpx",
    "sm": "16rpx",
    "md": "24rpx",
    "lg": "32rpx",
    "xl": "48rpx"
  },
  "typography": {
    "fontFamily": "{base_font}, -apple-system, sans-serif",
    "fontSize": {
      "xs": "24rpx",
      "sm": "28rpx",
      "md": "32rpx",
      "lg": "36rpx",
      "xl": "44rpx"
    },
    "fontWeight": {
      "regular": 400,
      "medium": 500,
      "bold": 700
    }
  },
  "borderRadius": {
    "sm": "8rpx",
    "md": "16rpx",
    "lg": "24rpx",
    "full": "9999rpx"
  },
  "shadows": {
    "sm": "0 2rpx 8rpx rgba(0, 0, 0, 0.08)",
    "md": "0 4rpx 16rpx rgba(0, 0, 0, 0.1)",
    "lg": "0 8rpx 24rpx rgba(0, 0, 0, 0.12)"
  }
}
```

### 步骤 3：生成 theme/variables.wxss

```css
/* 自动生成的主题变量 - 请勿手动修改 */
page {
  /* 色彩 */
  --color-primary: #1890ff;
  --color-primary-light: #40a9ff;
  --color-primary-dark: #096dd9;
  --color-secondary: #52c41a;
  --color-success: #52c41a;
  --color-warning: #faad14;
  --color-error: #ff4d4f;
  --color-info: #1890ff;
  
  /* 文字色彩 */
  --color-text-primary: #333333;
  --color-text-secondary: #666666;
  --color-text-disabled: #999999;
  --color-text-inverse: #ffffff;
  
  /* 背景色彩 */
  --color-bg-default: #f5f5f5;
  --color-bg-paper: #ffffff;
  
  /* 边框色彩 */
  --color-border-default: #e8e8e8;
  --color-border-light: #f0f0f0;
  
  /* 间距 */
  --spacing-xs: 8rpx;
  --spacing-sm: 16rpx;
  --spacing-md: 24rpx;
  --spacing-lg: 32rpx;
  --spacing-xl: 48rpx;
  
  /* 字体大小 */
  --font-size-xs: 24rpx;
  --font-size-sm: 28rpx;
  --font-size-md: 32rpx;
  --font-size-lg: 36rpx;
  --font-size-xl: 44rpx;
  
  /* 圆角 */
  --border-radius-sm: 8rpx;
  --border-radius-md: 16rpx;
  --border-radius-lg: 24rpx;
  --border-radius-full: 9999rpx;
}
```

### 步骤 4：生成 UI 风格指南文档

```markdown
# UI 风格指南

## 色彩

### 主色
- **Primary**: #1890ff - 用于主要按钮、链接、强调元素
- **Secondary**: #52c41a - 用于次要操作、成功状态

### 语义色彩
- **Success**: #52c41a - 成功、完成状态
- **Warning**: #faad14 - 警告、提醒
- **Error**: #ff4d4f - 错误、失败
- **Info**: #1890ff - 信息提示

## 间距规范

| 名称 | 值 | 使用场景 |
|------|-----|----------|
| xs | 8rpx | 紧凑元素间距 |
| sm | 16rpx | 小型元素间距 |
| md | 24rpx | 标准间距 |
| lg | 32rpx | 区块间距 |
| xl | 48rpx | 大区块间距 |

## 按钮样式

### Primary Button
- 背景色: var(--color-primary)
- 文字色: #ffffff
- 圆角: var(--border-radius-md)
- 高度: 88rpx

### Secondary Button
- 背景色: transparent
- 边框: 1px solid var(--color-primary)
- 文字色: var(--color-primary)
```

---

## 输出格式

```json
{
  "status": "success",
  "human_readable": "## UI 风格指南生成完成\n\n- 主色: {primary}\n- 主题: {ui_theme}",
  "artifacts": [
    { "path": "design-tokens.json", "content": "...", "language": "json" },
    { "path": "theme/variables.wxss", "content": "...", "language": "css" },
    { "path": "docs/ui-style-guide.md", "content": "...", "language": "markdown" }
  ]
}
```
