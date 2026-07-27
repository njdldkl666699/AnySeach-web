const DEFAULT_ANYSEARCH_API_URL = 'https://api.anysearch.com/v1/search'
const MAX_REQUEST_BYTES = 1024 * 1024

interface Env {
  ASSETS: {
    fetch(request: Request): Promise<Response>
  }
  ANYSEARCH_API_URL?: string
}

const forwardedResponseHeaders = [
  'content-type',
  'retry-after',
  'x-ratelimit-limit',
  'x-ratelimit-remaining',
  'x-ratelimit-reset',
  'x-request-id',
]

function jsonResponse(body: Record<string, unknown>, status: number, headers?: HeadersInit) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      ...headers,
    },
  })
}

async function proxySearch(request: Request, env: Env): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        Allow: 'POST, OPTIONS',
        'Cache-Control': 'no-store',
      },
    })
  }

  if (request.method !== 'POST') {
    return jsonResponse(
      { code: -1, message: 'Method not allowed. Use POST.', request_id: crypto.randomUUID() },
      405,
      { Allow: 'POST, OPTIONS' },
    )
  }

  const contentType = request.headers.get('content-type') || ''
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse(
      { code: -1, message: 'Content-Type must be application/json.', request_id: crypto.randomUUID() },
      415,
    )
  }

  const contentLength = Number(request.headers.get('content-length') || 0)
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_BYTES) {
    return jsonResponse(
      { code: -1, message: 'Request body is too large.', request_id: crypto.randomUUID() },
      413,
    )
  }

  const requestBody = await request.arrayBuffer()
  if (requestBody.byteLength > MAX_REQUEST_BYTES) {
    return jsonResponse(
      { code: -1, message: 'Request body is too large.', request_id: crypto.randomUUID() },
      413,
    )
  }

  const upstreamHeaders = new Headers({
    Accept: 'application/json',
    'Content-Type': 'application/json',
  })
  const authorization = request.headers.get('authorization')
  if (authorization) upstreamHeaders.set('Authorization', authorization)

  try {
    const upstream = await fetch(env.ANYSEARCH_API_URL || DEFAULT_ANYSEARCH_API_URL, {
      method: 'POST',
      headers: upstreamHeaders,
      body: requestBody,
      redirect: 'manual',
    })

    const responseHeaders = new Headers({
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    })
    for (const name of forwardedResponseHeaders) {
      const value = upstream.headers.get(name)
      if (value) responseHeaders.set(name, value)
    }

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    })
  } catch {
    const requestId = crypto.randomUUID()
    return jsonResponse(
      { code: -1, message: 'AnySearch upstream is temporarily unavailable.', request_id: requestId },
      502,
      { 'X-Request-Id': requestId },
    )
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === '/api/v1/search') return proxySearch(request, env)
    if (url.pathname.startsWith('/api/')) {
      return jsonResponse(
        { code: -1, message: 'API route not found.', request_id: crypto.randomUUID() },
        404,
      )
    }
    return env.ASSETS.fetch(request)
  },
}
