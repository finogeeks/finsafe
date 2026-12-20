<script setup lang="ts">
import { ref } from 'vue'
import { useData } from 'vitepress'

const { lang } = useData()
const platforms = [
  { id: 'windows', label: 'Windows' },
  { id: 'macos', label: 'macOS' },
  { id: 'linux', label: 'Linux' },
]
const selected = ref('windows')

function navigate(event: KeyboardEvent, index: number) {
  let next: number
  if (event.key === 'ArrowRight') next = (index + 1) % platforms.length
  else if (event.key === 'ArrowLeft') next = (index + platforms.length - 1) % platforms.length
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = platforms.length - 1
  else return
  event.preventDefault()
  selected.value = platforms[next].id
  const list = (event.currentTarget as HTMLButtonElement).parentElement!
  list.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next].focus()
}
</script>

<template>
  <div class="fs-guide-platforms" :data-selected="selected">
    <div role="tablist" :aria-label="lang.startsWith('zh') ? '操作系统' : 'Operating system'" class="fs-guide-tabs">
      <button
        v-for="(platform, index) in platforms"
        :id="`guide-tab-${platform.id}`"
        :key="platform.id"
        type="button"
        role="tab"
        :aria-selected="selected === platform.id"
        :aria-controls="`guide-panel-${platform.id}`"
        :tabindex="selected === platform.id ? 0 : -1"
        @click="selected = platform.id"
        @keydown="navigate($event, index)"
      >{{ platform.label }}</button>
    </div>
    <slot />
  </div>
</template>

<style scoped>
.fs-guide-tabs {
  display: flex;
  gap: 4px;
  padding: 4px;
  margin: 24px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}
.fs-guide-tabs button {
  flex: 1;
  padding: 10px 12px;
  border-radius: 6px;
  color: var(--vp-c-text-2);
  font-weight: 600;
  cursor: pointer;
}
.fs-guide-tabs button[aria-selected="true"] {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-bg);
  box-shadow: 0 1px 4px rgb(0 0 0 / 8%);
}
.fs-guide-tabs button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.fs-guide-platforms :deep([data-guide-platform]) { display: none; }
.fs-guide-platforms[data-selected="windows"] :deep([data-guide-platform="windows"]),
.fs-guide-platforms[data-selected="macos"] :deep([data-guide-platform="macos"]),
.fs-guide-platforms[data-selected="linux"] :deep([data-guide-platform="linux"]) { display: block; }
</style>
