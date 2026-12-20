<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

defineProps<{ src: string; darkSrc: string }>()
const { lang } = useData()
const zh = computed(() => lang.value === 'zh-CN')
const agents: ReadonlyArray<readonly [string, string, number, number, string?]> = [
  ['Codex', 'codex', 152, 56], ['Claude Code', 'claude', 376, 56],
  ['Pi', '', 600, 56], ['Gemini', '', 824, 56], ['Kimi Code', '', 1048, 56],
  ['GitHub Copilot', '', 152, 220], ['Kilo', 'kilo', 376, 220],
  ['Hermes', 'hermes', 600, 220], ['OpenCode', 'opencode', 824, 220],
  ['DeepSeek Harness', 'dsh', 1048, 220], ['WorkBuddy', 'workbuddy', 264, 384],
  ['Qwen / 千问', '', 488, 384], ['Doubao / 豆包', '', 712, 384],
  ['AgentScope', '', 0, 0, 'agentscope.svg'], ['DeerFlow', 'deerflow', 0, 0, 'deerflow.ico'],
  ['Python / Node.js', '', 936, 384],
] as const
</script>

<template>
  <nav class="fs-agent-links" :aria-label="zh ? 'Agent 接入指南' : 'Agent integration guides'"
    :style="{ '--agent-light': `url(${src})`, '--agent-dark': `url(${darkSrc})` }">
    <a v-for="[name, page, x, y, asset] in agents" :key="name"
      :href="`/${zh ? 'zh-CN' : 'en'}/${page ? 'agents/' + page : asset ? 'development/integration-guide' : 'agents/index'}.html`">
      <img v-if="asset" class="fs-agent-image" :src="`/agent-logos/${asset}`" alt="" width="48" height="48" />
      <span v-else class="fs-agent-icon" aria-hidden="true"
        :style="{ backgroundPosition: `${24 - x}px ${24 - y}px` }" />
      <strong>{{ name }}</strong>
      <span class="fs-agent-route">{{ page ? (zh ? '接入指南' : 'Integration guide') : asset ? (zh ? '框架接入 · 核对兼容范围' : 'Framework route · check compatibility') : (zh ? '通用接入 · 核对兼容范围' : 'Generic route · check compatibility') }} <span aria-hidden="true">→</span></span>
    </a>
  </nav>
</template>

<style scoped>
.fs-agent-links { display: grid; grid-template-columns: repeat(auto-fit, minmax(165px, 1fr)); gap: 12px; margin: 24px 0; }
.fs-agent-links a { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 20px 12px; border: 1px solid var(--vp-c-divider); border-radius: 14px; background: var(--vp-c-bg); text-align: center; text-decoration: none; transition: border-color .2s, transform .2s; }
.fs-agent-links a:hover { border-color: var(--vp-c-brand-1); transform: translateY(-3px); }
.fs-agent-links a:focus-visible { outline: 3px solid var(--vp-c-brand-1); outline-offset: 3px; }
.fs-agent-links strong { color: var(--vp-c-text-1); font-size: 15px; }
.fs-agent-image { width: 48px; height: 48px; object-fit: contain; border-radius: 8px; background: white; }
.fs-agent-route { color: var(--vp-c-text-2); font-size: 12px; line-height: 1.5; }
/* Reuse the reviewed artwork as a sprite. Each card has its own real link and text. */
.fs-agent-icon { width: 48px; height: 48px; flex-shrink: 0; background-image: var(--agent-light); background-size: 1200px 500px; border-radius: 8px; }
:global(.dark) .fs-agent-icon { background-image: var(--agent-dark); }
@media (max-width: 420px) { .fs-agent-links { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (prefers-reduced-motion: reduce) { .fs-agent-links a { transition: none; } .fs-agent-links a:hover { transform: none; } }
</style>
