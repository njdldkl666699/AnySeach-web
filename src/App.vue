<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  ArrowRight,
  BookOpen,
  Braces,
  ChevronDown,
  Clock3,
  Code2,
  Database,
  ExternalLink,
  FlaskConical,
  Globe2,
  History,
  Image,
  KeyRound,
  Menu,
  PanelLeftClose,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
  Zap,
} from '@lucide/vue'
import CapabilityPicker from './components/CapabilityPicker.vue'
import SearchResultCard from './components/SearchResultCard.vue'
import { capabilities, findCapability } from './data/capabilities'
import { AnySearchError, searchAnySearch } from './services/anysearch'
import type { SearchHistoryItem, SearchMetadata, SearchRequest, SearchResult } from './types'

const HISTORY_KEY = 'anysearch-web-history'
const MAX_HISTORY = 12

const query = ref('')
const selectedTag = ref('')
const paramsText = ref('')
const maxResults = ref(10)
const zone = ref<'' | 'cn' | 'intl'>('')
const language = ref('')
const apiKey = ref('')

const results = ref<SearchResult[]>([])
const metadata = ref<SearchMetadata | null>(null)
const requestId = ref('')
const errorMessage = ref('')
const errorStatus = ref<number | null>(null)
const loading = ref(false)
const hasSearched = ref(false)

const pickerOpen = ref(false)
const settingsOpen = ref(false)
const sidebarOpen = ref(false)
const paramsOpen = ref(false)
const searchInput = ref<HTMLInputElement | null>(null)
const history = ref<SearchHistoryItem[]>(loadHistory())
let activeController: AbortController | null = null

const selectedCapability = computed(() => findCapability(selectedTag.value))
const selectedName = computed(() => selectedCapability.value?.name || '智能路由')
const parsedParams = computed(() => {
  if (!paramsText.value.trim()) return { value: undefined, error: '' }
  try {
    const value = JSON.parse(paramsText.value) as unknown
    if (!value || Array.isArray(value) || typeof value !== 'object') {
      return { value: undefined, error: '扩展参数必须是 JSON 对象' }
    }
    return { value: value as Record<string, unknown>, error: '' }
  } catch {
    return { value: undefined, error: 'JSON 格式有误，请检查引号和逗号' }
  }
})
const paramsPlaceholder = computed(() =>
  selectedCapability.value?.paramsExample
    ? JSON.stringify(selectedCapability.value.paramsExample, null, 2)
    : '{\n  "key": "value"\n}',
)
const resultSummary = computed(() => {
  if (!metadata.value) return ''
  return `${metadata.value.total_results} 条结果 · ${(metadata.value.search_time_ms / 1000).toFixed(2)} 秒`
})

const quickScopes = [
  { tag: '', name: '智能路由', icon: Sparkles },
  { tag: 'general.general', name: '通用', icon: Globe2 },
  { tag: 'academic.search', name: '学术', icon: FlaskConical },
  { tag: 'code.doc', name: '开发文档', icon: Code2 },
  { tag: 'finance.news', name: '财经', icon: Zap },
  { tag: 'resource.image', name: '图片', icon: Image },
]

const sampleQueries = [
  { query: 'Vue 3.5 有哪些值得关注的新特性？', tag: 'code.doc', params: '{\n  "library": "vue"\n}' },
  { query: '检索 2024 年以来的多模态模型综述', tag: 'academic.search', params: '{\n  "year_from": "2024",\n  "type": "review"\n}' },
  { query: '本周人工智能行业的重要新闻', tag: 'general.general', params: '' },
]

function loadHistory(): SearchHistoryItem[] {
  try {
    const value = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]') as unknown
    return Array.isArray(value) ? (value as SearchHistoryItem[]).slice(0, MAX_HISTORY) : []
  } catch {
    return []
  }
}

function saveHistory() {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.value))
}

function selectCapability(tag: string) {
  selectedTag.value = tag
  errorMessage.value = ''
}

function applySample(sample: (typeof sampleQueries)[number]) {
  query.value = sample.query
  selectedTag.value = sample.tag
  paramsText.value = sample.params
  paramsOpen.value = Boolean(sample.params)
  nextTick(() => searchInput.value?.focus())
}

function useHistory(item: SearchHistoryItem) {
  query.value = item.query
  selectedTag.value = item.tag
  sidebarOpen.value = false
  void performSearch()
}

function clearHistory() {
  history.value = []
  saveHistory()
}

function addHistory() {
  const newItem: SearchHistoryItem = {
    id: `${Date.now()}-${query.value}`,
    query: query.value.trim(),
    tag: selectedTag.value,
    createdAt: Date.now(),
  }
  history.value = [
    newItem,
    ...history.value.filter((item) => item.query !== newItem.query || item.tag !== newItem.tag),
  ].slice(0, MAX_HISTORY)
  saveHistory()
}

async function performSearch() {
  const cleanQuery = query.value.trim()
  if (!cleanQuery) {
    errorMessage.value = '请输入要搜索的内容。'
    searchInput.value?.focus()
    return
  }
  if (parsedParams.value.error) {
    errorMessage.value = parsedParams.value.error
    paramsOpen.value = true
    return
  }

  activeController?.abort()
  const controller = new AbortController()
  activeController = controller
  loading.value = true
  hasSearched.value = true
  errorMessage.value = ''
  errorStatus.value = null
  results.value = []
  metadata.value = null
  requestId.value = ''

  const payload: SearchRequest = {
    query: cleanQuery,
    max_results: maxResults.value,
    format: 'json',
  }
  if (selectedTag.value) payload.tag = selectedTag.value
  if (zone.value) payload.zone = zone.value
  if (language.value) payload.language = language.value
  if (parsedParams.value.value) payload.params = parsedParams.value.value

  const url = new URL(window.location.href)
  url.searchParams.set('q', cleanQuery)
  selectedTag.value ? url.searchParams.set('tag', selectedTag.value) : url.searchParams.delete('tag')
  window.history.replaceState(null, '', url)
  addHistory()

  try {
    const response = await searchAnySearch(payload, apiKey.value, controller.signal)
    results.value = response.data.results
    metadata.value = response.data.metadata
    requestId.value = response.request_id
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return
    if (error instanceof AnySearchError) {
      errorMessage.value = error.message
      errorStatus.value = error.status
      requestId.value = error.requestId || ''
    } else {
      errorMessage.value = '搜索发生未知错误，请稍后重试。'
    }
  } finally {
    if (activeController === controller) {
      loading.value = false
      activeController = null
    }
  }
}

function cancelSearch() {
  activeController?.abort()
  activeController = null
  loading.value = false
}

function onGlobalKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    pickerOpen.value = false
    settingsOpen.value = false
    sidebarOpen.value = false
  }
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes((event.target as HTMLElement).tagName)) {
    event.preventDefault()
    searchInput.value?.focus()
  }
}

onMounted(() => {
  const url = new URL(window.location.href)
  const initialQuery = url.searchParams.get('q') || ''
  const initialTag = url.searchParams.get('tag') || ''
  query.value = initialQuery
  selectedTag.value = capabilities.some((item) => item.tag === initialTag) ? initialTag : ''
  window.addEventListener('keydown', onGlobalKeydown)
  if (initialQuery) void performSearch()
})

onBeforeUnmount(() => {
  activeController?.abort()
  window.removeEventListener('keydown', onGlobalKeydown)
})
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <div class="brand-wrap">
        <button class="mobile-menu icon-button" type="button" aria-label="打开导航" title="打开导航" @click="sidebarOpen = true">
          <Menu :size="20" />
        </button>
        <a href="/" class="brand" aria-label="AnySearch 搜索首页">
          <span class="brand-mark" aria-hidden="true"><span></span><span></span><span></span></span>
          <span class="brand-name">AnySearch</span>
          <span class="brand-product">Workspace</span>
        </a>
      </div>
      <nav class="top-actions" aria-label="辅助导航">
        <span class="privacy-note"><ShieldCheck :size="15" /> Key 仅保留在当前页面</span>
        <a class="header-link" href="https://www.anysearch.com/docs" target="_blank" rel="noopener noreferrer">
          <BookOpen :size="17" />
          <span>接口文档</span>
        </a>
        <button class="settings-button" type="button" @click="settingsOpen = true">
          <Settings2 :size="17" />
          <span>连接设置</span>
          <span :class="['connection-dot', { authenticated: apiKey }]" aria-hidden="true"></span>
        </button>
      </nav>
    </header>

    <div v-if="sidebarOpen" class="sidebar-backdrop" @click="sidebarOpen = false"></div>
    <div class="workspace">
      <aside :class="['sidebar', { open: sidebarOpen }]">
        <div class="sidebar-mobile-head">
          <span>搜索空间</span>
          <button class="icon-button" type="button" aria-label="关闭导航" title="关闭导航" @click="sidebarOpen = false"><X :size="18" /></button>
        </div>

        <section class="sidebar-section">
          <div class="sidebar-label">搜索空间</div>
          <button
            v-for="scope in quickScopes"
            :key="scope.tag || 'auto'"
            :class="['sidebar-item', { active: selectedTag === scope.tag }]"
            type="button"
            @click="selectCapability(scope.tag); sidebarOpen = false"
          >
            <component :is="scope.icon" :size="17" />
            <span>{{ scope.name }}</span>
            <span v-if="selectedTag === scope.tag" class="active-pip"></span>
          </button>
          <button class="sidebar-item browse" type="button" @click="pickerOpen = true; sidebarOpen = false">
            <Database :size="17" />
            <span>全部 40 个能力</span>
            <ArrowRight :size="15" />
          </button>
        </section>

        <section class="sidebar-section history-section">
          <div class="sidebar-label history-label">
            <span>最近搜索</span>
            <button v-if="history.length" class="bare-icon" type="button" aria-label="清空历史" title="清空历史" @click="clearHistory"><Trash2 :size="14" /></button>
          </div>
          <div v-if="history.length" class="history-list">
            <button v-for="item in history" :key="item.id" class="history-item" type="button" @click="useHistory(item)">
              <Clock3 :size="14" />
              <span>{{ item.query }}</span>
            </button>
          </div>
          <div v-else class="history-empty">
            <History :size="16" />
            <span>暂无记录</span>
          </div>
        </section>

        <div class="sidebar-footer">
          <div><span class="status-dot"></span> API service</div>
          <span>v1</span>
        </div>
      </aside>

      <main class="main-content">
        <section :class="['search-stage', { compact: hasSearched }]" aria-labelledby="main-title">
          <div v-if="!hasSearched" class="stage-heading">
            <p class="eyebrow"><span></span> UNIFIED SEARCH</p>
            <h1 id="main-title">从一个入口，抵达可靠信息</h1>
            <p>网页、论文、代码、金融与 36 个专业数据源</p>
          </div>
          <h1 v-else id="main-title" class="sr-only">AnySearch 搜索结果</h1>

          <form class="search-box" @submit.prevent="performSearch">
            <div class="search-input-row">
              <Search :size="22" class="search-leading" aria-hidden="true" />
              <input
                ref="searchInput"
                v-model="query"
                type="search"
                autocomplete="off"
                aria-label="搜索内容"
                placeholder="搜索网页、论文、代码或专业数据..."
              />
              <button v-if="loading" class="cancel-button" type="button" @click="cancelSearch">停止</button>
              <button v-else class="search-submit" type="submit" aria-label="开始搜索" title="开始搜索">
                <ArrowRight :size="20" />
              </button>
            </div>
            <div class="search-toolbar">
              <button class="scope-button" type="button" @click="pickerOpen = true">
                <Sparkles v-if="!selectedTag" :size="16" />
                <Database v-else :size="16" />
                <span>{{ selectedName }}</span>
                <ChevronDown :size="14" />
              </button>
              <button :class="['tool-button', { active: paramsOpen || paramsText }]" type="button" @click="paramsOpen = !paramsOpen">
                <Braces :size="16" />
                <span>扩展参数</span>
                <span v-if="paramsText" class="param-indicator"></span>
              </button>
              <span class="toolbar-spacer"></span>
              <button class="result-count" type="button" @click="settingsOpen = true">{{ maxResults }} 条</button>
            </div>
            <div v-if="paramsOpen" class="params-panel">
              <div class="params-meta">
                <div>
                  <strong>{{ selectedTag || '自动路由' }}</strong>
                  <span v-if="selectedCapability?.required?.length">必填：{{ selectedCapability.required.join('、') }}</span>
                  <span v-else>可选 JSON 对象</span>
                </div>
                <button v-if="selectedCapability?.paramsExample" type="button" class="fill-example" @click="paramsText = JSON.stringify(selectedCapability.paramsExample, null, 2)">填入示例</button>
              </div>
              <textarea v-model="paramsText" :placeholder="paramsPlaceholder" spellcheck="false" aria-label="扩展参数 JSON"></textarea>
              <p v-if="parsedParams.error" class="field-error">{{ parsedParams.error }}</p>
            </div>
          </form>

          <div v-if="!hasSearched" class="sample-list">
            <span>试试</span>
            <button v-for="sample in sampleQueries" :key="sample.query" type="button" @click="applySample(sample)">
              {{ sample.query }}
              <ArrowRight :size="14" />
            </button>
          </div>
        </section>

        <section v-if="hasSearched" class="results-section" aria-live="polite" :aria-busy="loading ? 'true' : 'false'">
          <header class="results-header">
            <div>
              <p class="eyebrow">SEARCH RESULTS</p>
              <h2>{{ loading ? '正在检索' : errorMessage ? '检索未完成' : `“${query.trim()}”` }}</h2>
            </div>
            <span v-if="resultSummary" class="result-summary">{{ resultSummary }}</span>
          </header>

          <div v-if="loading" class="loading-results">
            <div class="loading-status"><span class="spinner"></span>正在连接 {{ selectedName }}</div>
            <div v-for="item in 3" :key="item" class="result-skeleton">
              <span></span><span></span><span></span>
            </div>
          </div>

          <div v-else-if="errorMessage" class="error-state">
            <div class="error-code">{{ errorStatus || 'NET' }}</div>
            <div>
              <h3>{{ errorMessage }}</h3>
              <p v-if="requestId">请求 ID：{{ requestId }}</p>
              <p v-else-if="errorStatus === 0">当前环境可能未配置 `/api` 同源代理。</p>
            </div>
            <button type="button" @click="performSearch">重新搜索</button>
          </div>

          <div v-else-if="results.length" class="result-list">
            <SearchResultCard v-for="(result, index) in results" :key="`${result.url}-${index}`" :result="result" :index="index" />
          </div>

          <div v-else class="empty-results">
            <Search :size="24" />
            <h3>没有找到匹配结果</h3>
            <p>调整查询词或切换搜索范围后再试。</p>
          </div>

          <footer v-if="requestId && !loading && !errorMessage" class="request-footer">
            <span>Request ID</span>
            <code>{{ requestId }}</code>
          </footer>
        </section>
      </main>
    </div>

    <CapabilityPicker v-if="pickerOpen" v-model="selectedTag" @select="selectCapability" @close="pickerOpen = false" />

    <div v-if="settingsOpen" class="modal-backdrop" role="presentation" @mousedown.self="settingsOpen = false">
      <section class="settings-panel" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <header class="settings-header">
          <div>
            <p class="eyebrow">CONNECTION</p>
            <h2 id="settings-title">搜索设置</h2>
          </div>
          <button class="icon-button" type="button" aria-label="关闭" title="关闭" @click="settingsOpen = false"><X :size="19" /></button>
        </header>

        <div class="settings-body">
          <section class="setting-group">
            <div class="setting-title"><KeyRound :size="17" /><span>访问凭证</span></div>
            <label class="field-label" for="api-key">AnySearch API Key <span>可选</span></label>
            <input id="api-key" v-model="apiKey" class="field-input" type="password" autocomplete="off" placeholder="ask_..." />
            <p class="field-note">留空时使用匿名额度。凭证不会持久化保存。</p>
          </section>

          <section class="setting-group">
            <div class="setting-title"><Settings2 :size="17" /><span>请求偏好</span></div>
            <div class="field-grid">
              <label>
                <span class="field-label">区域</span>
                <select v-model="zone" class="field-input">
                  <option value="">自动</option>
                  <option value="cn">中国大陆 (cn)</option>
                  <option value="intl">国际 (intl)</option>
                </select>
              </label>
              <label>
                <span class="field-label">语言</span>
                <select v-model="language" class="field-input">
                  <option value="">自动</option>
                  <option value="zh-CN">简体中文</option>
                  <option value="en">English</option>
                </select>
              </label>
            </div>
            <label class="range-field">
              <span class="field-label">结果数量 <strong>{{ maxResults }}</strong></span>
              <input v-model.number="maxResults" type="range" min="1" max="20" step="1" />
              <span class="range-scale"><span>1</span><span>20</span></span>
            </label>
          </section>

          <section class="endpoint-note">
            <PanelLeftClose :size="17" />
            <div><strong>接口地址</strong><code>{{ '/api/v1/search' }}</code></div>
          </section>
        </div>
        <footer class="settings-footer">
          <a href="https://www.anysearch.com/console" target="_blank" rel="noopener noreferrer">获取 API Key <ExternalLink :size="14" /></a>
          <button type="button" @click="settingsOpen = false">完成</button>
        </footer>
      </section>
    </div>
  </div>
</template>
