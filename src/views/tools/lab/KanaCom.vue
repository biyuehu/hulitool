<template>
  <div style="display: flex; flex-direction: column; gap: 16px;">
    <mdui-card style="width: 100%; padding: 16px;">
      <strong style="display: block; margin-bottom: 10px;">假名与罗马字互转（Hepburn 平文式）</strong>
      <mdui-text-field
        label="输入平假名、片假名或罗马字"
        rows="3"
        :value="inputText"
        @input="inputText = ($event.target as HTMLInputElement).value"
      ></mdui-text-field>
      <div
        style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin-top: 12px;"
      >
        <mdui-text-field label="平假名" readonly :value="hiraganaOut"></mdui-text-field>
        <mdui-text-field label="片假名" readonly :value="katakanaOut"></mdui-text-field>
        <mdui-text-field label="罗马字 (Hepburn)" readonly :value="romajiOut"></mdui-text-field>
      </div>
    </mdui-card>

    <mdui-card style="width: 100%; padding: 16px;">
      <div
        style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;"
      >
        <strong>假名随机听认测验（得分 {{ score }} / {{ total }}）</strong>
        <mdui-button variant="text" icon="refresh" @click="nextQuiz">换一题</mdui-button>
      </div>
      <div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap;">
        <div style="font-size: 2.5rem; font-weight: 700; min-width: 80px; text-align: center;">
          {{ quizShowKata ? quizTarget.katakana : quizTarget.hiragana }}
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <mdui-button v-for="opt in quizOptions" :key="opt" variant="outlined" @click="answerQuiz(opt)">
            {{ opt }}
          </mdui-button>
        </div>
        <span v-if="quizFeedback" :style="{ color: quizCorrect ? 'green' : 'red' }">{{ quizFeedback }}</span>
      </div>
    </mdui-card>

    <mdui-card style="width: 100%; padding: 16px; overflow-x: auto;">
      <strong style="display: block; margin-bottom: 10px;">五十音图（平假名 / 片假名 / 罗马字）</strong>
      <table class="kana-table">
        <tbody>
          <tr v-for="(row, rIdx) in GOJUON_ROWS" :key="rIdx">
            <td v-for="(cell, cIdx) in row" :key="cIdx">
              <div v-if="cell" class="kana-cell">
                <div><strong>{{ cell.hiragana }}</strong> <span style="opacity: 0.7;">{{ cell.katakana }}</span></div>
                <div style="font-size: 0.8rem; opacity: 0.75;">{{ cell.romaji }}</div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ALL_KANA,
  GOJUON_ROWS,
  type KanaCell,
  kanaToRomaji,
  romajiToHiragana,
  toHiragana,
  toKatakana,
} from '@/core/kana'

const inputText = ref('こんにちは shinkansen')

const hiraganaOut = computed(() => {
  const hasLatin = /[a-zA-Z]/.test(inputText.value)
  return hasLatin ? romajiToHiragana(inputText.value) : toHiragana(inputText.value)
})
const katakanaOut = computed(() => toKatakana(hiraganaOut.value))
const romajiOut = computed(() => kanaToRomaji(hiraganaOut.value))

const score = ref(0)
const total = ref(0)
const quizTarget = ref<KanaCell>(ALL_KANA[0])
const quizShowKata = ref(false)
const quizOptions = ref<string[]>([])
const quizFeedback = ref('')
const quizCorrect = ref(false)

const nextQuiz = (): void => {
  const target = ALL_KANA[Math.floor(Math.random() * ALL_KANA.length)]
  const pool = new Set<string>([target.romaji])
  while (pool.size < 4) pool.add(ALL_KANA[Math.floor(Math.random() * ALL_KANA.length)].romaji)
  quizTarget.value = target
  quizShowKata.value = Math.random() > 0.5
  quizOptions.value = Array.from(pool).sort(() => Math.random() - 0.5)
  quizFeedback.value = ''
}

const answerQuiz = (opt: string): void => {
  total.value++
  if (opt === quizTarget.value.romaji) {
    score.value++
    quizCorrect.value = true
    quizFeedback.value = `正确：${quizTarget.value.hiragana} / ${quizTarget.value.katakana} = ${quizTarget.value.romaji}`
  } else {
    quizCorrect.value = false
    quizFeedback.value = `正确答案是 ${quizTarget.value.romaji}`
  }
}

nextQuiz()
</script>

<style scoped>
.kana-table {
  width: 100%;
  border-collapse: collapse;
  text-align: center;
}

.kana-table td {
  border: 1px solid rgba(var(--mdui-color-outline-variant), 0.5);
  padding: 6px;
  min-width: 64px;
}
</style>
