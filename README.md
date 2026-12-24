# ani-rss-plugins-sources

`ani-rss` 官方与社区插件源索引仓库，提供统一的 `plugins.json` 清单供 `ani-rss` 检索、校验最低版本以及通过 GitHub Release 拉取与更新插件。

- 默认线上索引地址：`https://ani-rss-plugins-sources.wushuo.top/plugins.json`
- 官方插件开发文档：[https://docs.wushuo.top/dev/plugin](https://docs.wushuo.top/dev/plugin)
- 官方插件示例项目：[https://github.com/wushuo894/ani-rss-plugins](https://github.com/wushuo894/ani-rss-plugins)

## 目录结构

```text
ani-rss-plugins-sources/
├── plugins.json                  # 插件索引清单（tags + plugins）
├── scripts/
│   └── validate.mjs              # 零依赖索引校验脚本
└── .github/workflows/
    └── validate.yml              # Push / PR 自动校验工作流
```

## `plugins.json` 字段说明

```json
{
  "tags": ["下载器", "WebUI", "播放器", "通知", "官方"],
  "plugins": [
    {
      "id": "ani-rss-plugin-gopeed",
      "name": "Gopeed",
      "author": "wushuo894",
      "description": "Gopeed（够快下载器）下载器插件，支持 Basic Auth 与 X-Api-Token 鉴权。",
      "owner": "wushuo894",
      "repo": "ani-rss-plugins",
      "version": "1.0.0",
      "filename": "ani-rss-plugin-gopeed.jar",
      "minVersion": "4.0.0",
      "type": "download",
      "homepage": "https://github.com/wushuo894/ani-rss-plugins",
      "tags": ["下载器", "官方"]
    }
  ]
}
```

| 字段 | 必填 | 说明 |
| :--- | :---: | :--- |
| `id` | 是 | 全局唯一插件标识（建议与 Maven `artifactId` 一致） |
| `name` | 是 | 插件展示名称 |
| `author` | 是 | 插件作者 |
| `description` | 是 | 插件简介 |
| `owner` | 是 | GitHub 仓库所有者（用于查询 `releases/latest`） |
| `repo` | 是 | GitHub 仓库名 |
| `version` | 是 | 插件当前最新版本号（如 `1.0.0`，用于与本地已安装版本直接对比判断是否有更新） |
| `filename` | 是 | GitHub Release 附件文件名，必须以 `.jar` 结尾且与发布产物完全同名 |
| `minVersion` | 是 | 要求的最低 `ani-rss` 版本（如 `4.0.0`） |
| `type` | 是 | 插件类型，可选 `download`（下载器）、`webui`（WebUI）、`player`（播放器）、`notification`（通知） |
| `homepage` | 否 | 插件主页或文档链接 |
| `tags` | 是 | 分类标签列表，需在顶层 `tags` 中声明 |

## 插件类型说明

| `type` | 说明 | JAR 内要求 |
| :--- | :--- | :--- |
| `download` | 下载器插件 | 实现 `BaseDownload` 并标注 `@Component`，`plugin.json` 中设置 `"type": "download"` |
| `notification` | 通知插件 | 实现 `BaseNotification` 并标注 `@Component`，`plugin.json` 中设置 `"type": "notification"` 并可通过 `params.fields` 声明配置表单 |
| `webui` | WebUI 插件 | 前端构建产物位于 `META-INF/resources/`，`plugin.json` 中设置 `"type": "webui"`（同一时间仅生效一个 WebUI 插件，安装新插件会自动替换旧插件） |
| `player` | 播放器插件 | 静态构建产物位于 `META-INF/resources/player/`（提供 `ani-player.js` 注册 `<ani-player>`），`plugin.json` 中设置 `"type": "player"` |

## 提交第三方插件

> 开发插件前可先查阅 [插件开发文档](https://docs.wushuo.top/dev/plugin) 并参考 [官方插件示例项目](https://github.com/wushuo894/ani-rss-plugins)。

1. 确保你的插件 JAR 根目录包含合法的 `plugin.json`（含 `name`、`type`、`version`、`minVersion` 等字段），并在 GitHub Release 上传与 `filename` 完全同名的 `.jar` 附件。
2. Fork 本仓库并在 `plugins.json` 的 `plugins` 数组中添加插件信息。
3. 本地运行校验脚本确认格式无误：
   ```bash
   node scripts/validate.mjs
   ```
4. 提交 Pull Request，等待 GitHub Actions 自动校验通过后合并。
