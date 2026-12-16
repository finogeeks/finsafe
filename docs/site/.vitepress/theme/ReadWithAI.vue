<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { VPButton } from 'vitepress/theme'

const { source } = defineProps<{
  source: {
    title: string
    url: string
    markdownUrl: string
    language: string
    kind: string
    indexUrl: string
  }
}>()

const zh = source.language === 'zh-CN'
const label = zh ? '让 AI 帮我读' : 'Read with AI'
const dialog = ref<HTMLDialogElement>()
const preview = ref<HTMLTextAreaElement>()
const ready = ref(false)
const open = ref(false)
const question = ref('')
const status = ref('')

onMounted(() => { ready.value = true })

const prompt = computed(() => {
  const task = question.value.trim() || (zh
    ? '请用通俗的话解释这页的要点，说明适用范围和限制。'
    : 'Explain the main points of this page in plain language. Where do they apply and what are the limits?')
  return [
    task,
    '',
    zh ? `请先读 FinShield 官方文档《${source.title}》。` : `Read the official FinShield page “${source.title}” first.`,
    source.url,
    `Markdown  ${source.markdownUrl}`,
    `${zh ? '需要补充资料时查阅文档索引' : 'Documentation index if needed'}  ${source.indexUrl}`,
    '',
    source.kind === 'historical-reference' && (zh ? '这是历史资料。操作步骤请以当前指南为准。'
      : 'This page is a historical reference. Use current guides for instructions.'),
    source.kind === 'publication' && (zh ? '请注明白皮书的出版时间。操作步骤请以当前指南为准。'
      : 'Give the publication date of the whitepaper. Use current guides for instructions.'),
    zh ? '请附上原文链接，区分实测结果和建议。如果打不开原文，请让我粘贴相关段落。'
      : 'Link to your sources and distinguish test results from advice. If you can’t read the page, ask me to paste the relevant text.',
    zh ? '如果我要接入 FinShield，请按需询问平台、版本和现有配置。本次只需解释或给出方案，后续操作须在我明确授权的范围内。'
      : 'For integration, ask about my platform, versions and existing configuration as needed. Start with an explanation or a plan. Take only actions I explicitly authorize.',
  ].filter(line => line !== false).join('\n')
})

async function show() {
  open.value = true
  await nextTick()
  dialog.value?.showModal()
}

function close() {
  open.value = false
  question.value = ''
  status.value = ''
}

async function copy() {
  const text = prompt.value
  try {
    await navigator.clipboard.writeText(text)
    if (open.value && text === prompt.value) status.value = zh ? '已复制' : 'Copied'
  } catch {
    if (!open.value || text !== prompt.value) return
    preview.value?.focus()
    preview.value?.select()
    status.value = zh ? '复制失败，请手动复制上面的提示。' : 'Copy failed. Copy the prompt above manually.'
  }
}
</script>

<template>
  <button class="reader-trigger" type="button" aria-haspopup="dialog" :disabled="!ready" @click="show">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14" />
    </svg>
    {{ label }}
  </button>
  <dialog v-if="open" ref="dialog" aria-labelledby="reader-heading" aria-describedby="reader-help" @close="close">
    <header>
      <h2 id="reader-heading">{{ label }}</h2>
      <button type="button" @click="dialog?.close()">{{ zh ? '关闭' : 'Close' }}</button>
    </header>
    <p id="reader-help">{{ zh ? '复制下方提示，粘贴到你常用的 AI 助手中。请勿填写密钥或客户数据。'
      : 'Copy the prompt below and paste it into your AI assistant. Leave out secrets and customer data.' }}</p>
    <label for="reader-question">{{ zh ? '你的问题或目标（选填）' : 'Your question or goal (optional)' }}</label>
    <textarea id="reader-question" v-model="question" rows="2" autocomplete="off"
      :placeholder="zh ? '例如，接入前需要准备什么？' : 'What do I need before I start integrating FinShield?'"
      @input="status = ''" />
    <label for="reader-preview">{{ zh ? '提示预览' : 'Prompt preview' }}</label>
    <textarea id="reader-preview" ref="preview" :value="prompt" readonly rows="10" />
    <footer>
      <span role="status">{{ status }}</span>
      <VPButton type="button" :text="zh ? '复制提示' : 'Copy prompt'" @click="copy" />
    </footer>
  </dialog>
</template>

<style scoped>
.reader-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  padding: 7px 14px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-size: 14px;
  font-weight: 600;
}
.reader-trigger:disabled { cursor: wait; color: var(--vp-c-text-2); background: var(--vp-c-bg-soft); }
.reader-trigger:enabled:hover { border-color: currentColor; }
dialog {
  width: min(38rem, 94vw);
  max-height: 92dvh;
  overscroll-behavior: contain;
  padding: clamp(16px, 4vw, 24px);
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  box-shadow: var(--vp-shadow-4);
  font-size: 14px;
}
dialog::backdrop { background: rgb(0 0 0 / 45%); }
header, footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
h2 { font-size: 20px; font-weight: 600; }
header button { padding: 8px; color: var(--vp-c-brand-1); }
p { color: var(--vp-c-text-2); }
label { display: block; margin: 16px 0 6px; font-weight: 600; }
textarea {
  display: block;
  width: 100%;
  padding: 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  font: inherit;
  font-size: 16px;
  background: var(--vp-c-bg);
}
textarea:focus { outline: 2px solid var(--vp-c-brand-1); }
textarea[readonly] { height: min(32dvh, 17rem); font-size: 14px; background: var(--vp-c-bg-soft); }
footer { margin-top: 16px; }
</style>
