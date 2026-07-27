# AnySearch Web

一个基于 [AnySearch](https://www.anysearch.com/home) 统一搜索 API 的搜索工作台。项目使用 Vue 3、TypeScript、Vite 与 Cloudflare Workers 构建；Worker 仅提供固定接口的同源代理，不存储查询或 API Key。

## 功能

- 支持匿名搜索，以及可选的 AnySearch API Key 鉴权
- 支持智能路由和文档中列出的全部 40 个专业搜索标签
- 支持 `zone`、`language`、`max_results` 与 `params` 请求参数
- 展示结果标题、来源、摘要、清洗正文、搜索耗时和 Request ID
- 支持请求取消、错误重试、链接复制与正文展开
- 查询条件同步到 URL，最近搜索保存在浏览器本地
- 桌面工作台与移动端抽屉布局
- 内置 Cloudflare Worker，解决浏览器直连 AnySearch 的跨域限制

## 快速开始

环境要求：Node.js 20.19+ 或 22.12+。

```bash
npm install
npm run dev
```

打开终端中显示的本地地址。Cloudflare Vite 插件会在本地 workerd 环境中运行 Worker，`/api/v1/search` 与线上使用相同的代理逻辑。

生产构建：

```bash
npm run build
npm run preview
```

构建产物位于 `dist/`。本地预览和部署到 Cloudflare：

```bash
npm run preview
npm run deploy
```

首次从本地部署前需要运行 `npx wrangler login`。通过 Cloudflare 控制台连接 Git 仓库时，保持现有的 Workers Builds 配置即可，Wrangler 会读取根目录的 `wrangler.jsonc`。

### GitHub Pages

仓库包含 [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml)。推送到 `main` 分支或在 Actions 页面手动运行工作流后，将自动执行以下流程：

1. 使用 Node.js 22 安装锁定依赖
2. 根据当前仓库的 Pages 地址配置 Vite 基础路径
3. 构建 `dist/` 并上传 Pages artifact
4. 部署到 `github-pages` 环境

首次部署前，在仓库的 **Settings → Pages → Build and deployment** 中将 Source 设为 **GitHub Actions**。工作流构建时直接使用 `https://api.anysearch.com/v1/search` 作为接口地址。

> [!WARNING]
> 
> 由于 AnySearch API 不支持浏览器跨域请求，本项目GitHub Pages仅用于前端展示。生产环境必须通过同源代理转发请求。请参考下文的“CORS 与部署”章节。

## 接口说明

项目调用统一搜索接口：

```http
POST /v1/search
Content-Type: application/json
Authorization: Bearer <API_KEY>  # 可选
```

基础请求结构：

```json
{
  "query": "Vue 3.5 features",
  "tag": "code.doc",
  "params": { "library": "vue" },
  "zone": "cn",
  "language": "zh-CN",
  "max_results": 10,
  "format": "json"
}
```

不选择搜索标签时不会发送 `tag`，由 AnySearch 根据查询意图自动路由。选择专业标签后，可以在“扩展参数”中传入 JSON 对象；界面会显示文档标注的必填字段，并为常用能力提供示例。

成功响应中的 `data.results` 用于结果列表，`data.metadata` 用于展示返回数量与搜索耗时。错误响应的 `message` 和 `request_id` 会显示在错误状态中，便于排查 400、401、402、403、429 和 5xx 等问题。

完整接口与各标签参数以仓库内文档为准：

- [ANYSEARCH_DOCS_ZH.md](./ANYSEARCH_DOCS_ZH.md)
- [ANYSEARCH_DOCS_EN.md](./ANYSEARCH_DOCS_EN.md)

接口文档快照需要更新时，运行 `node generate-anysearch-docs.js`。该脚本会重新抓取官方文档并覆盖中英文 Markdown 文件。

## CORS 与部署

AnySearch API 当前未对浏览器跨域请求返回 `Access-Control-Allow-Origin`，且 JSON POST 的 `OPTIONS` 预检无法通过。因此，浏览器不能从静态站域名直接请求 `https://api.anysearch.com/v1/search`。

项目通过 [worker/index.ts](./worker/index.ts) 实现同源代理：

```text
浏览器  POST /api/v1/search
              |
              +-- Cloudflare Worker
                          |
                          +-- POST https://api.anysearch.com/v1/search
```

`wrangler.jsonc` 使用 `assets.run_worker_first: ["/api/*"]`，因此 API 请求先进入 Worker，Vue 页面和其他静态文件继续由 Static Assets 提供。Worker 仅接受 `/api/v1/search` 的 JSON POST，请求体上限为 1 MiB，并执行以下透传：

- 将浏览器提供的 `Authorization` 请求头转发给 AnySearch
- 保留上游 HTTP 状态、JSON 响应、Request ID、`Retry-After` 和限流响应头
- 对所有代理响应设置 `Cache-Control: no-store`
- 不转发 Cookie、客户端 IP 或其他浏览器请求头

默认上游地址已经写入 Worker，无需配置环境变量。如需替换，可以在 Cloudflare Worker 的 Variables and Secrets 中设置服务端变量：

```text
ANYSEARCH_API_URL=https://api.anysearch.com/v1/search
```

不要使用 `VITE_*` 变量保存私有 API Key：它们会出现在浏览器产物中。界面输入的 Key 仅存在于当前页面内存，并通过 Worker 原样转发；刷新后即清除，搜索历史也不包含 Key 或扩展参数。

匿名请求会从 Cloudflare 网络访问 AnySearch，可能共享 AnySearch 的匿名额度。公开部署建议要求用户提供自己的 API Key，或在 Cloudflare 控制台为 `/api/*` 配置 Rate Limiting 规则。

## 项目结构

```text
src/
├── components/
│   ├── CapabilityPicker.vue   # 40 个能力标签选择器
│   └── SearchResultCard.vue   # 单条结果与正文展开
├── data/
│   └── capabilities.ts        # 标签、分组和必填参数提示
├── services/
│   └── anysearch.ts           # 请求与错误规范化
├── App.vue                    # 工作台状态与页面结构
├── style.css                  # 全局和响应式样式
└── types.ts                   # API 与页面数据类型
worker/
└── index.ts                   # Cloudflare 同源代理与静态资源回退
wrangler.jsonc                 # Worker 入口、Assets binding 与 API 路由
```

## 可用命令

| 命令              | 说明                               |
| ----------------- | ---------------------------------- |
| `npm run dev`     | 在 Cloudflare 本地运行时启动应用   |
| `npm run build`   | 检查类型并构建 Worker 与前端       |
| `npm run preview` | 构建后通过 Wrangler 本地预览       |
| `npm run deploy`  | 构建并部署到 Cloudflare Workers    |

## 数据与隐私

- 查询内容和请求参数会发送给 AnySearch API。
- API Key 仅随搜索请求发送，不会持久化。
- 最近 12 条查询保存在浏览器 `localStorage`，可从侧栏一键清空。
- 搜索结果中的外部链接使用新窗口打开，并设置 `noopener noreferrer`。
