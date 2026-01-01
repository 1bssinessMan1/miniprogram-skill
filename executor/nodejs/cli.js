#!/usr/bin/env node
/**
 * Miniprogram Skill CLI
 * 
 * 用法:
 *   miniapp <intent> --params '{"key": "value"}' [--output <dir>] [--dry-run]
 */

const fs = require('fs');
const path = require('path');
const { MiniprogramExecutor } = require('./executor');

function parseArgs(args) {
    const result = { intent: null, params: {}, output: '.', dryRun: false, help: false };
    let i = 0;

    while (i < args.length) {
        const arg = args[i];
        if (arg === '--help' || arg === '-h') {
            result.help = true;
        } else if (arg === '--params' || arg === '-p') {
            i++;
            if (args[i]) {
                try { result.params = JSON.parse(args[i]); } catch (e) {
                    console.error('Error: Invalid JSON in --params');
                    process.exit(1);
                }
            }
        } else if (arg === '--output' || arg === '-o') {
            i++;
            if (args[i]) result.output = args[i];
        } else if (arg === '--dry-run') {
            result.dryRun = true;
        } else if (!arg.startsWith('-') && !result.intent) {
            result.intent = arg;
        }
        i++;
    }
    return result;
}

function showHelp() {
    console.log(`
Miniprogram Skill CLI - 微信小程序开发执行引擎

用法:
  miniapp <intent> [options]

Intent 列表:
  init_miniapp_project           初始化小程序项目骨架
  generate_ui_style_guide        生成 UI 主题与 design tokens
  generate_page_from_ui_mock     根据设计稿生成页面代码
  generate_node_backend_stub     生成 Node.js 后端骨架
  generate_auth_and_session_flow 生成微信登录流程
  generate_component_library     生成组件库

选项:
  --params, -p <json>   JSON 格式的参数
  --output, -o <dir>    输出目录 (默认: 当前目录)
  --dry-run             预览模式，不写入文件
  --help, -h            显示帮助信息

示例:
  # 初始化小程序项目
  miniapp init_miniapp_project -p '{"project_name": "my-app"}'

  # 生成页面
  miniapp generate_page_from_ui_mock -p '{"target_page": "pages/product/detail"}'

  # 预览后端生成
  miniapp generate_node_backend_stub -p '{"db": "mongodb"}' --dry-run
`);
}

function writeFiles(files, outputDir, dryRun) {
    for (const file of files) {
        const filePath = path.join(outputDir, file.path);
        if (dryRun) {
            console.log(`[DRY-RUN] Would create: ${filePath}`);
        } else {
            const dir = path.dirname(filePath);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(filePath, file.content, 'utf-8');
            console.log(`✓ Created: ${filePath}`);
        }
    }
}

async function main() {
    const args = process.argv.slice(2);
    const options = parseArgs(args);

    if (options.help || !options.intent) {
        showHelp();
        process.exit(options.help ? 0 : 1);
    }

    const executor = new MiniprogramExecutor();
    console.log(`\n🚀 Executing intent: ${options.intent}\n`);

    const result = await executor.execute({
        intentName: options.intent,
        params: options.params
    });

    console.log(result.humanReadable);
    console.log('');

    if (result.status === 'success') {
        const files = result.artifacts || [];
        if (files.length > 0) {
            console.log(`\n📁 Files to ${options.dryRun ? 'generate' : 'create'}:\n`);
            writeFiles(files, options.output, options.dryRun);
        }
        if (!options.dryRun) console.log(`\n✅ Done! Generated ${files.length} file(s).`);
    } else {
        console.error(`\n❌ Error: ${result.error}`);
        process.exit(1);
    }
}

main().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});
