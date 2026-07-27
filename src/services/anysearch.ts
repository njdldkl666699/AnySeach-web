import type { SearchRequest, SearchResponse } from '../types'

const API_URL = import.meta.env.VITE_ANYSEARCH_API_URL || '/api/v1/search'

interface ErrorBody {
  message?: string
  request_id?: string
}

export class AnySearchError extends Error {
  status: number
  requestId?: string

  constructor(message: string, status: number, requestId?: string) {
    super(message)
    this.name = 'AnySearchError'
    this.status = status
    this.requestId = requestId
  }
}

export async function searchAnySearch(
  payload: SearchRequest,
  apiKey: string,
  signal: AbortSignal,
): Promise<SearchResponse> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (apiKey.trim()) headers.Authorization = `Bearer ${apiKey.trim()}`

  let response: Response
  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new AnySearchError('无法连接 AnySearch，请检查网络或 API 代理配置。', 0)
  }

  let body: SearchResponse | ErrorBody
  try {
    body = (await response.json()) as SearchResponse | ErrorBody
  } catch {
    throw new AnySearchError(`接口返回了无法解析的响应（HTTP ${response.status}）。`, response.status)
  }

  if (!response.ok || !('data' in body) || body.code !== 0) {
    const requestId = 'request_id' in body ? body.request_id : undefined
    const message = body.message || `搜索失败（HTTP ${response.status}）`
    throw new AnySearchError(message, response.status, requestId)
  }

  return body
}
