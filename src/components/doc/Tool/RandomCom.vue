<template>
  <div>
    <div class="mdui-textfield">
      <label class="mdui-textfield-label">最小值</label>
      <input class="mdui-textfield-input" v-model="min" type="number">
    </div>
    <div class="mdui-textfield">
      <label class="mdui-textfield-label">最大值</label>
      <input class="mdui-textfield-input" v-model="max" type="number">
    </div>
    <div class="mdui-textfield">
      <label class="mdui-textfield-label">生成数量</label>
      <input class="mdui-textfield-input" v-model="nums" type="number">
    </div>
    <div>
      <label class="mdui-checkbox">
        <input type="checkbox" v-model="isrepeat">
        <i class="mdui-checkbox-icon"></i>
        允许重复
      </label>
    </div>
    <div class="mdui-row-xs-1">
      <div class="mdui-col">
        <button
          type="button"
          @click="result = generateRandomNumbers(min, max, nums, isrepeat)"
          class="mdui-btn mdui-btn-block mdui-btn-dense mdui-color-theme-accent mdui-ripple"
        >
          点击生成
        </button>
      </div>
    </div>
    <br>
    <div class="mdui-card mdui-hoverable">
      <div class="mdui-card-header mdui-row">
        <div class="mdui-card-header-title">
          <h4>生成结果</h4>
        </div>
      </div>
      <div class="mdui-card-content">
        <span v-for="num in result" :key="num">
          {{ num }}<br>
        </span>
      </div>
      <br>
      <div class="mdui-card-header-subtitle"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const generateRandomNumbers = (min = 1, max = 50, nums = 5, repeat = false): number[] => {
  const result: number[] = []
  if (repeat) {
    for (let i = 0; i < nums; i++) result.push(Math.floor(Math.random() * (max - min + 1) + min))
  } else {
    const arr: number[] = []
    for (let i = min; i <= max; i++) arr.push(i)
    for (let i = 0; i < nums && arr.length > 0; i++) {
      const index = Math.floor(Math.random() * arr.length)
      result.push(arr[index])
      arr.splice(index, 1)
    }
  }
  return result
}

const min = ref<number>(0),
  max = ref<number>(50),
  nums = ref<number>(5),
  isrepeat = ref<boolean>(false),
  result = ref<number[]>([])
</script>
