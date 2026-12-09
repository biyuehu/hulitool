<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <div style="display: flex; flex-wrap: wrap; gap: 8px;">
      <mdui-chip v-for="p in PATH_PRESETS" :key="p.expr" @click="pathExpr = p.expr">{{ p.label }}</mdui-chip>
    </div>

    <mdui-text-field
      label="JSONPath 表达式（支持过滤 [?()]、切片 [0:2]、递归 ..、通配符 *）"
      :value="pathExpr"
      @input="pathExpr = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;">
      <div>
        <div style="font-weight: 600; margin-bottom: 6px;">JSON 源数据</div>
        <CodemirrorCom v-model="jsonInput" lang="json" />
      </div>
      <mdui-card style="padding: 16px; max-height: 432px; overflow: auto;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <strong>提取结果</strong>
          <mdui-button v-if="result.ok" variant="text" icon="content_copy" @click="copyContent(formattedResult)">
            复制结果
          </mdui-button>
        </div>
        <div v-if="!result.ok" style="color: red;">{{ result.error }}</div>
        <pre v-else style="margin: 0; white-space: pre-wrap; word-break: break-all;">{{ formattedResult }}</pre>
      </mdui-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import CodemirrorCom from '@/components/CodemirrorCom.vue'
import { queryJsonPath } from '@/core/jsonpath'
import { copyContent } from '@/utils/browser'

const PATH_PRESETS = [
  { label: '全部成员 id', expr: '$.items[*].id' },
  { label: '条件过滤 (price < 50)', expr: '$.items[?(@.price < 50)].name' },
  { label: '数组切片 [0:2]', expr: '$.items[0:2]' },
  { label: '递归查找 ..name', expr: '$..name' },
]

const pathExpr = ref('$.items[?(@.price < 50)].name')
const jsonInput = ref(
  JSON.stringify(
    {
      store: 'FoxTool',
      items: [
        { id: 1, name: 'Book', price: 29 },
        { id: 2, name: 'Keyboard', price: 199 },
        { id: 3, name: 'Sticker', price: 9 },
      ],
    },
    null,
    2,
  ),
)

const result = computed(() => queryJsonPath(jsonInput.value, pathExpr.value))
const formattedResult = computed(() => (result.value.ok ? JSON.stringify(result.value.values, null, 2) : ''))
</script>
