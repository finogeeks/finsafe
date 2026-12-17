<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { latestDownloads } from './release-downloads.mjs'

const root = ref<HTMLElement>()
onMounted(async () => {
  const downloads = await latestDownloads()
  for (const link of root.value?.querySelectorAll<HTMLAnchorElement>('a[data-release-asset]') ?? []) {
    const target = downloads[link.dataset.releaseAsset!]
    if (target) link.href = target
  }
})
</script>

<template>
  <div ref="root"><slot /></div>
</template>
