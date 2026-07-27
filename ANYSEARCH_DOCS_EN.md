# AnySearch Documentation

> An offline Markdown snapshot of the official AnySearch documentation. All collapsed Tags/Params entries are expanded.

- **Source**: https://www.anysearch.com/docs
- **Fetched at**: 2026-07-26T13:33:32.198Z
- **Latest content update**: 2026-07-22T10:04:22Z
- **Coverage**: 16 sections, 62 content blocks, 40 search tags

## Quick Start

Two steps to plug AI-grade search into your app: grab an API key from the dashboard (or skip it and try the free anonymous tier), then fire your first search request.

API Base URL: https://api.anysearch.com

```bash
# Note: AI agents handle tag and params routing automatically via MCP or Skill. For direct API usage, select appropriate tag and params for your use case to achieve optimal results.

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
# Note: AI agents handle tag and params routing automatically via MCP or Skill. For direct API usage, select appropriate tag and params for your use case to achieve optimal results.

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

> Replace YOUR_ANYSEARCH_API_KEY with your actual API key. You can create one for free at the console.

## Authentication

The AnySearch search API (/v1/*) supports flexible authentication. You can decide whether to send an API key based on where you are in your product lifecycle:

| Mode | Header format | Quota & rate limit policy |
| --- | --- | --- |
| Anonymous | No Authorization header | Rate-limited per client IP and metered against the daily free quota |
| Authenticated | Authorization: Bearer YOUR_ANYSEARCH_API_KEY | Billed against the paid quota attached to the key, with higher concurrency limits |

> Heads up: If you send an Authorization header but the key is invalid, disabled, or expired, the gateway returns 401 Unauthorized or 403 Forbidden — it will not silently fall back to anonymous mode.

## API Endpoints

POST /v1/search

The unified search endpoint. The gateway routes the query to the best data sources based on intent, then fuses and re-ranks the results.

API key optional (anonymous traffic is rate-limited per IP and consumes the daily free quota)

### Request parameters

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| query | string | Yes | Search query |
| max_results | int | No | Number of results to return, e.g. 10. Defaults to 10. Range: 1–20 |
| tag | string | No | Sub-domain capability tag, a single value in the form {domain}.{sub_domain}, e.g. "code.doc" |
| zone | string | No | Region, one of cn or intl |
| language | string | No | Preferred language, e.g. zh-CN or en |
| params | object | No | Extended parameters passed through to AnyMix, e.g. {"ticker": "AAPL"} |
| format | string | No | Output format, one of json or markdown |

### Request example

```bash
curl -X POST https://api.anysearch.com/v1/search \
  -H "Authorization: Bearer YOUR_ANYSEARCH_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Go 1.26 release notes",
    "max_results": 10
  }'
```

### Request example（parameter）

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

### Response Format

A successful 200 response returns a JSON body with a results array and a metadata object.

#### Result fields

| Field | Description |
| --- | --- |
| title (string) | Result title |
| url (string) | Original source URL |
| snippet (string) | Short summary |
| content (string) | Cleaned-up body content |

#### Metadata fields

| Field | Description |
| --- | --- |
| total_results (int) | Total number of results returned |
| search_time_ms (int) | End-to-end search latency in milliseconds |

#### Full response example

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

#### Error response example

```json
{
    "code": -1,
    "message": "Missing required params for tag 'code.doc': library.",
    "request_id": "a035db5c-2380-4c1d-900d-15c3d1f41a5a",
}
```

### Error Codes

Every error response includes a request_id field. 429 responses also carry Retry-After and X-RateLimit-* headers.

| Status | symbol | Description |
| --- | --- | --- |
| 400 | invalid_request | Invalid request body, empty query, or illegal values for tag / zone / format |
| 400 | invalid_extract_url | extract tool: url is missing, scheme is not http/https, URL parsing failed, or host is missing |
| 401 | invalid_api_key | API key does not exist, is disabled, or is not bound to an account |
| 401 | invalid_auth_header | Authorization header format is invalid (not Bearer xxx) |
| 402 | daily_free_quota_exhausted | Anonymous IP daily free quota exhausted; the response includes auto-registered account credentials (username / password / api_key) that can be used immediately |
| 402 | quota_exhausted | Paid quota for the API key or account exhausted for the current billing period; data contains quota_limit / quota_used / quota_remaining |
| 402 | user_daily_quota_exhausted | Registered user's daily free quota exhausted and no paid plan purchased; resets next day or purchase a plan |
| 403 | expired_api_key | API key has expired |
| 403 | private_capability_not_enabled | The requested private capability is not enabled for this API key; contact support to activate |
| 403 | account_disabled | Account associated with the API key is disabled |
| 415 | extract_unsupported_content | extract target response Content-Type is not text/html |
| 429 | rate_limit_exceeded_user | Account-level aggregate rate limit hit (all keys under the same account are counted together) |
| 429 | rate_limit_exceeded | Per-key or per-IP rate limit hit; data contains retry_after / limit / remaining / reset_at |
| 500 | internal_error | Internal server error, safe to retry |
| 502 | extract_fetch_failed | extract fetch failed: DNS / TCP / TLS / body read / HTML parsing error (non-timeout) |
| 502 | extract_upstream_error | extract target returned a non-2xx HTTP response |
| 503 | quota_check_failed | Quota check dependency unavailable, retry after a brief back-off |
| 503 | guard_evaluate_failed | Guard evaluation dependency (KeyStore / rate limiter, etc.) returned an error, retry after a brief back-off |
| 503 | capability_temporarily_unavailable | The requested capability (including underlying plugin backends) is temporarily unavailable, retry with back-off |
| 503 | service_unavailable | Service temporarily unavailable, retry with back-off |
| 504 | extract_timeout | extract fetch timed out (default 30s limit) |

### Tags & Params

#### academic

##### `academic.biomedical`

Biomedical and clinical literature search covering MEDLINE journals with MeSH terms and PMC full-text links

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `date_type` | No | Date filter dimension. Values: `pdat` (publication date, default), `edat` (entry date), `mdat` (modification date) |
| `field` | No | Query field restriction. Values: `tiab` (title+abstract, default), `title` (title only), `author` (author), `journal` (journal), `mesh` (MeSH terms), `all` (all fields). Used to control PubMed field tags during query rewriting, avoiding ambiguity from automatic MeSH expansion. |
| `has_pdf` | No | Whether to return only publications with PDF full text. |
| `open_access` | No | Whether to return only open access publications. |
| `sort` | No | Sort order. Values: `relevance` (default, PubMed Best Match), `date` (newest first), `pub_date` (publication date), `author` (author surname), `journal` (journal name), `cited` (by citation count). |
| `source` | No | Data sub-database filter. Values: `MED` (PubMed/MEDLINE), `PMC` (PMC full text), `PPR` (preprints bioRxiv/medRxiv), `AGR` (Agricola agriculture), `PAT` (patents), etc. |
| `year_from` | No | Publication year/date lower bound. Format `YYYY` or `YYYY/MM/DD`. |
| `year_to` | No | Publication year/date upper bound. Format `YYYY` or `YYYY/MM/DD`. |

##### `academic.citation`

Citation relationships, citation counts, reference lists by DOI or title

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `id` | Yes | Persistent identifier value extracted from user input. Do NOT include type prefixes like "doi:" or "pmid:". Formats: DOI (e.g. 10.1038/s41586-021-03819-2), PMID (pure digits, e.g. 33817056), ISSN (e.g. 0138-9130), ISBN (e.g. 9781402096327), ORCID (e.g. 0000-0003-0530-4305), OMID (e.g. br/06101801781), OCI (digits-digits, e.g. 06101801781-06180334099, only for op=citation). |
| `doi` | No | DOI identifier, e.g. 10.1038/s41586-021-03819-2 |
| `op` | No | Operation type. Values: `metadata` (metadata query, default), `citations` (cited-by list), `references` (reference list), `citation-count` (citation count), `reference-count` (reference count), `author` (works by author), `editor` (works by editor), `venue-citation-count` (journal citation count), `citation` (single citation relationship, requires OCI) |
| `id_type` | No | Identifier type. Values: `doi`, `pmid`, `issn`, `isbn`, `orcid`, `omid`. When empty, auto-detected from query format (e.g., `10.xxx/yyy` → doi, pure digits → pmid). |
| `filter` | No | RAMOSE filter expression. Format: `field:value`, e.g., `creation:2020-*-*` (citations after 2020). |
| `sort` | No | RAMOSE sort expression. Format: `field:order`, e.g., `creation:desc` (descending by creation time). |
| `type` | No | 1. Document type filter. Values: `journal-article` (journal paper), `book` (book), `proceedings-article` (conference paper), `dataset` (dataset), `book-chapter` (book chapter), `posted-content` (preprint), `report` (report), etc. Maps to Crossref `filter=type:{value}`. 2. Publication type, comma-separated multi-value (no spaces). Valid values (13): `JournalArticle`, `Conference`, `Review`, `CaseReport`, `ClinicalTrial`, `Dataset`, `Editorial`, `LettersAndComments`, `MetaAnalysis`, `News`, `Study`, `Book`, `BookSection`. Maps to `publicationTypes` parameter. |
| `year_from` | No | Publication date lower bound. Format `YYYY`, `YYYY-MM`, or `YYYY-MM-DD`. |
| `year_to` | No | Publication date upper bound. Format `YYYY`, `YYYY-MM`, or `YYYY-MM-DD`. |
| `min_citations` | No | Minimum citation count, non-negative integer string, e.g., `100`. Used for academic quality filtering |
| `open_access` | No | Whether open access. Valid values: true, false |
| `venue` | No | Journal/conference name, comma-separated multi-value. Must match S2 database exactly. Common values: `NeurIPS`, `ICML`, `ICLR`, `CVPR`, `Nature`, `Science`, `Cell`, `Lancet`. |
| `category` | No | Subject category, comma-separated multi-value. Valid values (22): `Computer Science`, `Medicine`, `Biology`, `Chemistry`, `Physics`, `Mathematics`, `Materials Science`, `Engineering`, `Environmental Science`, `Geology`, `Geography`, `Sociology`, `Psychology`, `Economics`, `Business`, `Political Science`, `Linguistics`, `Philosophy`, `History`, `Art`, `Education`, `Law`. |

##### `academic.dataset`

Research datasets, open-source code and scientific software across Zenodo, Dryad, Figshare

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `client_id` | No | Data repository identifier. Examples: `cern.zenodo` (Zenodo), `figshare.ars` (Figshare), `bl.dryad` (Dryad). |
| `resource_type` | No | Resource type filter. Values: `Dataset` (datasets), `Software` (software), `Text` (text), `Image` (images), `Audiovisual` (audio/video), `Collection` (collections), `InteractiveResource` (interactive resources), etc. |
| `year_from` | No | Publication year lower bound (inclusive), e.g., `2020`. |
| `year_to` | No | Publication year upper bound (inclusive), e.g., `2024`. |

##### `academic.preprint`

Preprint paper search across CS, physics, math, biology, economics for cutting-edge research

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `sort` | No | Sort field. Values: `relevance` (relevance, default), `date_submitted` (submission date), `date_updated` (update date). |
| `order` | No | Sort direction. Values: `asc` (ascending), `desc` (descending, default). Only effective when `sort` is non-empty. |
| `field` | No | Query field restriction. Values: `ti` (title), `au` (author), `abs` (abstract), `co` (comments), `jr` (journal reference), `cat`/`category` (category), `all` (all fields, default). |
| `year_from` | No | Publication year lower bound (inclusive), e.g., `2020`. |
| `year_to` | No | Publication year upper bound (inclusive), e.g., `2024`. |
| `language` | No | Document language ISO code, e.g., `en` (English), `zh` (Chinese), `de` (German). |
| `doi` | No | DOI direct lookup. Skips keyword search and returns the single publication matching the DOI.<br>Format: standard DOI, e.g., 10.1145/3292500.3330701<br>When doi is provided, query may be empty and other filter parameters are ignored. |
| `open_access` | No | Whether to return only open access publications.<br>Valid values: true / false |
| `type` | No | 1. Document type filter. Valid values: `article`, `book`, `book-chapter`, `dataset`, `dissertation`, `preprint`, `report`, `review`, `other`. 2. Publication type, comma-separated multi-value (no spaces). Valid values (13): `JournalArticle`, `Conference`, `Review`, `CaseReport`, `ClinicalTrial`, `Dataset`, `Editorial`, `LettersAndComments`, `MetaAnalysis`, `News`, `Study`, `Book`, `BookSection`. |

##### `academic.search`

Cross-discipline paper search by keyword, title, author, institution with metadata and open access links

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `category` | No | Subject category, comma-separated multi-value. Valid values (22): `Computer Science`, `Medicine`, `Biology`, `Chemistry`, `Physics`, `Mathematics`, `Materials Science`, `Engineering`, `Environmental Science`, `Geology`, `Geography`, `Sociology`, `Psychology`, `Economics`, `Business`, `Political Science`, `Linguistics`, `Philosophy`, `History`, `Art`, `Education`, `Law`. |
| `doi` | No | DOI direct lookup. Skips keyword search and returns the single publication matching the DOI.<br>Format: standard DOI, e.g., 10.1145/3292500.3330701<br>When doi is provided, query may be empty and other filter parameters are ignored. |
| `min_citations` | No | Minimum citation count, non-negative integer string, e.g., `100`. Used for academic quality filtering. Maps to `minCitationCount` parameter. |
| `open_access` | No | Whether to return only open access publications.<br>Valid values: true / false |
| `sort` | No | Sort field. Valid values: `cited_by_count`, `publication_date`, `publication_year`, `relevance_score`, `display_name`. Append `:asc` or `:desc` to specify direction, e.g., `cited_by_count:desc`. Default: sort by relevance. |
| `type` | No | 1. Document type filter. Valid values: `article`, `book`, `book-chapter`, `dataset`, `dissertation`, `preprint`, `report`, `review`, `other`. 2. Publication type, comma-separated multi-value (no spaces). Valid values (13): `JournalArticle`, `Conference`, `Review`, `CaseReport`, `ClinicalTrial`, `Dataset`, `Editorial`, `LettersAndComments`, `MetaAnalysis`, `News`, `Study`, `Book`, `BookSection`. |
| `venue` | No | Journal/conference name, comma-separated multi-value. Must match S2 database exactly. Common values: `NeurIPS`, `ICML`, `ICLR`, `CVPR`, `Nature`, `Science`, `Cell`, `Lancet`. Maps to `venue` parameter. |
| `year_from` | No | Publication year start (inclusive), four digits.<br>Example: 2020 |
| `year_to` | No | Publication year end (inclusive), four digits.<br>Example: 2024<br>For single-year queries, set year_from and year_to to the same value. |

#### agriculture

##### `agriculture.fao`

FAO global agriculture statistics covering production, trade, and food prices

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `date_start` | No | 2023 (year) |
| `domain` | No | production / trade / prices (data domain) |
| `keyword` | No | wheat production / rice trade (search keyword) |
| `location` | No | World / China (region name) |
| `type` | No | GlobalAgriculture (global agriculture data) |

#### business

##### `business.company`

Company registration, shareholder structure, executives, and business status across global financial entities

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `keyword` | No | Alibaba / Apple Inc. / AAPL (company name / credit code / LEI code / ticker) |
| `type` | No | ChineseEnterprise / GlobalLEI / USFilings (Chinese enterprise registry / global LEI entity / US SEC filings) |

##### `business.jobs`

Global job listings by position, skills, location, salary across 16+ countries

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `keyword` | No | software engineer / python (search keyword) |
| `location` | No | San Francisco / London / us (city/region/country) |
| `salary_min` | No | 80000 / 120000 (minimum annual salary USD) |
| `type` | No | GeneralJobs / RemoteJobs / USFederalJobs (general job listings / remote positions / US federal jobs) |

##### `business.people`

Business contacts search by title, company, location with business email and professional background

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `keyword` | No | software engineer / stripe.com (search keyword / company domain) |
| `location` | No | California / London (location filter) |
| `seniority` | No | executive / senior / entry (seniority filter) |
| `title` | No | CTO / Head of Engineering (title filter) |
| `type` | No | PeopleSearch / EmailLookup (contact search / domain email lookup) |

##### `business.trade`

International trade statistics by commodity code, country, and time period for imports and exports

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `date_start` | No | 2023 (year) |
| `flow` | No | export / import / both (trade direction) |
| `hs_code` | No | 0902 / 8471 (HS code, must be 2/4/6/10 digits) |
| `location` | No | China / United States (partner country name) |
| `type` | No | GlobalBilateralTrade / USImportExport (global bilateral trade / US import & export) |

#### code

##### `code.doc`

Query developer documentation and code examples by library name and topic across npm, PyPI, Cargo ecosystems

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `library` | Yes | Library or framework name to query docs for, e.g. react, express |

##### `code.snippet`

Search real code implementations across 1M+ public GitHub repositories with regex and language filtering

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `lang` | No | Filter by programming language, e.g. TypeScript, Python |
| `path` | No | Filter by file path pattern, e.g. src/components/ |
| `repo` | No | Filter by GitHub repository, e.g. facebook/react |

#### energy

##### `energy.electricity`

Electricity market data: prices, generation mix, demand, carbon intensity across 200+ countries

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `date_end` | No | 2026-05-24 / 2025 (end date) |
| `date_start` | No | 2026-05-23 / 2020 (start date) |
| `location` | No | France / New South Wales / California / China (region name) |
| `metric` | No | price / generation / emissions / demand / capacity (metric) |
| `type` | No | EUElectricity / AustralianElectricity / USEnergyData / GlobalElectricity (Europe / Australia / US / global electricity data) |

##### `energy.production`

Energy production and consumption stats for oil, gas, coal, nuclear, renewables including output and inventory

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `date_start` | No | 2023-01 / 2020 (start date) |
| `frequency` | No | monthly / annual / quarterly (data frequency) |
| `keyword` | No | crude oil production / residential electricity price (search keyword) |
| `location` | No | California / Texas / United States (region name) |
| `type` | No | USEnergyData (US energy data) |

#### environment

##### `environment.aqi`

Real-time global air quality index (AQI) and PM2.5/PM10 data by city name

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `type` | No | GlobalAirQuality (global air quality) |
| `location` | No | 20002 / 38.9,-77.0 / Beijing (zip code / coordinates / city name) |

#### film

##### `film.torrent`

Search film and music BT torrent resources with magnet links, file size, and seeder count

- **Status**: Active
- **Parameters**: No additional parameters

#### finance

##### `finance.calendar`

Earnings dates, guidance, economic data releases, IPO schedules

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `type` | Yes | Calendar type. Values: `earnings` (earnings release schedule), `dividends` (dividend calendar), `ipos` (IPO schedule), `economic` (economic data release calendar) |
| `period` | No | Forward-looking time range. Default `7d`. Valid values same as quote |
| `symbol` | No | Stock ticker, used only when type=dividends. E.g., `AAPL`. When empty, returns market-wide schedule |

##### `finance.fundamental`

Financial statements, valuation metrics, analyst ratings, shareholder structure, SEC filings

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `type` | Yes | Data type. Values: `overview` (summary card: ratings + target price + income statement + key metrics, international markets), `income` (income statement, A-shares), `balance` (balance sheet, A-shares), `cashflow` (cash flow statement, A-shares), `indicator` (financial indicators: ROE/gross margin etc., A-shares), `holder` (top 10 shareholders, A-shares) |
| `symbol` | Yes | International market ticker, used when type=overview. E.g., `AAPL`. When empty, parsed from query |
| `cn_code` | Yes | A-share ticker, **required** when type=income/balance/cashflow/indicator/holder. E.g., `600519.SH` |
| `period` | No | Used only when type=holder, controls shareholder data time range. Default `1y` |

##### `finance.macro`

Macroeconomic indicators: GDP, CPI, PMI, interest rates (Shibor/LPR/Fed Funds), money supply, social financing

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `type` | Yes | Indicator type. Values: `gdp` (China & US GDP), `cpi` (China & US CPI), `fed_funds` (Federal Funds Rate), `treasury` (US Treasury yield curve 1M~30Y), `unemployment` (US unemployment rate), `nonfarm` (US nonfarm payrolls), `shibor` (China interbank rates), `lpr` (China LPR loan rates), `money_supply` (China M0/M1/M2), `social_finance` (China aggregate social financing) |
| `period` | No | Data time range. Default varies by type: gdp defaults to `2y`, cpi/lpr/money_supply/social_finance defaults to `1y`, shibor defaults to `30d`, US indicators truncated by maxResults. Valid values same as quote |

##### `finance.news`

Global financial news, company announcements, broker research summaries

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `type` | Yes | News type. Values: `general` (global English financial news), `stock` (international single-stock news), `flash` (Chinese financial headlines), `announcement` (A-share listed company announcements) |
| `cn_code` | No | A-share ticker, used only when type=announcement. E.g., `600519.SH`. When empty, returns market-wide announcements |
| `news_src` | No | Chinese flash news source, used only when type=flash. Default `sina`. Values: `sina` (Sina Finance), `wallstreetcn` (Wallstreetcn), `10jqka` (Tonghuashun), `eastmoney` (East Money), `cls` (Cailian Press), `yicai` (Yicai), `yuncaijing` (Cloud Finance), `fenghuang` (Phoenix Finance), `jinrongjie` (Financial Street) |
| `period` | No | Query time range. type=flash/announcement defaults to `1d` (current day). Valid values same as quote |
| `symbol` | No | International market ticker, used only when type=stock. E.g., `AAPL`. When empty, parsed from query |

##### `finance.quote`

Real-time and historical quotes for stocks, forex, crypto, commodities, indices, ETFs, futures

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `type` | Yes | Asset type. Values: `stock` (global stocks + A-shares), `forex` (foreign exchange), `crypto` (cryptocurrency), `commodity` (commodities), `index` (Chinese indices), `etf` (Chinese ETFs) |
| `symbol` | Yes | International market symbol. type=stock: e.g., `AAPL`; type=forex: e.g., `EURUSD` (6-char pair); type=crypto: e.g., `BTCUSD` (required); type=commodity: e.g., `CLUSD` (empty returns market snapshot) |
| `cn_code` | Yes | Chinese market symbol. type=stock: e.g., `000001.SZ`, `600519.SH`; type=index: e.g., `399300.SZ`; type=etf: e.g., `510300.SH`; type=forex: e.g., `USDCNH.FXCM` |
| `period` | No | Historical data time range. Values: `7d`/`14d`/`30d`/`90d`/`180d`/`1y`/`5y` or custom `{N}d`. International markets default `7d`, Chinese markets default `30d` |

##### `finance.screen`

Screen stocks by market cap, PE, dividend yield, sector, country (international markets only)

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `type` | Yes | Screen type. Values: `stock` (screen stocks by sector/country), `etf` (search ETFs by name, query used as filter) |
| `sector` | No | GICS sector, used only when type=stock. Values: `Technology`, `Healthcare`, `Financial Services`, `Consumer Cyclical`, `Consumer Defensive`, `Industrials`, `Energy`, `Basic Materials`, `Communication Services`, `Real Estate`, `Utilities` |
| `country` | No | ISO 3166-1 alpha-2 country code, used only when type=stock. E.g., `US`, `JP`, `GB`, `DE`, `CN`, `HK`. Note: filters by company registration country, not exchange country |

#### gaming

##### `gaming.esports`

Esports player stats, rankings, champion attributes and item data for League of Legends and other titles

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `type` | Yes | Query category. Determines which API chain is invoked and which other params are required. Values: `player` (match history of last N games + ranked summary), `ranked` (ranked stats only: tier, LP, W/L per queue, no match details), `mastery` (champion mastery list), `live_game` (whether a player is currently in a game; returns game state if so), `match_detail` (full participant breakdown for a single match by ID), `leaderboard` (top-ranked players for a region and queue), `champion` (champion static data: name, title — uses query field for fuzzy search), `item` (item static data: name, cost — uses query field for fuzzy search), `champion_rotation` (current free champion rotation for a platform). E.g., "player" |
| `region` | No | Server region for API routing. Values: `kr` (Korea), `na` (North America), `euw` (Europe West), `eune` (Europe Nordic & East), `jp` (Japan), `br` (Brazil), `la1` (Latin America North), `la2` (Latin America South), `oc` (Oceania), `tr` (Turkey), `ru` (Russia), `sg`/`sea` (Southeast Asia). Required for: player, ranked, mastery, live_game, leaderboard. Optional for champion_rotation (defaults to na if omitted). E.g., "kr" |
| `game_name` | No | Player's Game ID. Supports two formats: with tagLine embedded via "#" separator (e.g., "Hide on Bush#KR1", region is still required for API routing) or without tagLine (e.g., "Tyler1", default tagLine for that server is inferred automatically from region). Required for: player, ranked, mastery, live_game. E.g., "Faker#KR1" |
| `match_id` | No | Fully-qualified match ID. Format: {REGION_PREFIX}_{numeric_id}. The region prefix determines the routing region automatically — no separate region param needed. Required for: match_detail. E.g., "KR_7482819248", "NA1_4912837465", "EUW1_6723541890" |
| `queue` | No | Ranked queue type filter. Values: `RANKED_SOLO_5x5` (solo/duo ranked), `RANKED_FLEX_SR` (flex 5v5 ranked). If omitted for player/ranked, returns data across all queues. If omitted for leaderboard, defaults to RANKED_SOLO_5x5. Used with: player, ranked, leaderboard. E.g., "RANKED_SOLO_5x5" |
| `champion` | No | Champion name substring filter. Matches any champion whose name contains the value, e.g., "Lee" matches Lee Sin, "vi" matches Vi and Sivir. If omitted, returns top count champions across all. Used with: mastery. E.g., "Yasuo" |
| `tier` | No | Ranked tier filter. When omitted, auto-fetches Challenger, Grandmaster, Master by LP. When provided, division may also be specified. Values: `CHALLENGER`, `GRANDMASTER`, `MASTER`, `DIAMOND`, `EMERALD`, `PLATINUM`, `GOLD`, `SILVER`, `BRONZE`, `IRON`. Note: CHALLENGER/GRANDMASTER/MASTER have no divisions — omit division for these tiers. Used with: leaderboard. E.g., "DIAMOND" |
| `division` | No | Subdivision within a tier. Only meaningful when tier is DIAMOND through IRON. Defaults to I if tier is set but division is omitted. Values: `I`, `II`, `III`, `IV`. Used with: leaderboard (requires tier). E.g., "II" |

##### `gaming.store`

Steam game real-time prices, discounts, user ratings, online player count, achievements with China region pricing

- **Status**: Active
- **Parameters**: No additional parameters

#### general

##### `general.general`

General search

- **Status**: Active
- **Parameters**: No additional parameters

#### health

##### `health.drug`

Drug labels, adverse reactions, interactions, recalls by drug name, NDC code, or barcode

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `type` | Yes | Query type. Values: `name` (drug name search), `ndc` (NDC code lookup), `upc` (UPC barcode lookup) |

##### `health.stats`

Global public health statistics across 194 countries: mortality, morbidity, life expectancy, disease burden

- **Status**: Active
- **Parameters**: No additional parameters

##### `health.trial`

Clinical trial registry search by disease, drug, phase, region with enrollment criteria and status

- **Status**: Active
- **Parameters**: No additional parameters

#### ip

##### `ip.global`

Global patent aggregation and family tracing via EPO DOCDB/INPADOC, covering 100+ countries with legal status

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `type` | No | GlobalPatent (global patents) |
| `keyword` | No | solar cell / AI (search keyword) |
| `applicant` | No | Huawei / Huawei Technologies (applicant/organization name filter) |
| `ipc` | No | H01L / G06N (IPC/CPC classification filter) |
| `date_start` | No | 2020 / 20200101 (publication/application date start) |

#### legal

##### `legal.case`

Court decisions and legal opinions, searchable by keyword, case name, court, date across CN, US, CA and ECHR

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `doc_type` | No | Document type to search. Values: `o` (opinions, default), `r` (RECAP archives), `rd` (RECAP documents), `d` (dockets), `p` (people/judges), `oa` (oral arguments). When empty, defaults to opinions. Alternatively, ECHR document type filter. Values: `JUDGMENTS` (judgments), `DECISIONS` (decisions), `COMMUNICATEDCASES` (communicated cases). When empty, searches all three types. |
| `respondent` | No | Respondent country code in ISO 3166-1 alpha-3 format. Examples: `TUR` (Turkey), `FRA` (France), `RUS` (Russia), `GBR` (UK), `DEU` (Germany), `ITA` (Italy), `UKR` (Ukraine). When empty, no country filter. |
| `language` | No | API output language. Values: `en` (English, default), `fr` (French). Affects returned case title and URL language version. |
| `database_id` | No | Target court database code. Examples: `csc-scc` (Supreme Court of Canada), `onca` (Ontario Court of Appeal), `bcca` (BC Court of Appeal), `fca` (Federal Court of Appeal), `qcca` (Quebec Court of Appeal). When empty, uses configured default database list. |
| `service` | No | Target search service, takes priority over tag-based routing. Values: `case` or `case-search` (semantic case search), `casekw` or `case-keyword` (keyword case search), `law` or `law-search` (statute search). When empty, auto-routed by tags, defaulting to statute search. |
| `case_id` | No | CanLII case identifier. Format: 4-digit year + lowercase court code + case number, e.g. `2008scc9` (Dunsmuir v. New Brunswick), `2014onca925`, `1998canlii793`. When provided, the plugin performs an exact case metadata lookup. When empty, falls back to database browsing mode. Do NOT pass natural language queries or keywords — only valid CanLII caseIds. |

##### `legal.legislation`

Legislation tracking: bill status, voting records, committee deliberations for US Congress (international only)

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `congress` | No | Specify which US Congress session to query. Integer value, e.g., 118 for the 118th Congress (2023-2024), 119 for the 119th (2025-2026). When empty, auto-calculates current session. Required when querying bills from previous sessions. |

##### `legal.statute`

Legal text lookup for laws, administrative regulations, regulatory rules with article positioning and version history

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `agency` | No | Publishing agency slug identifier. Common values: `environmental-protection-agency` (EPA), `securities-and-exchange-commission` (SEC), `food-and-drug-administration` (FDA), `federal-communications-commission` (FCC), `department-of-energy` (DOE), `department-of-labor` (DOL). When empty, searches all agencies. |
| `collection` | No | Document collection code to restrict search. Common values: `FR` (Federal Register), `CFR` (Code of Federal Regulations), `USCODE` (United States Code), `BILLS` (Congressional Bills), `PLAW` (Public and Private Laws), `USCOURTS` (Court Opinions), `CREC` (Congressional Record), `STATUTE` (Statutes at Large). When empty, searches all collections. |
| `date_from` | No | 1. Regulation effective date filter, format `YYYY-MM-DD`. Only returns provisions effective on or after this date. Example: `2024-01-01` limits to content effective from 2024 onward. When empty, no date filter. 2. Publication date lower bound, format `YYYY-MM-DD`. Only returns documents published on or after this date. When empty, no lower bound. |
| `date_to` | No | Publication date upper bound, format `YYYY-MM-DD`. Only returns documents published on or before this date. Use with `date_from` to define a date range. When empty, no upper bound. |
| `doc_type` | No | 1. Document type filter, using EUR-Lex resource-type codes. Values: `REG` (Regulation), `DIR` (Directive), `DEC` (Decision). When empty, searches all types. 2. UK legislation type code, takes priority over type extraction in tags. Values: `ukpga` (UK Public General Acts), `uksi` (UK Statutory Instruments), `asp` (Acts of the Scottish Parliament), `anaw` (Acts of the National Assembly for Wales), `nia` (Northern Ireland Acts), `primary` (all primary legislation), `secondary` (all secondary legislation), `all` (all types). When empty, no type filter. 3. Federal Register document type filter. Values: `RULE` (final rules), `PRORULE` (proposed rules), `NOTICE` (notices), `PRESDOCU` (presidential documents, including executive orders). When empty, searches all types. |
| `historical` | No | Whether to include historical version documents. Value: `true` or `false`, default `false`. When `true`, returns historical revision versions of documents. |
| `language` | No | Result language, using ISO 639-1 codes. Values: `en` (English, default), `fr` (French), `de` (German), `it` (Italian), `es` (Spanish) and other EU official languages. Affects the title and abstract language of returned documents. |
| `title` | No | CFR Title number, to restrict search scope to a specific federal regulation title. Examples: `40` (Environmental Protection), `21` (Food and Drugs), `48` (Federal Acquisition Regulations), `49` (Transportation), `6` (Domestic Security). When empty, searches all Titles. |

#### resource

##### `resource.image`

Professional photography, diverse stock photos, SVG, illustrations and vector graphics

- **Status**: Active
- **Parameters**: No additional parameters

#### security

##### `security.intel`

Threat intelligence for IP, domain, URL or file hash with historical malicious records and IOC indicators

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `ioc` | Yes | Indicator of compromise: domain, IP, URL, or file hash |

##### `security.noise`

Check if IPv4 address is internet background scanning noise or known legitimate service

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `ip` | Yes | Single IPv4 address to check, e.g. 8.8.8.8 |

##### `security.scan`

Submit file hash, URL, IP or domain to 70+ security vendor aggregate scan

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `ioc` | Yes | Indicator of compromise to scan: domain, IP, URL, or file hash (MD5/SHA1/SHA256) |

##### `security.vuln`

CVE vulnerability details with CVSS scores, affected versions, patch links, and exploitation status

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `type` | Yes | Query intent: CVE lookup by ID / commit hash lookup / package vulnerability query， e.g  "cve" / "commit" / "package" |
| `value` | Yes | Value matching the type: CVE ID / 40-char hex / `ecosystem:name@version`. Comma-separated for batch, auto-dedup<br>e.g. <br>{"type": "cve", "value": "CVE-2021-44228"}<br>{"type": "package", "value": "PyPI:jinja2@2.4.1"}<br>{"type": "commit", "value": "6879efc2c1596d11a6a6ad296f80063b558d5e0f"} |

#### social_media

##### `social_media.social_media`

Social media information search and retrieval

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `type` | No | type：weibo / weibo_hot / zhihu / zhihu_hot / x_top / x_latest / x_media / x_people / x_lists / reddit_post / reddit_community / reddit_comment / reddit_media / reddit_people / linkedin_people / linkedin_jobs / linkedin_company / linkedin_posts / wechatmp（Target platforms and search patterns） |
| `keyword` | No | AI large models / Python developer / Musk (Search keywords take precedence over query fields) |
| `region` | No | Beijing / Shanghai / Guangdong (Region filtering only works when type=weibo_hot) |

#### travel

##### `travel.flight`

Search global flight tickets by origin, destination, date, cabin class with baggage and price comparison

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `arrival` | Yes | Arrival airport IATA 3-letter code |
| `date` | Yes | 15/06/2026 / 2026-06-15 (departure date) |
| `departure` | Yes | Departure airport IATA 3-letter code (e.g., `PEK`, `LAX`) |
| `adults` | No | Number of adults |
| `cabin_class` | No | Cabin class. Valid values: Economy, Business, First, PremiumEconomy. Representing: economy, business, first class, premium economy respectively |
| `children` | No | Number of children |
| `currency` | No | Currency code. Examples: USD, CNY |
| `destination` | No | SFO / London (destination IATA code or city name) |
| `infants` | No | Number of infants |
| `origin` | No | HAN / PEK / Beijing (origin IATA code or city name) |
| `return_date` | No | 25/06/2026 (return date, empty = one-way) |
| `type` | No | FlightSearch (flight ticket search) |

##### `travel.flight_status`

Real-time flight departure/arrival status, gate info, delay information and airport boards

- **Status**: Active

| Parameter | Required | Description |
| --- | --- | --- |
| `arrival` | Yes | Arrival airport IATA 3-letter code |
| `date` | Yes | 2026-06-15 (query date) |
| `departure` | Yes | Departure airport IATA 3-letter code (e.g., `PEK`, `LAX`) |
| `adults` | No | Number of adults |
| `cabin_class` | No | Cabin class. Valid values: Economy, Business, First, PremiumEconomy. Representing: economy, business, first class, premium economy respectively |
| `children` | No | Number of children |
| `currency` | No | Currency code. Examples: USD, CNY |
| `flight_number` | No | DL47 / CA981 (flight number) |
| `infants` | No | Number of infants |
| `return_date` | No | 25/06/2026 (return date, empty = one-way) |
| `type` | No | FlightStatus (flight status query) |

## MCP Server Installation

The AnySearch MCP Server natively supports Streamable HTTP transport (MCP spec 2025-03-26). SSE and stdio clients can connect via proxy. Choose the installation method that matches your client.

### Transport Options

| Transport | Native Support | Best For |
| --- | --- | --- |
| Streamable HTTP | Yes | OpenCode, Claude Desktop (2025.6+), web-based clients |
| SSE | Via proxy | Cursor, Windsurf |
| stdio | Via proxy | Claude Desktop (legacy), VS Code Copilot, Cline |

### Streamable HTTP (Recommended)

For clients that support Streamable HTTP transport natively. Simplest configuration.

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

> Tip: If you don't have an API key, omit the headers section. The server will automatically use anonymous access.

### Stdio Proxy

For clients that only support stdio transport. Requires a proxy bridge — mcp-remote is recommended.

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

Alternatively, you can use supergateway:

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

> Tip: Without an API key, omit "--header" and "Authorization: Bearer ..." args (mcp-remote), or omit "--oauth2Bearer" and key args (supergateway).

### SSE Proxy

For clients that only support SSE transport (Cursor, Windsurf). You need to start a local SSE proxy server first.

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

> Note: The SSE proxy must remain running while the agent is active. Consider running it as a background service. Omit --oauth2Bearer if you don't have an API key.

### Client Quick Reference

| Client | Transport | Config File | Proxy Required | Proxy Tool |
| --- | --- | --- | --- | --- |
| OpenCode | Streamable HTTP | opencode.json | No | — |
| Claude Desktop (2025.6+) | Streamable HTTP | claude_desktop_config.json | No | — |
| Claude Desktop (legacy) | stdio | claude_desktop_config.json | Yes | mcp-remote |
| Cursor | SSE | .cursor/mcp.json | Yes | supergateway |
| VS Code Copilot | stdio | .vscode/mcp.json | Yes | mcp-remote |
| Windsurf | SSE | mcp_config.json | Yes | supergateway |
| Cline | stdio | VS Code Settings | Yes | mcp-remote |

## Skill Installation

AnySearch Skill is a unified search skill package for AI agent platforms. Download and place it in your agent's skill directory to get started.

### Download & Install

Download the Skill zip from GitHub, extract it, and move it to the appropriate skill directory for your platform.

| Agent Platform | Skill Directory |
| --- | --- |
| Claude Code | ~/.claude/skills/anysearch |
| OpenCode | ~/.opencode/skills/anysearch |
| Cursor / Windsurf | <project>/.skills/anysearch |
| OpenClaw | ~/.openclaw/skills/anysearch |
| Other platforms | <agent_skill_dir>/anysearch |

> Tip: OpenClaw users can install directly via command: openclaw skills install anysearch — no manual download needed.

```bash
# Download
curl -L -o anysearch-skill.zip https://github.com/anysearch-ai/anysearch-skill/archive/refs/heads/main.zip

# Extract
unzip anysearch-skill.zip

# Move to skill directory (OpenCode example — adjust path for your platform)
mv anysearch-skill ~/.opencode/skills/anysearch
```

### API Key Setup

An API key is optional but strongly recommended. Without one, all search features still work via anonymous access, but with lower rate limits and quota.

```bash
cp .env.example .env
# Edit .env and set: ANYSEARCH_API_KEY=your_api_key_here
```

```bash
# Linux / macOS
export ANYSEARCH_API_KEY=your_api_key_here

# Windows CMD
set ANYSEARCH_API_KEY=your_api_key_here

# Windows PowerShell
$env:ANYSEARCH_API_KEY="your_api_key_here"
```

> Tip: Create a free API key at anysearch.com/console/api-keys. Priority order: CLI flag > .env file > environment variable > anonymous access.

### Verify Installation

After installation, detect available runtimes and run the entry test to confirm everything works.

```bash
# Check in priority order (Python > Node.js > Shell)
python --version   # Requires >= 3.6, needs requests library
node --version     # Requires >= 12, no external dependencies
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

> Tip: A successful JSON response from the entry test confirms the installation is working. Replace <skill_dir> with the actual path to your skill directory.
