export interface Capability {
  tag: string
  name: string
  description: string
  group: string
  required?: string[]
  paramsExample?: Record<string, string>
}

export interface SearchResult {
  title: string
  url: string
  snippet: string
  content: string
}

export interface SearchMetadata {
  total_results: number
  search_time_ms: number
}

export interface SearchResponse {
  code: number
  message: string
  request_id: string
  data: {
    results: SearchResult[]
    metadata: SearchMetadata
  }
}

export interface SearchRequest {
  query: string
  max_results: number
  tag?: string
  zone?: 'cn' | 'intl'
  language?: string
  params?: Record<string, unknown>
  format: 'json'
}

export interface SearchHistoryItem {
  id: string
  query: string
  tag: string
  createdAt: number
}
