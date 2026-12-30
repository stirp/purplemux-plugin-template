# Purplemux Webview 插件模板

使用 Node.js 24。创建自己的插件时，**必须将 `plugin.json` 中的 `id` 改为唯一标识**，例如 `acme.counter`。官方目录会跳过占位符 `your-company.example-plugin`。不要使用 `builtin.` 或 `core.` 前缀。同步修改 `name`、视图标题和 `version`，保留模板中的 `engines` 配置。

## 开发与打包

编辑 `view.js`，保留外层立即执行函数。视图在隔离的 iframe 中运行，默认没有终端和后台权限。通过 `window.pmux` 访问已授权的能力。脚本不能包含 `import`、`require`、`Worker`、`SharedWorker` 或 HTTP(S) 地址。

如需样式，在 `view.js` 同目录创建 `view.css`，将 `pack.mjs` 中的 `styles: ''` 改为 `styles: read('view.css')`。

在模板目录运行 `node pack.mjs` 生成 `plugin-template.pmux`。运行 `node --test` 会重新打包并检查归档、清单和视图资源。

## 本地安装与更新

1. 打开「设置 → 插件 → 检查本地插件包」，选择 `plugin-template.pmux`，核对来源、ID、版本、SHA-256 和权限。
2. 选择「安装并保持停用」。审核源码后，在目标工作区选择「信任并启用」。
3. 每次发布改动前递增 `version`，例如从 `0.1.1` 升至 `0.1.2`。重新打包、测试并检查新包，选择「更新并停用所有工作区」，再逐个工作区确认信任并启用。重复安装内容相同的包不会产生新版本。
