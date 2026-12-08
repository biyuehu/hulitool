<template>
  <div style="margin-top: 20px;">
    <mdui-card style="width: 100%; padding: 16px;" class="picker">
      <mdui-text-field
        style="width: 95%;"
        type="date"
        label="选择你的出生日期"
        :value="birthDateStr"
        :max="todayStr"
        @input="onBirthInput(($event.target as HTMLInputElement).value)"
      ></mdui-text-field>
    </mdui-card>

    <mdui-card v-if="birthDate && dateHandle" style="width: 100%; padding: 16px; margin-top: 16px;">
      <h4>
        <strong>已经过去了</strong>
      </h4>
      <div class="container">
        <div class="life-grid">
          <div>
            {{ dateHandle.past.year }}<small>年</small>
          </div>
          <div>
            {{ dateHandle.past.month }}<small>月</small>
          </div>
          <div>
            {{ dateHandle.past.day }}<small>天</small>
          </div>
        </div>
        <div class="life-grid">
          <div>
            {{ dateHandle.past.hour }}<small>时</small>
          </div>
          <div>
            {{ dateHandle.past.minute }}<small>分</small>
          </div>
          <div>
            {{ dateHandle.past.second }}<small>秒</small>
          </div>
        </div>
      </div>
    </mdui-card>

    <mdui-card v-if="birthDate && dateHandle" style="width: 100%; padding: 16px; margin-top: 16px;">
      <h4>
        <strong>剩下的时间</strong>
      </h4>
      <div class="container">
        <div class="life-grid">
          <div>
            {{ dateHandle.have.year }}<small>年</small>
          </div>
          <div>
            {{ dateHandle.have.month }}<small>月</small>
          </div>
          <div>
            {{ dateHandle.have.day }}<small>天</small>
          </div>
        </div>
        <div class="life-grid">
          <div>
            {{ dateHandle.have.hour }}<small>时</small>
          </div>
          <div>
            {{ dateHandle.have.minute }}<small>分</small>
          </div>
          <div>
            {{ dateHandle.have.second }}<small>秒</small>
          </div>
        </div>
      </div>
    </mdui-card>

    <mdui-card style="width: 100%; padding: 16px; margin-top: 16px;" v-if="results">
      <h4><strong>人生进度</strong></h4>
      <div class="box">
        <div
          v-for="(item, index) in results.blockArr"
          :key="index"
          class="block"
          :class="[
            item.type,
            { retired: index === 323 && index >= results.length.past },
            { flash: index === results.length.past - 1 },
          ]"
        ></div>
      </div>
    </mdui-card>

    <mdui-card style="width: 100%; padding: 16px; margin-top: 16px;" v-if="results">
      <h4><strong>分享小格</strong></h4>
      <div>
        <div class="code">{{ share() }}</div>
        <mdui-button variant="elevated" icon="content_copy" class="child" @click="copyContent(share())">
          点击复制
        </mdui-button>
      </div>
    </mdui-card>

    <mdui-card style="width: 100%; padding: 16px; margin-top: 16px;">
      <h4><strong>说明</strong></h4>
      <div>
        <div><b>假设我们的寿命是80岁，分为400个方块。</b></div>
        <div><span class="block past"></span> 你已经走过的生命</div>
        <div><span class="block sleep"></span> 如果你平均每天休息 8 小时，这是你余下生命里睡眠占用的时间</div>
        <div>
          <span class="block work"></span> 如果你 65 岁退休，退休前平均每天工作 8 小时，这是你余下生命里工作占用的时间
        </div>
        <div><span class="block retired"></span> 65 岁，你退休了</div>
        <div>
          <span class="block baby"></span> 如果你 28 岁生孩子，孩子18岁出门上大学，这 18 年里你平均每天能花 5
          个小时陪伴孩子，这里是你余下生命里所用去的时间
        </div>
        <div>
          <span class="block parents"></span> 如果你每个月能看望父母一天，在他们 80
          岁前，这是你的余生里还能陪伴他们的时光
        </div>
        <div><span class="block surplus"></span> 除了以上之外，你剩下的所有日子</div>
      </div>
    </mdui-card>
  </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { Base64 } from 'js-base64'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { copyContent } from '@/function'

const TOTAL_AGE = 80
const todayStr = dayjs().format('YYYY-MM-DD')
const countLifeDate = (time: Date) => {
  const date = dayjs(time)
  const thisDay = dayjs()
  const deathDate = date.add(TOTAL_AGE, 'year')
  return {
    past: {
      year: thisDay.diff(date, 'year', true).toFixed(1),
      month: thisDay.diff(date, 'month', true).toFixed(1),
      week: thisDay.diff(date, 'week', true).toFixed(1),
      day: thisDay.diff(date, 'day', true).toFixed(1),
      hour: thisDay.diff(date, 'hour', true).toFixed(1),
      minute: thisDay.diff(date, 'minute', true).toFixed(1),
      second: parseFloat(thisDay.diff(date, 'second', true).toFixed(1)),
    },
    have: {
      year: deathDate.diff(thisDay, 'year', true).toFixed(1),
      month: deathDate.diff(thisDay, 'month', true).toFixed(1),
      week: deathDate.diff(thisDay, 'week', true).toFixed(1),
      day: deathDate.diff(thisDay, 'day', true).toFixed(1),
      hour: deathDate.diff(thisDay, 'hour', true).toFixed(1),
      minute: deathDate.diff(thisDay, 'minute', true).toFixed(1),
      second: parseFloat(deathDate.diff(thisDay, 'second', true).toFixed(1)),
    },
  }
}

const countLifeBlock = (time: Date) => {
  const blockArr: { type: string }[] = []
  const date = dayjs(time)
  const thisDay = dayjs()
  const oneBlockHour = 24 * 72
  const haveChildren = 28
  const pastDate = thisDay.diff(date, 'day')
  const deathDate = date.add(80, 'year')
  const fromDeathDate = deathDate.diff(thisDay, 'day')
  const retiredDate = date.add(65, 'year')
  const fromRetiredDate = retiredDate.diff(thisDay, 'day')
  const babyrenDate = date.add(18 + haveChildren, 'year')
  const fromChildrenDate = babyrenDate.diff(thisDay, 'day')
  const parentsDate = date.add(80 - haveChildren, 'year')
  const fromParentsDate = parentsDate.diff(thisDay, 'day')
  const past = ~~(pastDate / 72)
  const sleep = ~~((8 * fromDeathDate) / oneBlockHour)
  const work = fromRetiredDate <= 0 ? 0 : ~~((8 * fromRetiredDate) / oneBlockHour)
  const baby = fromChildrenDate <= 0 ? 0 : ~~((5 * fromChildrenDate) / oneBlockHour)
  const parents = fromParentsDate <= 0 ? 0 : ~~(((fromParentsDate / 31) * 24) / oneBlockHour)
  let surplus = 400 - (sleep + past + work + baby + parents)
  if (surplus <= 0) surplus = 0
  const data = { past, sleep, work, baby, parents, surplus }
  for (const e of Object.keys(data)) {
    for (let i = 0; i < data[e as keyof typeof data]; i++) blockArr.push({ type: e })
  }
  return { blockArr, length: data }
}

let timerId: unknown[] = []
const route = useRoute()
const birthDate = ref<Date>()
const birthDateStr = computed(() => (birthDate.value ? dayjs(birthDate.value).format('YYYY-MM-DD') : ''))
const onBirthInput = (val: string): void => {
  birthDate.value = val ? dayjs(val).toDate() : void 0
}
const dateHandle = ref<ReturnType<typeof countLifeDate> | null>(null)
const results = ref<ReturnType<typeof countLifeBlock>>()

const dateHandler = () => {
  if (!birthDate.value) {
    dateHandle.value = null
    results.value = void 0
    return
  }
  dateHandle.value = countLifeDate(birthDate.value)
  results.value = blockHandler()
}

const blockHandler = () => {
  if (!birthDate.value) return
  return countLifeBlock(birthDate.value)
}

const share = () => {
  if (!birthDate.value) return ''
  return `${window.location.href.split('?')[0]}?s=${Base64.encode(birthDate.value.getTime().toString())}`
}

const setTimer = () => {
  clearAllTimer()
  timerId.push(
    setInterval(() => {
      if (!dateHandle.value) return
      dateHandle.value.past.minute += 1
    }, 60 * 1000),
  )
  timerId.push(
    setInterval(() => {
      if (!dateHandle.value) return
      dateHandle.value.past.second += 1
    }, 1000),
  )
  timerId.push(
    setInterval(() => {
      if (!dateHandle.value) return
      dateHandle.value.have.minute = String(Number(dateHandle.value.have.minute) - 1)
    }, 60 * 1000),
  )
  timerId.push(
    setInterval(() => {
      if (!dateHandle.value) return
      dateHandle.value.have.second -= 1
    }, 1000),
  )
}

const clearAllTimer = () => {
  for (const id of timerId) clearInterval(Number(id))
  timerId = []
}

if (typeof route.query.s === 'string') {
  try {
    birthDate.value = new Date(parseInt(Base64.decode(route.query.s), 10))
    dateHandler()
  } catch {}
}

watch(birthDate, () => dateHandler())
watch(dateHandle, () => setTimer())
</script>

<style scoped>
.picker {
  display: flex;
  justify-content: center;
}

.container {
  text-align: center;
  font-size: 20px;
}

@keyframes flash {
  0% {
    opacity: 0;
  }

  50% {
    opacity: 1;
  }

  100% {
    opacity: 0;
  }
}

.life-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  text-align: center;
  margin-bottom: 8px;
}

.block {
  display: inline-block;
  margin: 2px;
}

.past {
  background-color: #98c3b9;
}

.sleep {
  background-color: #c1e8f9;
}

.work {
  background-color: #ab9f93;
}

.baby {
  background-color: #e3a6ab;
}

.parents {
  background-color: #7ea1b7;
}

.surplus {
  background-color: #e2e2e2;
}

.retired {
  background-color: #f8c039;
}

.box .flash {
  animation: flash ease 2s infinite;
  background-color: #4fa38c;
}

.box {
  font-size: 0;
  max-width: 100%;
  margin: 0 auto;
  overflow: hidden;
}

@media (max-width: 610px) {
  .box {
    width: 300px;
    height: 300px;
  }

  .block {
    width: 11px;
    height: 11px;
  }
}

@media (min-width: 610px) {
  .box {
    width: 380px;
    height: 380px;
  }

  .block {
    width: 15px;
    height: 15px;
  }
}

@media (min-width: 1200px) {
  .box {
    width: 460px;
    height: 460px;
  }

  .block {
    width: 19px;
    height: 19px;
  }
}

.code {
  width: 97%;
  margin: 10px auto;
  padding: 5px;
  background-color: #f1f1f1;
}
</style>
