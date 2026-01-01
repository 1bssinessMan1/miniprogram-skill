# Miniprogram Skill - 微信小程序开发 Intent 集合

这是一个专为微信小程序开发设计的 Claude Skill，提供从项目初始化到部署运维的完整工具集。

## 🎯 核心能力

- **前端代码生成**：高质量 WXML/WXSS/JS/JSON，优先使用原生组件
- **UI 设计系统**：主题、配色、design tokens、动效规范
- **示例库改写**：基于优质小程序案例匹配与智能改写
- **后端集成**：Vue 管理后台 + Node.js 后端 + 数据库
- **DevOps**：CI/CD、构建、云函数部署
- **质量保障**：代码检测、性能优化、可访问性建议

## 📋 Intent 列表 (20个)

| 序号 | Intent 名称 | 用途 |
|------|-------------|------|
| 1 | `init_miniapp_project` | 初始化小程序项目骨架 |
| 2 | `generate_ui_style_guide` | 生成 UI 主题与 design tokens |
| 3 | `generate_page_from_ui_mock` | 从 Figma/设计稿生成页面代码 |
| 4 | `match_and_apply_example_case` | 匹配示例库案例并改写 |
| 5 | `generate_api_integration_for_vue_admin` | 生成 Vue 管理后台 API 对接 |
| 6 | `generate_node_backend_stub` | 生成 Node.js 后端骨架 |
| 7 | `generate_db_schema_and_migrations` | 生成数据库模式与迁移 |
| 8 | `generate_offline_data_and_sync_strategy` | 离线数据与同步策略 |
| 9 | `generate_auth_and_session_flow` | 微信登录与会话管理 |
| 10 | `ui_quality_and_consistency_check` | UI 质量一致性检查 |
| 11 | `generate_component_library` | 生成组件库 |
| 12 | `generate_animation_and_interaction_snippets` | 动效与交互代码片段 |
| 13 | `generate_performance_profile_and_optimizations` | 性能分析与优化 |
| 14 | `generate_e2e_and_integration_tests` | E2E 与集成测试 |
| 15 | `generate_mock_server_and_seed_data` | Mock Server 与种子数据 |
| 16 | `generate_ci_cd_and_deploy_instructions` | CI/CD 与部署说明 |
| 17 | `run_code_quality_and_security_checks` | 代码质量与安全检查 |
| 18 | `generate_documentation_and_onboarding` | 文档与开发者入门 |
| 19 | `generate_release_and_versioning_plan` | 发布与版本策略 |
| 20 | `generate_observability_and_alerting` | 监控与告警 |

## 🚀 快速开始

### 通用参数

| 参数 | 说明 | 可选值 |
|------|------|--------|
| `project_type` | 平台类型 | `miniapp` \| `mp-alipay` \| `mp-bytedance` |
| `ui_theme` | UI 主题 | `default` \| `dark` \| `custom` |
| `use_typescript` | 使用 TypeScript | `true` \| `false` |
| `state_management` | 状态管理 | `mobx` \| `redux` \| `pinia` \| `none` |
| `db` | 数据库 | `mysql` \| `mongodb` \| `jsonfile` |
| `auth` | 认证方式 | `jwt` \| `wechat-session` \| `none` |

### 输出格式

统一返回 envelope JSON：
```json
{
  "status": "success",
  "human_readable": "markdown 说明",
  "artifacts": [
    { "path": "pages/index/index.wxml", "content": "...", "language": "wxml" }
  ],
  "metadata": { "estimated_time_min": 5, "tags": [], "license_notes": "" }
}
```

## 📁 目录结构

```
miniprogram skill/
├── README.md
├── skill.json               # Skill 主配置
├── intents/                 # 20 个 Intent 定义
├── scripts/                 # 执行脚本 (Markdown)
├── templates/               # 输出模板
├── workflows/               # 工作流配置
└── docs/                    # 文档
```

## 🔄 示例工作流

**快速启动流程：**
1. `init_miniapp_project` → 项目骨架
2. `generate_ui_style_guide` → 主题配置
3. `generate_page_from_ui_mock` → 页面代码
4. `generate_component_library` → 组件库
5. `generate_node_backend_stub` → 后端骨架
6. `generate_db_schema_and_migrations` → 数据库
7. `generate_api_integration_for_vue_admin` → API 对接
8. `generate_mock_server_and_seed_data` → Mock 服务
9. `generate_e2e_and_integration_tests` → 测试
10. `generate_ci_cd_and_deploy_instructions` → 部署
