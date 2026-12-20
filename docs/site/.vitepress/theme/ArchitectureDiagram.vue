<script setup lang="ts">
import { computed, useId } from 'vue'
import { useData } from 'vitepress'
defineProps<{ paused: boolean }>()
const { lang } = useData()
const t = (en: string, cn: string) => lang.value === 'zh-CN' ? cn : en
const id = 'architecture-' + useId().replaceAll(':', '-')
const base = computed(() => `/${lang.value === 'zh-CN' ? 'zh-CN' : 'en'}`)
const nodes = computed(() => [
  { key:'entry', x:35,y:40,w:240,h:90, title:t('Your existing Agent','现有 Agent 与应用'), sub:t('CLI · plugin · desktop entry','CLI · 插件 · 桌面入口'), link:'/agents/index.html', kind:'neutral', icon:'terminal' },
  { key:'policy', x:365,y:40,w:300,h:90, title:t('FinShield policy','FinShield 策略配置'), sub:t('Files · network · resources','文件 · 网络 · 资源配额'), link:'/protection/configuration.html', kind:'policy', icon:'shield' },
  { key:'logs', x:810,y:40,w:275,h:90, title:t('Diagnostics / records','诊断与记录'), sub:t('Enabled sources / retention','按启用的数据源与留存设置'), link:'/protection/records.html', kind:'neutral', icon:'record' },
  { key:'agent', x:65,y:250,w:205,h:95, title:t('Agent / execution Host','Agent／执行 Host'), sub:t('Protected process','受保护的执行进程'), link:'/architecture/index.html#execution-boundaries', kind:'protected',icon:'terminal' },
  { key:'tools', x:365,y:250,w:205,h:95, title:t('Local tools','本地工具'), sub:t('Shell · files · commands','Shell · 文件 · 命令'), link:'/architecture/index.html#execution-boundaries', kind:'protected',icon:'tool' },
  { key:'children', x:65,y:420,w:205,h:90, title:t('Child processes','子进程与后代进程'), sub:t('Inside this boundary','在此边界内运行'), link:'/architecture/index.html#execution-boundaries', kind:'protected',icon:'process' },
  { key:'mcp', x:365,y:420,w:205,h:90, title:t('Local MCP','本地 MCP'), sub:t('Tools run under policy','工具进程受策略约束'), link:'/architecture/index.html#execution-boundaries', kind:'protected',icon:'process' },
  { key:'external', x:880,y:270,w:205,h:95, title:t('Remote MCP service','远程 MCP 服务'), sub:t('Access through controls','通过管控层访问'), link:'/architecture/index.html#execution-boundaries', kind:'neutral',icon:'globe' },
  { key:'network', x:645,y:285,w:170,h:95, title:t('Network control','网络访问控制'), sub:t('Targets · request rules','目标与请求规则'), link:'/protection/network-pii.html', kind:'network',icon:'shield' },
  { key:'inspector', x:645,y:450,w:170,h:95, title:'Inspector / PII', sub:t('Inspect / process text','内容检测与处理'), link:'/architecture/inspector.html', kind:'network',icon:'shield' },
  { key:'files', x:65,y:640,w:205,h:90, title:t('Allowed workspace','获准访问的工作区'), sub:t('Read / write by policy','按策略读取或写入'), link:'/protection/file-access.html', kind:'protected',icon:'folder' },
  { key:'secrets', x:365,y:640,w:205,h:90, title:t('Denied paths','策略拒绝的路径'), sub:t('Credentials / private files','凭据与私有文件等'), link:'/protection/file-access.html', kind:'denied',icon:'lock' },
  { key:'service', x:880,y:640,w:205,h:90, title:t('Model / API service','模型与 API 服务'), sub:t('Service-side authorization','由服务端检查账号权限'), link:'/protection/network-pii.html', kind:'neutral',icon:'globe' },
])
const edges = [
  { d:'M155 130 V155 H10 V297 H65', kind:'exec', delay:0 },
  { d:'M515 130 V165 H315 V210', kind:'policy', delay:.3 },
  { d:'M270 297 H365', kind:'exec', delay:.5 },
  { d:'M167 345 V420', kind:'exec', delay:1 },
  { d:'M467 345 V420', kind:'exec', delay:1.4 },
  { d:'M570 320 H645', kind:'network', delay:1.8 },
  { d:'M570 450 H615 V350 H645', kind:'network', delay:2 },
  { d:'M665 85 H730 V240', kind:'policy', delay:.6 },
  { d:'M167 510 V640', kind:'exec', delay:1.7 },
  { d:'M467 510 V618', kind:'denied', delay:2.1 },
  { d:'M730 380 V450', kind:'network', delay:2.3 },
  { d:'M815 497 H850 V317 H880', kind:'network', delay:2.8 },
  { d:'M730 545 V685 H880', kind:'network', delay:2.5 },
  { d:'M570 465 H600 V175 H947 V130', kind:'record', delay:2 },
]
</script>

<template>
  <svg class="fs-architecture-diagram" :class="{ paused }" viewBox="0 0 1120 790" role="group" :aria-labelledby="`${id}-title ${id}-desc`" xmlns="http://www.w3.org/2000/svg">
    <title :id="`${id}-title`">{{ t('FinShield product architecture','FinShield 产品架构图') }}</title>
    <desc :id="`${id}-desc`">{{ t('FinShield applies policy to protected Agent processes, local tools, descendants and local MCP. The network and request control layer governs access to remote MCP, model and API services. File access is checked by the operating system. Moving dots illustrate requests, not live telemetry.','FinShield 按策略约束受保护的 Agent、本地工具、后代进程和本地 MCP。网络与请求管控层控制对远程 MCP、模型与 API 服务的访问，操作系统检查文件访问。流动光点表示请求，不是实时监控。') }}</desc>
    <defs>
      <pattern :id="`${id}-grid`" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" class="grid" /></pattern>
      <marker :id="`${id}-arrow`" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="context-stroke" /></marker>
      <symbol :id="`${id}-terminal`" viewBox="0 0 24 24"><path d="m5 6 6 6-6 6m8 0h6" /></symbol>
      <symbol :id="`${id}-shield`" viewBox="0 0 24 24"><path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6Z" /><path d="m7 12 3 3 7-7" /></symbol>
      <symbol :id="`${id}-folder`" viewBox="0 0 24 24"><path d="M2 5h8l3 3h9v13H2Z" /></symbol>
      <symbol :id="`${id}-lock`" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 4v4" /></symbol>
      <symbol :id="`${id}-globe`" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20" /></symbol>
      <symbol :id="`${id}-process`" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><path d="M10 6h8v8M6 10v8h8" /></symbol>
      <symbol :id="`${id}-tool`" viewBox="0 0 24 24"><path d="m4 3 7 7m3 3 7 7M3 21l7-7m5-5 6-6M2 2l5 1-4 4Z"/><circle cx="12" cy="12" r="3" /></symbol>
      <symbol :id="`${id}-record`" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 7h8M8 12h8M8 17h5" /></symbol>
    </defs>
    <rect width="1120" height="790" rx="16" class="canvas" />
    <rect width="1120" height="790" rx="16" :fill="`url(#${id}-grid)`" />
    <rect x="20" y="190" width="820" height="580" rx="20" class="policy-zone" />
    <text x="35" y="180" class="section-label protected-label">{{ t('FINSHIELD · POLICY ENFORCEMENT','FINSHIELD · 策略管控范围') }}</text>
    <rect x="630" y="240" width="200" height="335" rx="14" class="network-zone" />
    <text x="645" y="264" class="section-label network-label">{{ t('NETWORK & REQUESTS','网络与请求管控') }}</text>
    <rect x="35" y="200" width="570" height="360" rx="18" class="boundary" />
    <text x="58" y="227" class="section-label protected-label">{{ t('PROTECTED EXECUTION','受保护的执行边界') }}</text>
    <text x="58" y="546" class="caption">{{ t('Applies to processes launched inside this boundary','仅覆盖在此边界内启动的进程') }}</text>
    <rect x="35" y="595" width="570" height="160" rx="16" class="resource-zone" />
    <text x="58" y="623" class="section-label">{{ t('OS FILE ACCESS CHECK','操作系统检查文件访问') }}</text>
    <g v-for="(edge, i) in edges" :key="i" :class="['edge', edge.kind]">
      <path :d="edge.d" :marker-end="edge.kind === 'denied' ? undefined : `url(#${id}-arrow)`" />
      <circle v-if="edge.kind !== 'record'" r="4" class="packet" :style="{ offsetPath: `path('${edge.d}')`, animationDelay: `${edge.delay}s` }" />
    </g>
    <g class="edge-labels">
      <text x="35" y="150">{{ t('launch','受控启动') }}</text>
      <text x="365" y="158">{{ t('apply policy','应用策略') }}</text>
      <text x="655" y="414">{{ t('Request content','请求内容') }}</text>
      <text x="745" y="605">{{ t('Controlled access','受控访问') }}</text>
    </g>
    <g class="stop"><circle cx="467" cy="625" r="10"/><path d="m463 621 8 8m0-8-8 8"/></g>
    <g v-for="node in nodes" :key="node.key" :class="['node', node.kind]">
      <rect :x="node.x" :y="node.y" :width="node.w" :height="node.h" rx="10" />
      <use :href="`#${id}-${node.icon}`" :x="node.x + 16" :y="node.y + 18" width="24" height="24" class="node-icon" />
      <text :x="node.x + 16" :y="node.y + 61" class="node-title">{{ node.title }}</text>
      <text :x="node.x + 16" :y="node.y + 81" class="node-sub">{{ node.sub }}</text>
      <foreignObject :x="node.x" :y="node.y" :width="node.w" :height="node.h">
        <a xmlns="http://www.w3.org/1999/xhtml" class="node-link" :href="base + node.link" :aria-label="`${node.title}: ${node.sub}`" />
      </foreignObject>
    </g>
  </svg>
</template>

<style scoped>
.fs-architecture-diagram { display:block; width:100%; font-family:var(--vp-font-family-base); --green:#39856c; --blue:#477db3; --red:#b84b52; --muted:var(--vp-c-text-2); }
:global(.dark) .fs-architecture-diagram { --green:#70c9a5; --blue:#85b7f0; --red:#ee8a92; }
.canvas { fill:var(--vp-c-bg); }
.grid { stroke:var(--vp-c-divider); stroke-width:.35; }
.boundary { fill:var(--vp-c-brand-soft); stroke:var(--green); stroke-width:1.5; stroke-dasharray:8 5; }
.policy-zone { fill:var(--vp-c-bg-soft); stroke:var(--green); stroke-width:1.5; }
.network-zone { fill:var(--vp-c-bg); stroke:var(--blue); stroke-width:1.5; }
.network-label { fill:var(--blue); font-size:12px; letter-spacing:.4px; }
.resource-zone { fill:var(--vp-c-bg-soft); stroke:var(--vp-c-divider); }
.section-label { fill:var(--muted); font-size:13px; letter-spacing:1px; font-weight:650; }
.protected-label { fill:var(--green); }
.caption,.edge-labels text { fill:var(--muted); font-size:13px; }
.edge { color:var(--green); }
.edge path { fill:none; stroke:currentColor; stroke-width:1.6; }
.edge.policy,.edge.network { color:var(--blue); }
.edge.policy path { stroke-dasharray:6 5; }
.edge.record { color:var(--muted); }
.edge.record path { stroke-dasharray:3 6; opacity:.5; }
.edge.denied { color:var(--red); }
.packet { fill:currentColor; offset-distance:0%; opacity:0; animation:travel 4s linear infinite; }
.paused .packet { animation-play-state:paused; }
@keyframes travel { 0%{offset-distance:0%;opacity:0} 8%,85%{opacity:1} 100%{offset-distance:100%;opacity:0} }
.node rect { fill:var(--vp-c-bg); stroke:var(--vp-c-divider); stroke-width:1.4; }
.node.protected rect { stroke:var(--green); }
.node.policy rect,.node.network rect { stroke:var(--blue); }
.node.denied rect { stroke:var(--red); }
.node-title { fill:var(--vp-c-text-1); font-size:16px; font-weight:650; }
.node-sub { fill:var(--muted); font-size:12px; }
.node-icon { fill:none; stroke:var(--muted); stroke-width:1.5; }
.node.protected .node-icon { stroke:var(--green); }
.node.denied .node-icon { stroke:var(--red); }
.node:hover rect,.node:focus-within rect { stroke:var(--vp-c-brand-1); stroke-width:3; }
.node-link { display:block; width:100%; height:100%; border-radius:10px; }
.node-link:focus-visible { outline:none; }
.stop circle { fill:var(--vp-c-bg); stroke:var(--red); stroke-width:1.5; }
.stop path { fill:none; stroke:var(--red); stroke-width:1.5; }
@media(prefers-reduced-motion:reduce) { .packet { animation:none; opacity:0; } }
</style>
