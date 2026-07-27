# AnySearch Web

一个基于 [AnySearch](https://www.anysearch.com/home) 统一搜索 API 的纯前端搜索工作台。项目使用 Vue 3、TypeScript 与 Vite 构建，不包含业务后端，也不会在代码中保存 API Key。

## 功能

- 支持匿名搜索，以及可选的 AnySearch API Key 鉴权
- 支持智能路由和文档中列出的全部 40 个专业搜索标签
- 支持 `zone`、`language`、`max_results` 与 `params` 请求参数
- 展示结果标题、来源、摘要、清洗正文、搜索耗时和 Request ID
- 支持请求取消、错误重试、链接复制与正文展开
- 查询条件同步到 URL，最近搜索保存在浏览器本地
- 桌面工作台与移动端抽屉布局

## 快速开始

环境要求：Node.js 20.19+ 或 22.12+。

```bash
npm install
npm run dev
```

打开终端中显示的本地地址。开发服务器已将 `/api/*` 代理到 `https://api.anysearch.com/*`，因此本地环境可直接进行匿名搜索。

生产构建：

```bash
npm run build
npm run preview
```

构建产物位于 `dist/`。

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

本项目仍是纯前端项目：开发环境使用 Vite 自带代理；生产环境需要由静态托管平台或 Web 服务器提供同源转发：

```text
浏览器  POST /api/v1/search
              |
              +-- 反向代理 --> https://api.anysearch.com/v1/search
```

Nginx 示例：

```nginx
location /api/ {
    proxy_pass https://api.anysearch.com/;
    proxy_ssl_server_name on;
    proxy_set_header Host api.anysearch.com;
}
```

如果托管平台使用其他同源路径，可以在构建时指定完整地址：

```bash
VITE_ANYSEARCH_API_URL=/your-proxy/v1/search npm run build
```

不要将私有 API Key 写入 `.env` 并打包到前端。所有 `VITE_*` 变量都会出现在浏览器产物中。界面输入的 Key 仅存在于当前页面内存，刷新后即清除；搜索历史不包含 Key 或扩展参数。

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
```

## 可用命令

| 命令              | 说明                               |
| ----------------- | ---------------------------------- |
| `npm run dev`     | 启动 Vite 开发服务器与 API 代理    |
| `npm run build`   | 执行 TypeScript 检查并生成生产产物 |
| `npm run preview` | 本地预览生产产物与 API 代理        |

## 数据与隐私

- 查询内容和请求参数会发送给 AnySearch API。
- API Key 仅随搜索请求发送，不会持久化。
- 最近 12 条查询保存在浏览器 `localStorage`，可从侧栏一键清空。
- 搜索结果中的外部链接使用新窗口打开，并设置 `noopener noreferrer`。
