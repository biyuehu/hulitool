<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <mdui-text-field
      label="最小值"
      type="number"
      :value="String(min)"
      @input="min = Number(($event.target as HTMLInputElement).value)"
    ></mdui-text-field>
    <mdui-text-field
      label="最大值"
      type="number"
      :value="String(max)"
      @input="max = Number(($event.target as HTMLInputElement).value)"
    ></mdui-text-field>
    <mdui-text-field
      label="生成数量"
      type="number"
      :value="String(nums)"
      @input="nums = Number(($event.target as HTMLInputElement).value)"
    ></mdui-text-field>
    <mdui-checkbox :checked="isrepeat" @change="isrepeat = ($event.target as HTMLInputElement).checked"
      >允许重复</mdui-checkbox
    >
    <mdui-button full-width variant="filled" @click="result = generateRandomNumbers(min, max, nums, isrepeat)"
      >点击生成</mdui-button
    >
    <mdui-card style="width: 100%; padding: 16px;">
      <h4 style="margin: 0 0 8px;">生成结果</h4>
      <span v-for="num in result" :key="num">
        {{ num }}<br>
      </span>
    </mdui-card>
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
