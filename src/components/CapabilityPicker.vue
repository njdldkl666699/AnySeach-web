<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { Check, Search, Sparkles, X } from '@lucide/vue'
import { groupedCapabilities } from '../data/capabilities'

const props = defineProps<{ modelValue: string }>()
const emit = defineEmits<{ select: [tag: string]; close: [] }>()

const keyword = ref('')
const searchInput = ref<HTMLInputElement | null>(null)
const normalizedKeyword = computed(() => keyword.value.trim().toLowerCase())
const filteredGroups = computed(() =>
  groupedCapabilities
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        `${item.name} ${item.description} ${item.tag}`.toLowerCase().includes(normalizedKeyword.value),
      ),
    }))
    .filter((group) => group.items.length),
)

onMounted(() => nextTick(() => searchInput.value?.focus()))

function choose(tag: string) {
  emit('select', tag)
  emit('close')
}
</script>

<template>
  <div class="modal-backdrop" role="presentation" @mousedown.self="emit('close')">
    <section class="picker-panel" role="dialog" aria-modal="true" aria-labelledby="picker-title">
      <header class="picker-header">
        <div>
          <p class="eyebrow">SEARCH SCOPE</p>
          <h2 id="picker-title">选择搜索范围</h2>
        </div>
        <button class="icon-button" type="button" aria-label="关闭" title="关闭" @click="emit('close')">
          <X :size="19" />
        </button>
      </header>

      <label class="picker-search">
        <Search :size="18" aria-hidden="true" />
        <input ref="searchInput" v-model="keyword" type="search" placeholder="搜索名称或标签" />
      </label>

      <div class="picker-scroll">
        <button class="capability-row auto-row" type="button" @click="choose('')">
          <span class="capability-icon"><Sparkles :size="17" /></span>
          <span class="capability-copy">
            <strong>智能路由</strong>
            <small>由 AnySearch 自动选择数据源</small>
          </span>
          <Check v-if="!props.modelValue" :size="18" class="selected-check" />
        </button>

        <div v-for="group in filteredGroups" :key="group.key" class="picker-group">
          <h3>{{ group.name }}</h3>
          <button
            v-for="item in group.items"
            :key="item.tag"
            class="capability-row"
            type="button"
            @click="choose(item.tag)"
          >
            <span class="source-dot" aria-hidden="true"></span>
            <span class="capability-copy">
              <strong>{{ item.name }}</strong>
              <small>{{ item.description }}</small>
            </span>
            <code>{{ item.tag }}</code>
            <Check v-if="props.modelValue === item.tag" :size="18" class="selected-check" />
          </button>
        </div>

        <p v-if="!filteredGroups.length" class="picker-empty">没有匹配的搜索能力</p>
      </div>
    </section>
  </div>
</template>
