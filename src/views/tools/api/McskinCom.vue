<template>
  <div class="tool-stack">
    <div class="panel-card">
      <div class="card-header">
        <strong>正版皮肤与披风查询</strong>
      </div>

      <div class="search-row">
        <mdui-text-field
          label="Minecraft Java 游戏 ID"
          icon="account_circle"
          :value="name"
          maxlength="30"
          class="name-field"
          @input="name = ($event.target as HTMLInputElement).value"
          @keyup.enter="submitQuery"
        ></mdui-text-field>
        <mdui-button variant="filled" icon="search" :loading="loading" @click="submitQuery">查询</mdui-button>
      </div>
    </div>

    <div v-if="data" class="preview-grid">
      <mdui-card variant="outlined" class="preview-card">
        <div class="preview-header">
          <strong>角色皮肤纹理（3x 放大）</strong>
          <mdui-button size="small" variant="text" icon="open_in_new" :href="data.skin" target="_blank"
            >原图</mdui-button
          >
        </div>
        <div class="checkerboard-stage">
          <img :src="data.skin" :alt="`${name.trim()} 的 Minecraft 皮肤`" class="pixel-texture skin-texture">
        </div>
      </mdui-card>

      <mdui-card variant="outlined" class="preview-card">
        <div class="preview-header">
          <strong>披风纹理（3x 放大）</strong>
          <mdui-button
            v-if="data.cape"
            size="small"
            variant="text"
            icon="open_in_new"
            :href="data.cape"
            target="_blank"
          >
            原图
          </mdui-button>
        </div>
        <div class="checkerboard-stage">
          <img
            v-if="data.cape"
            :src="data.cape"
            :alt="`${name.trim()} 的 Minecraft 披风`"
            class="pixel-texture cape-texture"
          >
          <span v-else class="empty-cape">该玩家当前未佩戴披风</span>
        </div>
      </mdui-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { getMcskin, type McskinData } from '@/api'
import { useAsyncTask } from '@/composables/useAsyncTask'
import { TIP_MISSING_PARAM, tipError } from '@/utils/browser'

const { loading, run } = useAsyncTask()
const data = ref<McskinData | null>(null)
const name = ref('')

const submitQuery = async (): Promise<void> => {
  const trimmed = name.value.trim()
  if (!trimmed) {
    tipError(TIP_MISSING_PARAM)
    return
  }
  const res = await run(() => getMcskin({ name: trimmed }))
  if (res) data.value = res
}
</script>

<style scoped>
.tool-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel-card {
  width: 100%;
  padding: 18px;
}

.card-header {
  margin-bottom: 12px;
}

.search-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.name-field {
  flex: 1 1 240px;
}

.preview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}

.preview-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.checkerboard-stage {
  min-height: 240px;
  overflow: auto;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background-color: rgba(var(--mdui-color-surface-variant), 0.35);
  background-image:
    linear-gradient(45deg, rgba(128, 128, 128, 0.14) 25%, transparent 25%),
    linear-gradient(-45deg, rgba(128, 128, 128, 0.14) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, rgba(128, 128, 128, 0.14) 75%),
    linear-gradient(-45deg, transparent 75%, rgba(128, 128, 128, 0.14) 75%);
  background-size: 16px 16px;
  background-position:
    0 0,
    0 8px,
    8px -8px,
    -8px 0;
}

.pixel-texture {
  max-width: none;
  max-height: none;
  image-rendering: pixelated;
}

.skin-texture {
  width: 192px;
  height: auto;
}

.cape-texture {
  width: 192px;
  height: auto;
}

.empty-cape {
  font-size: 0.9rem;
  opacity: 0.72;
}
</style>
