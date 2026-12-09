<template>
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
      <mdui-chip v-for="preset in REGEX_PRESETS" :key="preset.label" @click="applyPreset(preset)">
        {{ preset.label }}
      </mdui-chip>
    </div>

    <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
      <mdui-text-field
        style="flex: 1; min-width: 240px;"
        label="正则表达式"
        :value="pattern"
        @input="pattern = ($event.target as HTMLInputElement).value"
      ></mdui-text-field>
      <div style="display: flex; gap: 6px; flex-wrap: wrap;">
        <mdui-checkbox
          v-for="flag in REGEX_FLAGS"
          :key="flag"
          :checked="flags.includes(flag)"
          @change="toggleFlag(flag, ($event.target as HTMLInputElement).checked)"
        >
          {{ flag }}
        </mdui-checkbox>
      </div>
    </div>

    <mdui-text-field
      label="测试文本"
      rows="6"
      :value="sourceText"
      @input="sourceText = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>

    <mdui-text-field
      label="替换为（支持 $1, $2...）"
      :value="replaceWith"
      @input="replaceWith = ($event.target as HTMLInputElement).value"
    ></mdui-text-field>

    <mdui-card v-if="!result.ok" style="width: 100%; padding: 16px;">
      <span style="color: red;">正则语法错误：{{ result.error }}</span>
    </mdui-card>

    <template v-else>
      <mdui-card style="width: 100%; padding: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <strong>匹配高亮（{{ result.matches.length }} 处{{ result.truncated ? '，已截断' : '' }}）</strong>
        </div>
        <pre
          class="regex-preview"
        ><template v-for="(seg, idx) in result.segments" :key="idx"><mark v-if="seg.matched" class="regex-mark">{{ seg.text }}</mark><template v-else>{{ seg.text }}</template></template></pre>
      </mdui-card>

      <mdui-card v-if="result.matches.length > 0" style="width: 100%; padding: 16px;">
        <strong style="display: block; margin-bottom: 8px;">捕获详情</strong>
        <div style="display: flex; flex-direction: column; gap: 6px; max-height: 220px; overflow-y: auto;">
          <div v-for="(m, idx) in result.matches" :key="idx" style="font-family: monospace; font-size: 0.9rem;">
            #{{ idx + 1 }} [{{ m.index }}]: {{ m.text }}
            <span v-if="m.groups.length > 0" style="opacity: 0.75;">
              | 捕获组: {{ m.groups.map((g, gi) => `$${gi + 1}=${g}`).join(', ') }}
            </span>
          </div>
        </div>
      </mdui-card>

      <mdui-card style="width: 100%; padding: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <strong>替换预览</strong>
          <mdui-button variant="text" icon="content_copy" @click="copyContent(result.replaced)">复制结果</mdui-button>
        </div>
        <pre class="regex-preview">{{ result.replaced }}</pre>
      </mdui-card>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { evaluateRegex, REGEX_FLAGS, REGEX_PRESETS, type RegexFlag, type RegexPreset } from '@/core/regex'
import { copyContent } from '@/utils/browser'

const pattern = ref(REGEX_PRESETS[0].pattern)
const flags = ref<RegexFlag[]>(['g'])
const sourceText = ref(REGEX_PRESETS[0].sample)
const replaceWith = ref('[$&]')

const toggleFlag = (flag: RegexFlag, checked: boolean): void => {
  flags.value = checked ? [...flags.value.filter((f) => f !== flag), flag] : flags.value.filter((f) => f !== flag)
}

const applyPreset = (preset: RegexPreset): void => {
  pattern.value = preset.pattern
  flags.value = [...preset.flags]
  sourceText.value = preset.sample
}

const result = computed(() =>
  evaluateRegex(pattern.value, flags.value.join(''), sourceText.value, replaceWith.value, 500),
)
</script>

<style scoped>
.regex-preview {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-all;
  font-family: monospace;
  line-height: 1.6;
}

.regex-mark {
  background-color: rgba(255, 193, 7, 0.45);
  color: inherit;
  border-radius: 2px;
  padding: 0 2px;
}
</style>
