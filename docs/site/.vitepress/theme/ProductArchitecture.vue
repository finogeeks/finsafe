<script setup lang="ts">
import { ref } from 'vue'
import { useData } from 'vitepress'
import ArchitectureDiagram from './ArchitectureDiagram.vue'
defineProps<{ compact?: boolean }>()
const { lang } = useData()
const paused = ref(false)
const dialog = ref<HTMLDialogElement>()
const t = (en: string, cn: string) => lang.value === 'zh-CN' ? cn : en
</script>

<template>
  <section class="fs-architecture" :class="{ compact }" :aria-label="t('Animated product architecture','动态产品架构图')">
    <header><span>FINSHIELD / {{ t('PRODUCT ARCHITECTURE','产品架构') }}</span><div class="controls">
      <button :aria-pressed="paused" @click="paused = !paused">{{ paused ? t('Resume animation','继续动画') : t('Pause animation','暂停动画') }}</button>
      <button @click="dialog?.showModal()">{{ t('Enlarge diagram','放大查看') }} ↗</button>
    </div></header>
    <div class="diagram-scroll"><ArchitectureDiagram :paused="paused" /></div>
    <div v-if="!compact" class="legend"><span class="execution">{{ t('Protected execution','受保护执行') }}</span><span class="network">{{ t('Network / request controls','网络／请求管控') }}</span><span class="denied">{{ t('Access denied','访问被拒绝') }}</span></div>
    <p v-if="!compact" class="scope">{{ t('Architecture schematic; moving dots show request direction, not live status. Windows DSH and OpenCode plugins default to host networking with content inspection off. Inspector requires a configured Windows route; HTTPS inspection also needs certificate trust.','架构示意；流动光点表示请求方向，不是实时状态。Windows DSH 和 OpenCode 插件默认使用宿主网络并关闭内容检查。Inspector 需配置 Windows 检查路径；HTTPS 检查还需信任证书。') }}</p>
    <details v-if="!compact" class="fs-architecture-transcript"><summary>{{ t('Read the architecture as text','阅读架构文字说明') }}</summary>
      <p>{{ t('The entry starts the protected process with the selected policy. Tools, descendants and local MCP servers launched inside this boundary use its permissions. The operating system checks file access. Write access still permits changes to allowed files.','入口按所选策略启动受保护进程。边界内启动的工具、后代进程和本地 MCP 使用该边界的权限。操作系统检查文件访问；获准写入的文件仍可被修改。') }}</p>
      <p>{{ t('Network policy governs connections, including access to remote MCP services. Configured Inspector routes inspect supported outbound request text. A remote service retains its own execution and account permissions. Enabled data sources and retention settings determine the records kept.','网络策略控制连接，包括对远程 MCP 服务的访问。已配置的 Inspector 路径检查受支持的外发请求文本。远程服务仍使用自己的执行权限与账号权限。启用的数据源与留存设置决定保留哪些记录。') }}</p>
      <p><a :href="`/${lang}/protection/file-access.html`">{{ t('File access','文件访问') }}</a> · <a :href="`/${lang}/protection/network-pii.html`">{{ t('Network access','网络访问') }}</a> · <a :href="`/${lang}/architecture/inspector.html`">Inspector</a></p>
    </details>
    <dialog ref="dialog" :aria-label="t('Enlarged architecture diagram','放大的产品架构图')">
      <div class="dialog-controls"><strong>{{ t('FinShield product architecture','FinShield 产品架构图') }}</strong><button @click="paused = !paused">{{ paused ? t('Resume animation','继续动画') : t('Pause animation','暂停动画') }}</button><button @click="dialog?.close()">{{ t('Close','关闭') }} ×</button></div>
      <div class="diagram-scroll"><ArchitectureDiagram :paused="paused" /></div>
    </dialog>
  </section>
</template>

<style scoped>
.fs-architecture { margin:24px 0; border:1px solid var(--vp-c-divider); border-radius:14px; background:var(--vp-c-bg-soft); overflow:hidden; }
header,.dialog-controls { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px; padding:16px; }
header>span { font-size:12px; letter-spacing:.12em; color:var(--vp-c-brand-1); font-weight:650; }
.controls { display:flex; gap:8px; }
button { padding:5px 10px; border:1px solid var(--vp-c-divider); border-radius:6px; font-size:12px; background:var(--vp-c-bg); cursor:pointer; }
button:focus-visible { outline:3px solid var(--vp-c-brand-1); outline-offset:2px; }
.diagram-scroll { overflow-x:auto; }
.diagram-scroll :deep(svg) { min-width:760px; }
.legend { display:flex; flex-wrap:wrap; gap:16px; padding:12px 16px 0; font-size:12px; }
.legend span::before { content:''; display:inline-block; width:18px; border-top:2px solid; margin-right:6px; vertical-align:middle; }
.execution { color:var(--vp-c-brand-1); }.network { color:var(--vp-c-tip-1); }.denied { color:var(--vp-c-danger-1); }
.scope,.fs-architecture-transcript { padding:0 16px; font-size:13px; color:var(--vp-c-text-2); }
.fs-architecture-transcript { margin:16px 0; }.fs-architecture-transcript summary { cursor:pointer; }
dialog { inset:0; width:min(1380px,96vw); max-height:94vh; margin:auto; padding:0; border:1px solid var(--vp-c-divider); border-radius:12px; background:var(--vp-c-bg); color:var(--vp-c-text-1); overflow:auto; }
dialog::backdrop { background:rgba(0,0,0,.65); }
.dialog-controls { position:sticky; top:0; background:var(--vp-c-bg); z-index:1; border-bottom:1px solid var(--vp-c-divider); }
.dialog-controls strong { flex:1; }
.compact { margin:0; }
.compact header { padding:12px; gap:8px; }
.compact header>span { font-size:10px; letter-spacing:.06em; }
.compact .controls { gap:5px; }
.compact button { padding:4px 7px; font-size:11px; }
.compact > .diagram-scroll :deep(svg) { min-width:0; }
.compact dialog .diagram-scroll :deep(svg) { min-width:760px; }
@media(min-width:1280px) { .fs-architecture:not(.compact) { margin-left:-24px; margin-right:-24px; } }
</style>
