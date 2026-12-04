<template>
  <div>
    <div class="mdui-textfield">
      <i class="mdui-icon material-icons mdui-text-color-lime-a700">account_circle</i>
      <label class="mdui-textfield-label">游戏ID</label>
      <input class="mdui-textfield-input" v-model="name" maxlength="30" type="text">
    </div>
    <div class="mdui-row-xs-1">
      <div class="mdui-col">
        <button
          type="button"
          @click="name ? load() : tips(1)"
          class="mdui-btn mdui-btn-block mdui-btn-dense mdui-color-theme-accent mdui-ripple"
        >
          让我查查！
        </button>
      </div>
    </div>
    <br>
    <div v-if="data" class="mdui-card mdui-hoverable">
      <div class="mdui-card-header mdui-row">
        <div class="mdui-card-header-title">
          <h4>查询结果</h4>
        </div>
      </div>
      <div class="mdui-card-content">
        <div>
          <span>皮肤: <img :src="data.skin"><br></span>
          <span>
            披风:
            <span v-if="data.cape"><img :src="data.cape"></span>
            <span v-else>无</span><br>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, ref } from 'vue'
import { tips } from '@/function'
import { getMcskin, type McskinData } from '@/http'

const setProgress = inject<(v: boolean) => void>('setProgress', () => {})
const data = ref<McskinData | null>(null)
const name = ref('')
const load = () => {
  setProgress(true)
  getMcskin({ name: name.value })
    .then((res) => (data.value = res))
    .catch((err) => tips(`错误：${err}`, 'red'))
    .finally(() => setProgress(false))
}
</script>
