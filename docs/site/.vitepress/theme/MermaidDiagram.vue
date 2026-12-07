<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useId, watch } from 'vue'
import { useData } from 'vitepress'

const props = defineProps<{ code: string }>()
const { isDark, lang } = useData()
const graph = computed(() => decodeURIComponent(props.code))
const svg = ref('')
const failed = ref(false)
const id = `diagram-${useId().replaceAll(':', '-')}`

async function renderDiagram(restoreInitialAnchor = false) {
  const initialUrl = window.location.href
  let anchor: HTMLElement | null = null
  if (restoreInitialAnchor && window.location.hash) {
    try {
      anchor = document.getElementById(decodeURIComponent(window.location.hash.slice(1)))
    } catch { /* A malformed fragment must not prevent diagram rendering. */ }
  }
  let userInteracted = false
  const cancelRestore = () => { userInteracted = true }
  const interactionEvents = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
  if (anchor) {
    for (const event of interactionEvents) window.addEventListener(event, cancelRestore, { capture: true, passive: true })
  }
  try {
    const { default: mermaid } = await import('mermaid')
    mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: isDark.value ? 'dark' : 'neutral' })
    const result = await mermaid.render(id, graph.value)
    svg.value = result.svg
    failed.value = false
  } catch {
    svg.value = ''
    failed.value = true
  } finally {
    await nextTick()
    if (anchor) {
      for (const event of interactionEvents) window.removeEventListener(event, cancelRestore, true)
      // Replacing source text with a diagram can move a deep-linked section.
      // Restore only its initial position; never interrupt subsequent reading.
      if (!userInteracted && window.location.href === initialUrl && anchor.isConnected) {
        anchor.scrollIntoView({ block: 'start', behavior: 'instant' })
      }
    }
  }
}

onMounted(() => renderDiagram(true))
watch([isDark, graph], () => renderDiagram())
</script>

<template>
  <div class="documentation-diagram">
    <div v-if="svg" class="mermaid" v-html="svg" />
    <p v-if="failed" role="status">{{ lang === 'zh-CN' ? '图表暂时无法显示，请查看下方源码。' : 'Diagram unavailable. View the source below.' }}</p>
    <details :open="!svg">
      <summary>{{ lang === 'zh-CN' ? '流程图源码' : 'Diagram source' }}</summary>
      <pre><code>{{ graph }}</code></pre>
    </details>
  </div>
</template>
