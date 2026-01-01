# 使用指南

本文档介绍如何使用 Miniprogram Skill 进行微信小程序开发。

## 快速开始

### 1. 初始化项目

```
请执行 init_miniapp_project，参数：
- project_name: my-miniapp
- platform: wechat
- use_typescript: true
- ui_theme: default
```

### 2. 生成 UI 主题

```
请执行 generate_ui_style_guide，参数：
- ui_theme: default
- brand_colors: { "primary": "#1890ff", "secondary": "#52c41a" }
```

### 3. 从设计稿生成页面

```
请执行 generate_page_from_ui_mock，参数：
- figma_url_or_screenshot: [Figma 链接或描述]
- target_page: pages/product/detail
- use_native_components: true
```

## 最佳实践

### 原生组件优先

Skill 遵循以下组件选择优先级：
1. 微信原生组件（view, scroll-view, cover-view 等）
2. WeUI Mini 官方组件库
3. 轻量级第三方组件
4. 自定义组件

### 性能优化

- 使用 `generate_performance_profile_and_optimizations` 进行性能分析
- 遵循首屏优化建议
- 图片使用 WebP 格式 + CDN
- 长列表使用虚拟滚动或分页

### 代码质量

- 使用 `run_code_quality_and_security_checks` 检查代码
- 遵循 ESLint + Prettier 规范
- 定期进行安全扫描

## 工作流

### 完整开发流程

1. `init_miniapp_project` - 初始化项目
2. `generate_ui_style_guide` - 生成主题
3. `generate_page_from_ui_mock` - 生成页面
4. `generate_node_backend_stub` - 生成后端
5. `generate_mock_server_and_seed_data` - 生成 Mock
6. `generate_e2e_and_integration_tests` - 生成测试
7. `generate_ci_cd_and_deploy_instructions` - 配置 CI/CD
8. `generate_documentation_and_onboarding` - 生成文档

## 常见问题

### Q: 如何匹配示例库案例？

使用 `match_and_apply_example_case`，提供功能描述即可自动匹配最相似的案例：

```
请执行 match_and_apply_example_case，参数：
- feature_description: "电商商品列表页，支持筛选和排序"
- adapt_level: adapt
- use_native_components: true
```

### Q: 如何生成微信登录流程？

使用 `generate_auth_and_session_flow`：

```
请执行 generate_auth_and_session_flow，参数：
- auth_method: wechat-code
- refresh_strategy: auto-refresh
```
