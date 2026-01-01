---
description: 根据 UI 设计稿生成小程序页面代码
---

# generate_page_from_ui_mock 执行脚本

## 输入参数

| 参数 | 必填 | 类型 | 说明 |
|------|------|------|------|
| figma_url_or_screenshot | ❌ | string | Figma 链接或设计描述 |
| target_page | ✅ | string | 目标页面路径 |
| use_native_components | ❌ | boolean | 优先原生组件，默认 true |
| use_typescript | ❌ | boolean | 使用 TypeScript，默认 false |

---

## 执行步骤

### 步骤 1：分析设计稿结构

**UI 元素识别优先级：**
1. **布局容器**: view, scroll-view, swiper
2. **文本**: text, rich-text
3. **表单**: input, textarea, picker, switch, slider
4. **媒体**: image, video, camera
5. **交互**: button, navigator

### 步骤 2：原生组件映射

| 设计元素 | 优先使用 | 备选方案 |
|----------|----------|----------|
| 图片轮播 | swiper | 自定义 carousel |
| 列表 | scroll-view | recycle-view |
| 输入框 | input | 自定义 input |
| 选择器 | picker | 自定义 picker |
| 弹窗 | 原生 modal | 自定义 dialog |
| 导航栏 | navigationBar | custom-navbar |

### 步骤 3：生成页面文件

**{target_page}.wxml:**
```xml
<view class="page-container">
  <!-- 头部区域 -->
  <view class="header">
    <image class="header-bg" src="/assets/images/header-bg.png" mode="aspectFill" />
    <view class="header-content">
      <text class="header-title">页面标题</text>
    </view>
  </view>

  <!-- 内容区域 -->
  <scroll-view class="content" scroll-y enhanced show-scrollbar="{{false}}">
    <!-- 列表示例 -->
    <view class="list">
      <view class="list-item" wx:for="{{items}}" wx:key="id" bindtap="onItemTap" data-id="{{item.id}}">
        <image class="item-image" src="{{item.image}}" mode="aspectFill" lazy-load />
        <view class="item-info">
          <text class="item-title">{{item.title}}</text>
          <text class="item-desc">{{item.desc}}</text>
        </view>
        <view class="item-arrow">
          <text class="iconfont icon-arrow-right"></text>
        </view>
      </view>
    </view>
  </scroll-view>

  <!-- 底部按钮 -->
  <view class="footer">
    <button class="btn-primary" bindtap="onSubmit">提交</button>
  </view>
</view>
```

**{target_page}.wxss:**
```css
.page-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--color-bg-default);
}

.header {
  position: relative;
  height: 400rpx;
}

.header-bg {
  width: 100%;
  height: 100%;
}

.header-content {
  position: absolute;
  bottom: var(--spacing-lg);
  left: var(--spacing-lg);
}

.header-title {
  font-size: var(--font-size-xl);
  font-weight: 600;
  color: var(--color-text-inverse);
}

.content {
  flex: 1;
  padding: var(--spacing-md);
}

.list {
  background-color: var(--color-bg-paper);
  border-radius: var(--border-radius-md);
  overflow: hidden;
}

.list-item {
  display: flex;
  align-items: center;
  padding: var(--spacing-md);
  border-bottom: 1rpx solid var(--color-border-light);
}

.list-item:last-child {
  border-bottom: none;
}

.item-image {
  width: 120rpx;
  height: 120rpx;
  border-radius: var(--border-radius-sm);
  margin-right: var(--spacing-md);
}

.item-info {
  flex: 1;
}

.item-title {
  font-size: var(--font-size-md);
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-xs);
}

.item-desc {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.footer {
  padding: var(--spacing-md);
  padding-bottom: calc(var(--spacing-md) + env(safe-area-inset-bottom));
  background-color: var(--color-bg-paper);
}

.btn-primary {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  background-color: var(--color-primary);
  color: var(--color-text-inverse);
  border-radius: var(--border-radius-md);
  font-size: var(--font-size-md);
}
```

**{target_page}.js:**
```javascript
Page({
  data: {
    items: []
  },

  onLoad(options) {
    this.loadData();
  },

  async loadData() {
    wx.showLoading({ title: '加载中' });
    try {
      // 模拟数据加载
      const items = [
        { id: 1, title: '项目1', desc: '描述内容', image: '/assets/images/placeholder.png' },
        { id: 2, title: '项目2', desc: '描述内容', image: '/assets/images/placeholder.png' }
      ];
      this.setData({ items });
    } catch (error) {
      wx.showToast({ title: '加载失败', icon: 'error' });
    } finally {
      wx.hideLoading();
    }
  },

  onItemTap(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/detail/detail?id=${id}` });
  },

  onSubmit() {
    wx.showToast({ title: '提交成功', icon: 'success' });
  }
});
```

**{target_page}.json:**
```json
{
  "navigationBarTitleText": "页面标题",
  "usingComponents": {}
}
```

---

## 输出格式

```json
{
  "status": "success",
  "human_readable": "## 页面 {target_page} 生成完成\n\n使用了 X 个原生组件",
  "artifacts": [
    { "path": "{target_page}.wxml", "language": "wxml" },
    { "path": "{target_page}.wxss", "language": "css" },
    { "path": "{target_page}.js", "language": "javascript" },
    { "path": "{target_page}.json", "language": "json" }
  ]
}
```
