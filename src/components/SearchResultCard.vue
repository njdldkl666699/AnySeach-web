<script setup lang="ts">
import { computed, ref } from 'vue'
import { Check, ChevronDown, Copy, ExternalLink } from '@lucide/vue'
import type { SearchResult } from '../types'

const props = defineProps<{ result: SearchResult; index: number }>()
const expanded = ref(false)
const copied = ref(false)

const source = computed(() => {
  try {
    return new URL(props.result.url).hostname.replace(/^www\./, '')
  } catch {
    return props.result.url
  }
})

const displaySnippet = computed(() => props.result.snippet || props.result.content.slice(0, 260))

async function copyUrl() {
  await navigator.clipboard.writeText(props.result.url)
  copied.value = true
  window.setTimeout(() => (copied.value = false), 1400)
}
</script>

<template>
<article class="result-card">
  <div class="result-index">{{ String(index + 1).padStart(2, '0') }}</div>
  <div class="result-body">
    <div class="result-source">
      <span class="source-favicon">{{ source.charAt(0).toUpperCase() }}</span>
      <span>{{ source }}</span>
    </div>
    <a :href="result.url" target="_blank" rel="noopener noreferrer" class="result-title">
      {{ result.title || '未命名结果' }}
      <ExternalLink :size="15" aria-hidden="true" />
    </a>
    <p class="result-snippet">{{ displaySnippet }}</p>

    <div v-if="result.content" class="result-actions">
      <button type="button" class="text-button" :aria-expanded="expanded" @click="expanded = !expanded">
        {{ expanded ? '收起正文' : '查看正文' }}
        <ChevronDown :size="15" :class="{ rotated: expanded }" />
      </button>
      <button type="button" class="icon-button small" :aria-label="copied ? '已复制' : '复制链接'" :title="copied ? '已复制' : '复制链接'" @click="copyUrl">
        <Check v-if="copied" :size="15" />
        <Copy v-else :size="15" />
      </button>
    </div>

    <div v-if="expanded" class="result-content">{{ result.content }}</div>
  </div>
</article>
</template>
