# AnySearch 中文文档

> AnySearch 官方中文文档的离线 Markdown 快照。网页中折叠显示的 Tags/Params 已全部展开。

- **来源**: https://www.anysearch.com/docs
- **抓取时间**: 2026-07-26T13:33:32.198Z
- **最新内容更新时间**: 2026-07-21T07:37:54Z
- **覆盖范围**: 16 个章节、62 个内容块、40 个搜索标签

## 快速开始

只需两步，即可将强大的 AI 搜索能力接入您的应用：通过控制台获取 API Key（或直接匿名调用体验免费额度），然后发起您的第一次搜索请求。

API Base URL: https://api.anysearch.com

```bash
# 注意：通过 MCP / Skill 方式使用时，AI 代理会自动处理参数路由。直接调用 API 时，开发者需根据使用场景手动填写合适的 tag 和 params，以获得最佳搜索效果。

curl -X POST https://api.anysearch.com/v1/search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Go 1.26 release notes",
    "tag": "code.doc",
    "params": {"library": "golang"},
    "max_results": 10
   }'
```

```bash
# 注意：通过 MCP / Skill 方式使用时，AI 代理会自动处理参数路由。直接调用 API 时，开发者需根据使用场景手动填写合适的 tag 和 params，以获得最佳搜索效果。

curl -X POST https://api.anysearch.com/v1/search \
  -H "Authorization: Bearer YOUR_ANYSEARCH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Go 1.26 release notes",
    "tag": "code.doc",
    "params": {"library": "golang"},
    "max_results": 10
  }'
```

> 请将 YOUR_ANYSEARCH_API_KEY 替换为您的真实 API Key。可在控制台免费创建。

## 认证

AnySearch 搜索 API (/v1/*) 支持灵活的认证策略，您可以根据业务阶段选择是否携带 API Key：

| 调用方式 | Header 格式 | 额度与限流规则 |
| --- | --- | --- |
| 匿名调用 | 不提供 Authorization 头 | 按客户端 IP 维度进行限流，并消耗每日免费额度 (Daily Free Quota) |
| 认证调用 | Authorization: Bearer YOUR_ANYSEARCH_API_KEY | 按 API Key 绑定的付费额度计费，享有更高的并发限流阈值 |

> 注意：如果您在请求中携带了 Authorization 头但 Key 非法、已禁用或已过期，系统将返回 401 Unauthorized 或 403 Forbidden，而不会降级为匿名调用。

## API 接口

POST /v1/search

统一搜索接口。根据查询意图自动路由至最佳数据源，并对结果进行融合排序。

可选 API Key 认证（匿名按 IP 限流并消耗每日免费额度）

### 请求参数

| 字段 | 类型 | 必须 | 描述 |
| --- | --- | --- | --- |
| query | string | 必选 | 搜索查询 |
| max_results | int | 非必选 | 返回结果数量，例如 10，默认 10，范围 1–20 |
| tag | string | 非必选 | 子域能力标签，单个值，格式为 {domain}.{sub_domain}，例如 "code.doc" |
| zone | string | 非必选 | 地区，取值为 cn 或 intl |
| language | string | 非必选 | 偏好语言，例如 zh-CN 或 en |
| params | object | 非必选 | 透传给 AnyMix 的扩展参数，例如 {"ticker": "AAPL"} |
| format | string | 非必选 | 输出格式，取值为 json 或 markdown |

### 请求示例

```bash
curl -X POST https://api.anysearch.com/v1/search \
  -H "Authorization: Bearer YOUR_ANYSEARCH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Go 1.26 release notes",
    "max_results": 10
  }'
```

### 请求示例（带参数）

```bash
curl -X POST https://api.anysearch.com/v1/search \
  -H "Authorization: Bearer YOUR_ANYSEARCH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Go 1.26 release notes",
    "tag": "code.doc",
    "params": {"library": "golang"},
    "max_results": 10
  }
```

### 响应格式

成功的 200 请求会返回包含 results 数组和 metadata 的 JSON 结构。

#### Results 字段说明

| 字段名 | 说明 |
| --- | --- |
| title (string) | 结果标题 |
| url (string) | 原始来源 URL |
| snippet (string) | 简短摘要 |
| content (string) | 清洗后的正文内容 |

#### Metadata 字段说明

| 字段名 | 说明 |
| --- | --- |
| total_results (int) | 返回的结果总数 |
| search_time_ms (int) | 搜索总耗时（毫秒） |

#### 完整响应示例

```json
{
    "code": 0,
    "message": "success",
    "request_id": "a035db5c-2380-4c1d-900d-15c3d1f41a5a",
    "data": {
        "results": [
          {
            "title": "Go 1.26 Release Notes",
            "url": "https://go.dev/doc/go1.26",
            "snippet": "Go 1.26 is a major release...",
            "content": "Detailed content here..."
          }
        ],
        "metadata": {
            "total_results": 10,
            "search_time_ms": 946
        }
    }
}
```

#### 错误响应示例

```json
{
    "code": -1,
    "message": "Missing required params for tag 'code.doc': library.",
    "request_id": "a035db5c-2380-4c1d-900d-15c3d1f41a5a",
}
```

### 错误码

所有错误响应均包含 request_id 字段。429 响应额外包含 Retry-After 和 X-RateLimit-* 响应头。

| 状态码 | symbol | 说明 |
| --- | --- | --- |
| 400 | invalid_request | 请求体非法、query 为空、tag / zone / format等字段值非法 |
| 400 | invalid_extract_url | extract 工具的 url 缺失、scheme 非 http/https、URL 解析失败、缺少 host |
| 401 | invalid_api_key | API Key 不存在、已禁用、未绑定账号或账号缺失 |
| 401 | invalid_auth_header | Authorization 头格式不合法（不是 Bearer xxx 形式） |
| 402 | daily_free_quota_exhausted | 匿名 IP 当日免费额度已用尽；响应中会带自动注册账号信息（username / password / api_key），可直接使用该 Key 继续调用 |
| 402 | quota_exhausted | API Key 或账号当前周期付费额度已用尽，data 含 quota_limit / quota_used / quota_remaining |
| 402 | user_daily_quota_exhausted | 注册用户当日免费额度已用尽，且账号未购买付费额度，需等次日重置或购买套餐 |
| 403 | expired_api_key | API Key 已过期 |
| 403 | private_capability_not_enabled | 当前 API Key 未启用所请求的私有 capability，需联系运营开通 |
| 403 | account_disabled | API Key 关联账号已被禁用 |
| 415 | extract_unsupported_content | extract 目标响应 Content-Type 不是 text/html |
| 429 | rate_limit_exceeded_user | 账号维度聚合限流（同一账号下所有 Key 合并计算）触发 |
| 429 | rate_limit_exceeded | 单个 API Key 或匿名 IP 维度限流触发，data 含 retry_after / limit / remaining / reset_at |
| 500 | internal_error | 服务端内部错误，可重试 |
| 502 | extract_fetch_failed | extract 抓取失败：DNS / TCP / TLS / 读 body / 解析 HTML 等层面错误（非超时） |
| 502 | extract_upstream_error | extract 目标站返回非 2xx HTTP 响应 |
| 503 | quota_check_failed | 额度检查依赖暂不可用，建议短暂退避后重试 |
| 503 | guard_evaluate_failed | Guard 评估阶段依赖（KeyStore / 限流器等）返回错误，建议短暂退避后重试 |
| 503 | capability_temporarily_unavailable | 所请求的能力（含底层插件后端）暂时不可用，建议退避重试 |
| 503 | service_unavailable | 服务暂时不可用，建议退避重试 |
| 504 | extract_timeout | extract 抓取超时（默认 30s 上限） |

### Tags & Params

#### academic

##### `academic.biomedical`

生物医学文献

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `date_type` | 否 | Date filter dimension. Values: `pdat` (publication date, default), `edat` (entry date), `mdat` (modification date) |
| `field` | 否 | Query field restriction. Values: `tiab` (title+abstract, default), `title` (title only), `author` (author), `journal` (journal), `mesh` (MeSH terms), `all` (all fields). Used to control PubMed field tags during query rewriting, avoiding ambiguity from automatic MeSH expansion. |
| `has_pdf` | 否 | Whether to return only publications with PDF full text. |
| `open_access` | 否 | Whether to return only open access publications. |
| `sort` | 否 | Sort order. Values: `relevance` (default, PubMed Best Match), `date` (newest first), `pub_date` (publication date), `author` (author surname), `journal` (journal name), `cited` (by citation count). |
| `source` | 否 | Data sub-database filter. Values: `MED` (PubMed/MEDLINE), `PMC` (PMC full text), `PPR` (preprints bioRxiv/medRxiv), `AGR` (Agricola agriculture), `PAT` (patents), etc. |
| `year_from` | 否 | Publication year/date lower bound. Format `YYYY` or `YYYY/MM/DD`. |
| `year_to` | 否 | Publication year/date upper bound. Format `YYYY` or `YYYY/MM/DD`. |

##### `academic.citation`

引用关系查询

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `id` | 是 | Persistent identifier value extracted from user input. Do NOT include type prefixes like "doi:" or "pmid:". Formats: DOI (e.g. 10.1038/s41586-021-03819-2), PMID (pure digits, e.g. 33817056), ISSN (e.g. 0138-9130), ISBN (e.g. 9781402096327), ORCID (e.g. 0000-0003-0530-4305), OMID (e.g. br/06101801781), OCI (digits-digits, e.g. 06101801781-06180334099, only for op=citation). |
| `doi` | 否 | DOI identifier, e.g. 10.1038/s41586-021-03819-2 |
| `op` | 否 | Operation type. Values: `metadata` (metadata query, default), `citations` (cited-by list), `references` (reference list), `citation-count` (citation count), `reference-count` (reference count), `author` (works by author), `editor` (works by editor), `venue-citation-count` (journal citation count), `citation` (single citation relationship, requires OCI) |
| `id_type` | 否 | Identifier type. Values: `doi`, `pmid`, `issn`, `isbn`, `orcid`, `omid`. When empty, auto-detected from query format (e.g., `10.xxx/yyy` → doi, pure digits → pmid). |
| `filter` | 否 | RAMOSE filter expression. Format: `field:value`, e.g., `creation:2020-*-*` (citations after 2020). |
| `sort` | 否 | RAMOSE sort expression. Format: `field:order`, e.g., `creation:desc` (descending by creation time). |
| `type` | 否 | 1. Document type filter. Values: `journal-article` (journal paper), `book` (book), `proceedings-article` (conference paper), `dataset` (dataset), `book-chapter` (book chapter), `posted-content` (preprint), `report` (report), etc. Maps to Crossref `filter=type:{value}`. 2. Publication type, comma-separated multi-value (no spaces). Valid values (13): `JournalArticle`, `Conference`, `Review`, `CaseReport`, `ClinicalTrial`, `Dataset`, `Editorial`, `LettersAndComments`, `MetaAnalysis`, `News`, `Study`, `Book`, `BookSection`. Maps to `publicationTypes` parameter. |
| `year_from` | 否 | Publication date lower bound. Format `YYYY`, `YYYY-MM`, or `YYYY-MM-DD`. |
| `year_to` | 否 | Publication date upper bound. Format `YYYY`, `YYYY-MM`, or `YYYY-MM-DD`. |
| `min_citations` | 否 | Minimum citation count, non-negative integer string, e.g., `100`. Used for academic quality filtering |
| `open_access` | 否 | Whether open access. Valid values: true, false |
| `venue` | 否 | Journal/conference name, comma-separated multi-value. Must match S2 database exactly. Common values: `NeurIPS`, `ICML`, `ICLR`, `CVPR`, `Nature`, `Science`, `Cell`, `Lancet`. |
| `category` | 否 | Subject category, comma-separated multi-value. Valid values (22): `Computer Science`, `Medicine`, `Biology`, `Chemistry`, `Physics`, `Mathematics`, `Materials Science`, `Engineering`, `Environmental Science`, `Geology`, `Geography`, `Sociology`, `Psychology`, `Economics`, `Business`, `Political Science`, `Linguistics`, `Philosophy`, `History`, `Art`, `Education`, `Law`. |

##### `academic.dataset`

科研数据集

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `client_id` | 否 | Data repository identifier. Examples: `cern.zenodo` (Zenodo), `figshare.ars` (Figshare), `bl.dryad` (Dryad). |
| `resource_type` | 否 | Resource type filter. Values: `Dataset` (datasets), `Software` (software), `Text` (text), `Image` (images), `Audiovisual` (audio/video), `Collection` (collections), `InteractiveResource` (interactive resources), etc. |
| `year_from` | 否 | Publication year lower bound (inclusive), e.g., `2020`. |
| `year_to` | 否 | Publication year upper bound (inclusive), e.g., `2024`. |

##### `academic.preprint`

预印本论文

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `sort` | 否 | Sort field. Values: `relevance` (relevance, default), `date_submitted` (submission date), `date_updated` (update date). |
| `order` | 否 | Sort direction. Values: `asc` (ascending), `desc` (descending, default). Only effective when `sort` is non-empty. |
| `field` | 否 | Query field restriction. Values: `ti` (title), `au` (author), `abs` (abstract), `co` (comments), `jr` (journal reference), `cat`/`category` (category), `all` (all fields, default). |
| `year_from` | 否 | Publication year lower bound (inclusive), e.g., `2020`. |
| `year_to` | 否 | Publication year upper bound (inclusive), e.g., `2024`. |
| `language` | 否 | Document language ISO code, e.g., `en` (English), `zh` (Chinese), `de` (German). |
| `doi` | 否 | DOI direct lookup. Skips keyword search and returns the single publication matching the DOI.<br>Format: standard DOI, e.g., 10.1145/3292500.3330701<br>When doi is provided, query may be empty and other filter parameters are ignored. |
| `open_access` | 否 | Whether to return only open access publications.<br>Valid values: true / false |
| `type` | 否 | 1. Document type filter. Valid values: `article`, `book`, `book-chapter`, `dataset`, `dissertation`, `preprint`, `report`, `review`, `other`. 2. Publication type, comma-separated multi-value (no spaces). Valid values (13): `JournalArticle`, `Conference`, `Review`, `CaseReport`, `ClinicalTrial`, `Dataset`, `Editorial`, `LettersAndComments`, `MetaAnalysis`, `News`, `Study`, `Book`, `BookSection`. |

##### `academic.search`

跨学科论文搜索

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `category` | 否 | Subject category, comma-separated multi-value. Valid values (22): `Computer Science`, `Medicine`, `Biology`, `Chemistry`, `Physics`, `Mathematics`, `Materials Science`, `Engineering`, `Environmental Science`, `Geology`, `Geography`, `Sociology`, `Psychology`, `Economics`, `Business`, `Political Science`, `Linguistics`, `Philosophy`, `History`, `Art`, `Education`, `Law`. |
| `doi` | 否 | DOI direct lookup. Skips keyword search and returns the single publication matching the DOI.<br>Format: standard DOI, e.g., 10.1145/3292500.3330701<br>When doi is provided, query may be empty and other filter parameters are ignored. |
| `min_citations` | 否 | Minimum citation count, non-negative integer string, e.g., `100`. Used for academic quality filtering. Maps to `minCitationCount` parameter. |
| `open_access` | 否 | Whether to return only open access publications.<br>Valid values: true / false |
| `sort` | 否 | Sort field. Valid values: `cited_by_count`, `publication_date`, `publication_year`, `relevance_score`, `display_name`. Append `:asc` or `:desc` to specify direction, e.g., `cited_by_count:desc`. Default: sort by relevance. |
| `type` | 否 | 1. Document type filter. Valid values: `article`, `book`, `book-chapter`, `dataset`, `dissertation`, `preprint`, `report`, `review`, `other`. 2. Publication type, comma-separated multi-value (no spaces). Valid values (13): `JournalArticle`, `Conference`, `Review`, `CaseReport`, `ClinicalTrial`, `Dataset`, `Editorial`, `LettersAndComments`, `MetaAnalysis`, `News`, `Study`, `Book`, `BookSection`. |
| `venue` | 否 | Journal/conference name, comma-separated multi-value. Must match S2 database exactly. Common values: `NeurIPS`, `ICML`, `ICLR`, `CVPR`, `Nature`, `Science`, `Cell`, `Lancet`. Maps to `venue` parameter. |
| `year_from` | 否 | Publication year start (inclusive), four digits.<br>Example: 2020 |
| `year_to` | 否 | Publication year end (inclusive), four digits.<br>Example: 2024<br>For single-year queries, set year_from and year_to to the same value. |

#### agriculture

##### `agriculture.fao`

FAO全球农业统计

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `date_start` | 否 | 2023 (year) |
| `domain` | 否 | production / trade / prices (data domain) |
| `keyword` | 否 | wheat production / rice trade (search keyword) |
| `location` | 否 | World / China (region name) |
| `type` | 否 | GlobalAgriculture (global agriculture data) |

#### business

##### `business.company`

企业工商信息

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `keyword` | 否 | Alibaba / Apple Inc. / AAPL (company name / credit code / LEI code / ticker) |
| `type` | 否 | ChineseEnterprise / GlobalLEI / USFilings (Chinese enterprise registry / global LEI entity / US SEC filings) |

##### `business.jobs`

招聘信息

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `keyword` | 否 | software engineer / python (search keyword) |
| `location` | 否 | San Francisco / London / us (city/region/country) |
| `salary_min` | 否 | 80000 / 120000 (minimum annual salary USD) |
| `type` | 否 | GeneralJobs / RemoteJobs / USFederalJobs (general job listings / remote positions / US federal jobs) |

##### `business.people`

企业联系人

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `keyword` | 否 | software engineer / stripe.com (search keyword / company domain) |
| `location` | 否 | California / London (location filter) |
| `seniority` | 否 | executive / senior / entry (seniority filter) |
| `title` | 否 | CTO / Head of Engineering (title filter) |
| `type` | 否 | PeopleSearch / EmailLookup (contact search / domain email lookup) |

##### `business.trade`

国际贸易数据

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `date_start` | 否 | 2023 (year) |
| `flow` | 否 | export / import / both (trade direction) |
| `hs_code` | 否 | 0902 / 8471 (HS code, must be 2/4/6/10 digits) |
| `location` | 否 | China / United States (partner country name) |
| `type` | 否 | GlobalBilateralTrade / USImportExport (global bilateral trade / US import & export) |

#### code

##### `code.doc`

开发文档查询

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `library` | 是 | Library or framework name to query docs for, e.g. react, express |

##### `code.snippet`

代码片段搜索

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `lang` | 否 | Filter by programming language, e.g. TypeScript, Python |
| `path` | 否 | Filter by file path pattern, e.g. src/components/ |
| `repo` | 否 | Filter by GitHub repository, e.g. facebook/react |

#### energy

##### `energy.electricity`

电力市场数据

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `date_end` | 否 | 2026-05-24 / 2025 (end date) |
| `date_start` | 否 | 2026-05-23 / 2020 (start date) |
| `location` | 否 | France / New South Wales / California / China (region name) |
| `metric` | 否 | price / generation / emissions / demand / capacity (metric) |
| `type` | 否 | EUElectricity / AustralianElectricity / USEnergyData / GlobalElectricity (Europe / Australia / US / global electricity data) |

##### `energy.production`

能源生产消费统计

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `date_start` | 否 | 2023-01 / 2020 (start date) |
| `frequency` | 否 | monthly / annual / quarterly (data frequency) |
| `keyword` | 否 | crude oil production / residential electricity price (search keyword) |
| `location` | 否 | California / Texas / United States (region name) |
| `type` | 否 | USEnergyData (US energy data) |

#### environment

##### `environment.aqi`

空气质量指数

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `type` | 否 | GlobalAirQuality (global air quality) |
| `location` | 否 | 20002 / 38.9,-77.0 / Beijing (zip code / coordinates / city name) |

#### film

##### `film.torrent`

BT种子搜索

- **状态**: 启用
- **参数**: 无额外参数

#### finance

##### `finance.calendar`

财报/经济日历

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `type` | 是 | Calendar type. Values: `earnings` (earnings release schedule), `dividends` (dividend calendar), `ipos` (IPO schedule), `economic` (economic data release calendar) |
| `period` | 否 | Forward-looking time range. Default `7d`. Valid values same as quote |
| `symbol` | 否 | Stock ticker, used only when type=dividends. E.g., `AAPL`. When empty, returns market-wide schedule |

##### `finance.fundamental`

财务报表/估值/评级

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `type` | 是 | Data type. Values: `overview` (summary card: ratings + target price + income statement + key metrics, international markets), `income` (income statement, A-shares), `balance` (balance sheet, A-shares), `cashflow` (cash flow statement, A-shares), `indicator` (financial indicators: ROE/gross margin etc., A-shares), `holder` (top 10 shareholders, A-shares) |
| `symbol` | 是 | International market ticker, used when type=overview. E.g., `AAPL`. When empty, parsed from query |
| `cn_code` | 是 | A-share ticker, **required** when type=income/balance/cashflow/indicator/holder. E.g., `600519.SH` |
| `period` | 否 | Used only when type=holder, controls shareholder data time range. Default `1y` |

##### `finance.macro`

宏观经济指标

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `type` | 是 | Indicator type. Values: `gdp` (China & US GDP), `cpi` (China & US CPI), `fed_funds` (Federal Funds Rate), `treasury` (US Treasury yield curve 1M~30Y), `unemployment` (US unemployment rate), `nonfarm` (US nonfarm payrolls), `shibor` (China interbank rates), `lpr` (China LPR loan rates), `money_supply` (China M0/M1/M2), `social_finance` (China aggregate social financing) |
| `period` | 否 | Data time range. Default varies by type: gdp defaults to `2y`, cpi/lpr/money_supply/social_finance defaults to `1y`, shibor defaults to `30d`, US indicators truncated by maxResults. Valid values same as quote |

##### `finance.news`

财经新闻/公告/研报

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `type` | 是 | News type. Values: `general` (global English financial news), `stock` (international single-stock news), `flash` (Chinese financial headlines), `announcement` (A-share listed company announcements) |
| `cn_code` | 否 | A-share ticker, used only when type=announcement. E.g., `600519.SH`. When empty, returns market-wide announcements |
| `news_src` | 否 | Chinese flash news source, used only when type=flash. Default `sina`. Values: `sina` (Sina Finance), `wallstreetcn` (Wallstreetcn), `10jqka` (Tonghuashun), `eastmoney` (East Money), `cls` (Cailian Press), `yicai` (Yicai), `yuncaijing` (Cloud Finance), `fenghuang` (Phoenix Finance), `jinrongjie` (Financial Street) |
| `period` | 否 | Query time range. type=flash/announcement defaults to `1d` (current day). Valid values same as quote |
| `symbol` | 否 | International market ticker, used only when type=stock. E.g., `AAPL`. When empty, parsed from query |

##### `finance.quote`

实时/历史行情报价

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `type` | 是 | Asset type. Values: `stock` (global stocks + A-shares), `forex` (foreign exchange), `crypto` (cryptocurrency), `commodity` (commodities), `index` (Chinese indices), `etf` (Chinese ETFs) |
| `symbol` | 是 | International market symbol. type=stock: e.g., `AAPL`; type=forex: e.g., `EURUSD` (6-char pair); type=crypto: e.g., `BTCUSD` (required); type=commodity: e.g., `CLUSD` (empty returns market snapshot) |
| `cn_code` | 是 | Chinese market symbol. type=stock: e.g., `000001.SZ`, `600519.SH`; type=index: e.g., `399300.SZ`; type=etf: e.g., `510300.SH`; type=forex: e.g., `USDCNH.FXCM` |
| `period` | 否 | Historical data time range. Values: `7d`/`14d`/`30d`/`90d`/`180d`/`1y`/`5y` or custom `{N}d`. International markets default `7d`, Chinese markets default `30d` |

##### `finance.screen`

股票筛选

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `type` | 是 | Screen type. Values: `stock` (screen stocks by sector/country), `etf` (search ETFs by name, query used as filter) |
| `sector` | 否 | GICS sector, used only when type=stock. Values: `Technology`, `Healthcare`, `Financial Services`, `Consumer Cyclical`, `Consumer Defensive`, `Industrials`, `Energy`, `Basic Materials`, `Communication Services`, `Real Estate`, `Utilities` |
| `country` | 否 | ISO 3166-1 alpha-2 country code, used only when type=stock. E.g., `US`, `JP`, `GB`, `DE`, `CN`, `HK`. Note: filters by company registration country, not exchange country |

#### gaming

##### `gaming.esports`

电竞数据查询

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `type` | 是 | type (required, all requests)<br>The query category. Determines which Riot API chain is invoked and which other params are required.<br>Value	Description<br>player	Match history (last N games) + ranked summary for a player<br>ranked	Ranked stats only â tier, LP, W/L per queue, no match details<br>mastery	Champion mastery list for a player<br>live_game	Whether a player is currently in a game; returns game state if so<br>match_detail	Full participant breakdown for a single match by ID<br>leaderboard	Top-ranked players for a region and queue<br>champion	Champion static data (name, title) â uses query field for fuzzy search<br>item	Item static data (name, cost) â uses query field for fuzzy search<br>champion_rotation	Current free champion rotation for a platform<br>Example: "type": "player" |
| `region` | 否 | region (required for: player, ranked, mastery, live_game, leaderboard â optional for: champion_rotation)<br>The Riot server region. Controls both the platform endpoint (Summoner-V4, League-V4) and the routing region (Match-V5, Account-V1).<br>Valid values:<br>Value(s)	Server<br>kr	Korea<br>na, na1	North America<br>euw, euw1	Europe West<br>eune, eun1	Europe Nordic & East<br>jp, jp1	Japan<br>br, br1	Brazil<br>la1, lan	Latin America North<br>la2, las	Latin America South<br>oc, oc1	Oceania<br>tr, tr1	Turkey<br>ru	Russia<br>sg, sg2, sea	Southeast Asia<br>For champion_rotation, defaults to na1 if omitted.<br>Example: "region": "kr" |
| `game_name` | 否 | game_name (required for: player, ranked, mastery, live_game)<br>The player's Riot ID. Supports two formats:<br>- <br>With tagLine embedded: "Hide on Bush#KR1" â the # splits game name from tag. region is still required for API routing.<br>- <br>Without tagLine: "Hide on Bush" â region is required; the default tagLine for that server is inferred automatically.<br>Examples:<br>"game_name": "Faker#KR1"<br>"game_name": "Tyler1"           (+ "region": "na")<br>"game_name": "Hide on Bush#KR1" (+ "region": "kr") |
| `match_id` | 否 | match_id (required for: match_detail)<br>The fully-qualified Riot match ID. Includes a region prefix that the plugin uses to automatically determine the correct routing region â no separate region param needed.<br>Format: {REGION_PREFIX}_{numeric_id}<br>Examples:<br>"match_id": "KR_7482819248"<br>"match_id": "NA1_4912837465"<br>"match_id": "EUW1_6723541890" |
| `queue` | 否 | queue (optional for: player, ranked, leaderboard)<br>Filters results to a specific ranked queue type.<br>Value	Description<br>RANKED_SOLO_5x5	Solo/Duo ranked queue (default for leaderboard)<br>RANKED_FLEX_SR	Flex 5v5 ranked queue<br>If omitted for player/ranked, returns data across all queues. If omitted for leaderboard, defaults to RANKED_SOLO_5x5.<br>Example: "queue": "RANKED_SOLO_5x5" |
| `champion` | 否 | champion (optional for: mastery)<br>Filters mastery results to champions whose name contains this substring (case-insensitive). If omitted, returns the top count champions across all.<br>Examples:<br>"champion": "Yasuo"    â matches Yasuo, Yone (contains "yas"/"yone" â exact substring match)<br>"champion": "Lee"      â matches Lee Sin<br>"champion": "vi"       â matches Vi, Sivir, Malvivaâ¦ |
| `tier` | 否 | tier (optional for: leaderboard)<br>Filters the leaderboard to a specific rank tier. When provided, division may also be specified. When omitted, the plugin fetches Challenger â Grandmaster â Master automatically.<br>Valid values (case-insensitive):<br>CHALLENGER / GRANDMASTER / MASTER / DIAMOND / EMERALD / PLATINUM / GOLD / SILVER / BRONZE / IRON<br>Note: CHALLENGER, GRANDMASTER, MASTER have no divisions â omit division for these tiers.<br>Example: "tier": "DIAMOND" |
| `division` | 否 | division (optional for: leaderboard, used with tier)<br>The subdivision within a tier. Only meaningful when tier is DIAMOND through IRON.<br>Valid values: I / II / III / IV<br>Defaults to I if tier is set but division is omitted.<br>Example: "division": "II" |

##### `gaming.store`

Steam游戏商店

- **状态**: 启用
- **参数**: 无额外参数

#### general

##### `general.general`

通用搜索

- **状态**: 启用
- **参数**: 无额外参数

#### health

##### `health.drug`

药品信息查询,query根据type去填写

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `type` | 是 | Query type. Values: `name` (drug name search), `ndc` (NDC code lookup), `upc` (UPC barcode lookup) |

##### `health.stats`

公共卫生统计

- **状态**: 启用
- **参数**: 无额外参数

##### `health.trial`

临床试验查询

- **状态**: 启用
- **参数**: 无额外参数

#### ip

##### `ip.global`

全球专利检索

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `type` | 否 | GlobalPatent (global patents) |
| `keyword` | 否 | solar cell / AI (search keyword) |
| `applicant` | 否 | Huawei / Huawei Technologies (applicant/organization name filter) |
| `ipc` | 否 | H01L / G06N (IPC/CPC classification filter) |
| `date_start` | 否 | 2020 / 20200101 (publication/application date start) |

#### legal

##### `legal.case`

法院判决书

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `doc_type` | 否 | Document type to search. Values: `o` (opinions, default), `r` (RECAP archives), `rd` (RECAP documents), `d` (dockets), `p` (people/judges), `oa` (oral arguments). When empty, defaults to opinions. Alternatively, ECHR document type filter. Values: `JUDGMENTS` (judgments), `DECISIONS` (decisions), `COMMUNICATEDCASES` (communicated cases). When empty, searches all three types. |
| `respondent` | 否 | Respondent country code in ISO 3166-1 alpha-3 format. Examples: `TUR` (Turkey), `FRA` (France), `RUS` (Russia), `GBR` (UK), `DEU` (Germany), `ITA` (Italy), `UKR` (Ukraine). When empty, no country filter. |
| `language` | 否 | API output language. Values: `en` (English, default), `fr` (French). Affects returned case title and URL language version. |
| `database_id` | 否 | Target court database code. Examples: `csc-scc` (Supreme Court of Canada), `onca` (Ontario Court of Appeal), `bcca` (BC Court of Appeal), `fca` (Federal Court of Appeal), `qcca` (Quebec Court of Appeal). When empty, uses configured default database list. |
| `service` | 否 | Target search service, takes priority over tag-based routing. Values: `case` or `case-search` (semantic case search), `casekw` or `case-keyword` (keyword case search), `law` or `law-search` (statute search). When empty, auto-routed by tags, defaulting to statute search. |
| `case_id` | 否 | CanLII case identifier. Format: 4-digit year + lowercase court code + case number, e.g. `2008scc9` (Dunsmuir v. New Brunswick), `2014onca925`, `1998canlii793`. When provided, the plugin performs an exact case metadata lookup. When empty, falls back to database browsing mode. Do NOT pass natural language queries or keywords — only valid CanLII caseIds. |

##### `legal.legislation`

立法进程追踪

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `congress` | 否 | Specify which US Congress session to query. Integer value, e.g., 118 for the 118th Congress (2023-2024), 119 for the 119th (2025-2026). When empty, auto-calculates current session. Required when querying bills from previous sessions. |

##### `legal.statute`

法律法规条文

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `agency` | 否 | Publishing agency slug identifier. Common values: `environmental-protection-agency` (EPA), `securities-and-exchange-commission` (SEC), `food-and-drug-administration` (FDA), `federal-communications-commission` (FCC), `department-of-energy` (DOE), `department-of-labor` (DOL). When empty, searches all agencies. |
| `collection` | 否 | Document collection code to restrict search. Common values: `FR` (Federal Register), `CFR` (Code of Federal Regulations), `USCODE` (United States Code), `BILLS` (Congressional Bills), `PLAW` (Public and Private Laws), `USCOURTS` (Court Opinions), `CREC` (Congressional Record), `STATUTE` (Statutes at Large). When empty, searches all collections. |
| `date_from` | 否 | 1. Regulation effective date filter, format `YYYY-MM-DD`. Only returns provisions effective on or after this date. Example: `2024-01-01` limits to content effective from 2024 onward. When empty, no date filter. 2. Publication date lower bound, format `YYYY-MM-DD`. Only returns documents published on or after this date. When empty, no lower bound. |
| `date_to` | 否 | Publication date upper bound, format `YYYY-MM-DD`. Only returns documents published on or before this date. Use with `date_from` to define a date range. When empty, no upper bound. |
| `doc_type` | 否 | 1. Document type filter, using EUR-Lex resource-type codes. Values: `REG` (Regulation), `DIR` (Directive), `DEC` (Decision). When empty, searches all types. 2. UK legislation type code, takes priority over type extraction in tags. Values: `ukpga` (UK Public General Acts), `uksi` (UK Statutory Instruments), `asp` (Acts of the Scottish Parliament), `anaw` (Acts of the National Assembly for Wales), `nia` (Northern Ireland Acts), `primary` (all primary legislation), `secondary` (all secondary legislation), `all` (all types). When empty, no type filter. 3. Federal Register document type filter. Values: `RULE` (final rules), `PRORULE` (proposed rules), `NOTICE` (notices), `PRESDOCU` (presidential documents, including executive orders). When empty, searches all types. |
| `historical` | 否 | Whether to include historical version documents. Value: `true` or `false`, default `false`. When `true`, returns historical revision versions of documents. |
| `language` | 否 | Result language, using ISO 639-1 codes. Values: `en` (English, default), `fr` (French), `de` (German), `it` (Italian), `es` (Spanish) and other EU official languages. Affects the title and abstract language of returned documents. |
| `title` | 否 | CFR Title number, to restrict search scope to a specific federal regulation title. Examples: `40` (Environmental Protection), `21` (Food and Drugs), `48` (Federal Acquisition Regulations), `49` (Transportation), `6` (Domestic Security). When empty, searches all Titles. |

#### resource

##### `resource.image`

图片搜索

- **状态**: 启用
- **参数**: 无额外参数

#### security

##### `security.intel`

威胁情报查询

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `ioc` | 是 | Indicator of compromise: domain, IP, URL, or file hash |

##### `security.noise`

背景噪音判断

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `ip` | 是 | Single IPv4 address to check, e.g. 8.8.8.8 |

##### `security.scan`

多引擎恶意扫描

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `ioc` | 是 | Indicator of compromise to scan: domain, IP, URL, or file hash (MD5/SHA1/SHA256) |

##### `security.vuln`

漏洞数据库

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `type` | 是 | Query intent: CVE lookup by ID / commit hash lookup / package vulnerability query， e.g  "cve" / "commit" / "package" |
| `value` | 是 | Value matching the type: CVE ID / 40-char hex / `ecosystem:name@version`. Comma-separated for batch, auto-dedup<br>e.g. <br>{"type": "cve", "value": "CVE-2021-44228"}<br>{"type": "package", "value": "PyPI:jinja2@2.4.1"}<br>{"type": "commit", "value": "6879efc2c1596d11a6a6ad296f80063b558d5e0f"} |

#### social_media

##### `social_media.social_media`

社交媒体信息搜索获取

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `type` | 否 | type：weibo / weibo_hot / zhihu / zhihu_hot / x_top / x_latest / x_media / x_people / x_lists / reddit_post / reddit_community / reddit_comment / reddit_media / reddit_people / linkedin_people / linkedin_jobs / linkedin_company / linkedin_posts / sogou_wechatmp（Target platforms and search patterns） |
| `keyword` | 否 | AI large models / Python developer / Musk (Search keywords take precedence over query fields) |
| `region` | 否 | Beijing / Shanghai / Guangdong (Region filtering only works when type=weibo_hot) |

#### travel

##### `travel.flight`

机票搜索

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `arrival` | 是 | Arrival airport IATA 3-letter code |
| `date` | 是 | 15/06/2026 / 2026-06-15 (departure date) |
| `departure` | 是 | Departure airport IATA 3-letter code (e.g., `PEK`, `LAX`) |
| `adults` | 否 | Number of adults |
| `cabin_class` | 否 | Cabin class. Valid values: Economy, Business, First, PremiumEconomy. Representing: economy, business, first class, premium economy respectively |
| `children` | 否 | Number of children |
| `currency` | 否 | Currency code. Examples: USD, CNY |
| `destination` | 否 | SFO / London (destination IATA code or city name) |
| `infants` | 否 | Number of infants |
| `origin` | 否 | HAN / PEK / Beijing (origin IATA code or city name) |
| `return_date` | 否 | 25/06/2026 (return date, empty = one-way) |
| `type` | 否 | FlightSearch (flight ticket search) |

##### `travel.flight_status`

航班动态查询

- **状态**: 启用

| 参数名 | 必填 | 说明 |
| --- | --- | --- |
| `arrival` | 是 | Arrival airport IATA 3-letter code |
| `date` | 是 | 2026-06-15 (query date) |
| `departure` | 是 | Departure airport IATA 3-letter code (e.g., `PEK`, `LAX`) |
| `adults` | 否 | Number of adults |
| `cabin_class` | 否 | Cabin class. Valid values: Economy, Business, First, PremiumEconomy. Representing: economy, business, first class, premium economy respectively |
| `children` | 否 | Number of children |
| `currency` | 否 | Currency code. Examples: USD, CNY |
| `flight_number` | 否 | DL47 / CA981 (flight number) |
| `infants` | 否 | Number of infants |
| `return_date` | 否 | 25/06/2026 (return date, empty = one-way) |
| `type` | 否 | FlightStatus (flight status query) |

## MCP Server 安装

AnySearch MCP Server 原生支持 Streamable HTTP 传输协议（MCP spec 2025-03-26）。SSE 和 stdio 客户端可通过代理连接。根据您使用的客户端选择对应的安装方式。

### 传输方式

| 传输协议 | 原生支持 | 适用客户端 |
| --- | --- | --- |
| Streamable HTTP | ✅ 是 | OpenCode、Claude Desktop (2025.6+)、Web 客户端 |
| SSE | 需代理 | Cursor、Windsurf |
| stdio | 需代理 | Claude Desktop (旧版)、VS Code Copilot、Cline |

### Streamable HTTP（推荐）

适用于支持 Streamable HTTP 传输协议的客户端，配置最简单。

```json
{
  "mcp": {
    "anysearch": {
      "type": "remote",
      "url": "https://api.anysearch.com/mcp",
      "headers": {
        "Authorization": "Bearer ${ANYSEARCH_API_KEY}"
      }
    }
  }
}
```

```json
{
  "mcpServers": {
    "anysearch": {
      "type": "streamable-http",
      "url": "https://api.anysearch.com/mcp",
      "headers": {
        "Authorization": "Bearer ${ANYSEARCH_API_KEY}"
      }
    }
  }
}
```

> 提示：如果不使用 API Key，可省略 headers 部分。服务器将自动使用匿名访问模式。

### Stdio 代理

适用于仅支持 stdio 传输的客户端。需通过代理工具桥接，推荐使用 mcp-remote。

```json
{
  "mcpServers": {
    "anysearch": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://api.anysearch.com/mcp",
        "--header",
        "Authorization: Bearer ${ANYSEARCH_API_KEY}"
      ]
    }
  }
}
```

```json
{
  "servers": {
    "anysearch": {
      "type": "stdio",
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://api.anysearch.com/mcp",
        "--header",
        "Authorization: Bearer ${ANYSEARCH_API_KEY}"
      ]
    }
  }
}
```

```json
{
  "mcpServers": {
    "anysearch": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://api.anysearch.com/mcp",
        "--header",
        "Authorization: Bearer ${ANYSEARCH_API_KEY}"
      ]
    }
  }
}
```

也可使用 supergateway 作为替代方案：

```json
{
  "mcpServers": {
    "anysearch": {
      "command": "npx",
      "args": [
        "-y",
        "supergateway",
        "--streamableHttp",
        "https://api.anysearch.com/mcp",
        "--oauth2Bearer",
        "${ANYSEARCH_API_KEY}"
      ]
    }
  }
}
```

> 提示：如果不使用 API Key，省略 "--header" 和 "Authorization: Bearer ..." 参数（mcp-remote），或省略 "--oauth2Bearer" 和 Key 参数（supergateway）。

### SSE 代理

适用于仅支持 SSE 传输的客户端（Cursor、Windsurf）。需先启动本地 SSE 代理服务器。

```bash
npx -y supergateway \
  --streamableHttp https://api.anysearch.com/mcp \
  --outputTransport sse \
  --port 8000 \
  --oauth2Bearer <your_api_key>
```

```json
{
  "mcpServers": {
    "anysearch": {
      "type": "sse",
      "url": "http://localhost:8000/sse"
    }
  }
}
```

```json
{
  "mcpServers": {
    "anysearch": {
      "serverUrl": "http://localhost:8000/sse"
    }
  }
}
```

> 注意：SSE 代理需在客户端运行期间保持开启。建议将其作为后台服务运行。不使用 API Key 时可省略 --oauth2Bearer 参数。

### 客户端速查表

| 客户端 | 传输协议 | 配置文件路径 | 需要代理 | 代理工具 |
| --- | --- | --- | --- | --- |
| OpenCode | Streamable HTTP | opencode.json | 否 | — |
| Claude Desktop (2025.6+) | Streamable HTTP | claude_desktop_config.json | 否 | — |
| Claude Desktop (旧版) | stdio | claude_desktop_config.json | 是 | mcp-remote |
| Cursor | SSE | .cursor/mcp.json | 是 | supergateway |
| VS Code Copilot | stdio | .vscode/mcp.json | 是 | mcp-remote |
| Windsurf | SSE | mcp_config.json | 是 | supergateway |
| Cline | stdio | VS Code 设置 | 是 | mcp-remote |

## Skill 安装

AnySearch Skill 是面向 AI Agent 平台的统一搜索技能包。下载后放入您的 Agent 技能目录即可使用。

### 下载安装

从 GitHub 下载 Skill 压缩包，解压后移动到对应平台的技能目录。

| Agent Platform | Skill Directory |
| --- | --- |
| Claude Code | ~/.claude/skills/anysearch |
| OpenCode | ~/.opencode/skills/anysearch |
| Cursor / Windsurf | <project>/.skills/anysearch |
| OpenClaw | ~/.openclaw/skills/anysearch |
| Other platforms | <agent_skill_dir>/anysearch |

> 提示：OpenClaw 用户可直接通过命令安装：openclaw skills install anysearch，无需手动下载。

```bash
# 下载
curl -L -o anysearch-skill.zip https://github.com/anysearch-ai/anysearch-skill/archive/refs/heads/main.zip

# 解压
unzip anysearch-skill.zip

# 移动到技能目录（以 OpenCode 为例，请根据实际平台调整路径）
mv anysearch-skill ~/.opencode/skills/anysearch
```

### API Key 配置

API Key 为可选项，但强烈建议配置。未配置时仍可通过匿名模式使用所有搜索功能，但速率限制和配额较低。

```bash
cp .env.example .env
# 编辑 .env，设置：ANYSEARCH_API_KEY=your_api_key_here
```

```bash
# Linux / macOS
export ANYSEARCH_API_KEY=your_api_key_here

# Windows CMD
set ANYSEARCH_API_KEY=your_api_key_here

# Windows PowerShell
$env:ANYSEARCH_API_KEY="your_api_key_here"
```

> 提示：API Key 可在 anysearch.com/console/api-keys 免费创建。优先级：CLI 参数 > .env 文件 > 环境变量 > 匿名访问。

### 验证安装

安装完成后，检测可用运行时并运行入口测试确认一切正常。

```bash
# 按优先级依次检查（Python > Node.js > Shell）
python --version   # 需要 >= 3.6，依赖 requests 库
node --version     # 需要 >= 12，无外部依赖
```

```bash
# Python
python <skill_dir>/scripts/anysearch_cli.py doc

# Node.js
node <skill_dir>/scripts/anysearch_cli.js doc

# PowerShell (Windows)
powershell -ExecutionPolicy Bypass -File <skill_dir>/scripts/anysearch_cli.ps1 doc

# Bash (Linux/macOS)
bash <skill_dir>/scripts/anysearch_cli.sh doc
```

```bash
python <skill_dir>/scripts/anysearch_cli.py search "hello world" --max_results 1
```

> 提示：入口测试返回正常 JSON 输出即表示安装成功。<skill_dir> 请替换为实际的 Skill 安装路径。
