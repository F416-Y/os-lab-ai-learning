<script setup>
import { computed, onMounted, ref } from 'vue'
import {
  BIT_WEIGHTS,
  answersToNumber,
  numbersForWeight,
  toBinaryBits,
} from './lib/binary'
import BinaryDivisionLab from './components/BinaryDivisionLab.vue'
import MemoryLab from './components/MemoryLab.vue'
import PermissionLab from './components/PermissionLab.vue'
import SchedulingLab from './components/SchedulingLab.vue'

const activeMode = ref('game')
const gameStep = ref(0)
const gameAnswers = ref([])
const aiMessage = ref('选择一个实验，让我根据本地计算出的结果解释背后的操作系统概念。')
const aiSource = ref('fallback')
const aiLoading = ref(false)
const aiAvailable = ref(false)
const customQuestion = ref('')
const stats = ref(loadStats())

const isGameComplete = computed(() => gameStep.value === BIT_WEIGHTS.length)
const currentWeight = computed(() => BIT_WEIGHTS[gameStep.value])
const currentSheet = computed(() => (
  isGameComplete.value ? [] : numbersForWeight(currentWeight.value)
))
const gameResult = computed(() => (
  isGameComplete.value ? answersToNumber(gameAnswers.value) : null
))
const gameBits = computed(() => (
  gameResult.value === null ? '' : toBinaryBits(gameResult.value)
))
const practicePercentage = computed(() => (
  stats.value.practiceAnswered === 0
    ? 0
    : Math.round((stats.value.practiceCorrect / stats.value.practiceAnswered) * 100)
))

function loadStats() {
  try {
    const saved = JSON.parse(window.localStorage.getItem('binary-lab-stats'))
    if (saved && typeof saved === 'object') {
      return {
        gamesCompleted: Number(saved.gamesCompleted) || 0,
        practiceAnswered: Number(saved.practiceAnswered) || 0,
        practiceCorrect: Number(saved.practiceCorrect) || 0,
        osInteractions: Number(saved.osInteractions) || 0,
      }
    }
  } catch {
    // Corrupted local data should not prevent the lesson from starting.
  }
  return { gamesCompleted: 0, practiceAnswered: 0, practiceCorrect: 0, osInteractions: 0 }
}

function saveStats() {
  window.localStorage.setItem('binary-lab-stats', JSON.stringify(stats.value))
}

function submitGameAnswer(hasNumber) {
  if (isGameComplete.value) return
  gameAnswers.value = [...gameAnswers.value, hasNumber]
  gameStep.value += 1
  if (gameStep.value === BIT_WEIGHTS.length) {
    stats.value.gamesCompleted += 1
    saveStats()
  }
}

function resetGame() {
  gameStep.value = 0
  gameAnswers.value = []
}

function recordPractice(correct) {
  stats.value.practiceAnswered += 1
  if (correct) stats.value.practiceCorrect += 1
  saveStats()
}

function trackOsInteraction() {
  stats.value.osInteractions += 1
  saveStats()
}

async function requestTutor(action, context, question = '') {
  aiLoading.value = true
  try {
    const response = await fetch('/api/ai/explain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, context, question }),
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'AI 请求失败')
    aiMessage.value = data.message
    aiSource.value = data.source
  } catch {
    aiMessage.value = 'AI 服务暂未连接。请先根据实验中的本地计算结果，确认每一步的输入、规则和输出之间的关系。'
    aiSource.value = 'fallback'
  } finally {
    aiLoading.value = false
  }
}

function explainGame() {
  requestTutor('binary-game', { result: gameResult.value, bits: gameBits.value })
}

function handleExperimentExplain(payload) {
  requestTutor(payload.action, payload.context)
}

function askCustomQuestion() {
  const question = customQuestion.value.trim()
  if (!question) return
  requestTutor('general', { lesson: activeMode.value }, question)
  customQuestion.value = ''
}

onMounted(async () => {
  try {
    const response = await fetch('/api/health')
    const data = await response.json()
    aiAvailable.value = Boolean(data.ai_configured)
  } catch {
    aiAvailable.value = false
  }
})
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <a class="brand" href="#top" aria-label="OS Lab 首页"><span class="brand-mark">OS</span><span>OS Lab</span></a>
      <div class="connection-status" :class="{ online: aiAvailable }"><span class="status-dot"></span>{{ aiAvailable ? 'AI 学伴已连接' : '本地学习模式' }}</div>
    </header>

    <main id="top" class="page-content">
      <section class="hero"><p class="eyebrow">INTERACTIVE SYSTEMS LEARNING</p><h1>从二进制，到操作系统。</h1><p class="hero-copy">通过可计算的实验理解系统如何表示数据、安排 CPU、翻译地址和控制文件访问；AI 只解释已经由本地模拟器计算出的结果。</p><div class="hero-metrics"><span><strong>4</strong> 个交互实验</span><span><strong>3</strong> 类 OS 概念</span><span><strong>本地</strong> 可验证计算</span></div></section>
      <nav class="mode-tabs" aria-label="学习模式"><button :class="{ active: activeMode === 'game' }" @click="activeMode = 'game'"><span>01</span> 二进制猜数</button><button :class="{ active: activeMode === 'practice' }" @click="activeMode = 'practice'"><span>02</span> 转换练习</button><button :class="{ active: activeMode === 'os' }" @click="activeMode = 'os'"><span>03</span> 操作系统实验</button></nav>

      <section class="learning-layout">
        <div class="lesson-column">
          <article v-if="activeMode === 'game'" class="lesson-card game-card">
            <div class="card-heading"><div><p class="section-label">BINARY MIND READER</p><h2>心里选一个 0–63 的数字</h2></div><span class="round-badge">{{ Math.min(gameStep + 1, 6) }} / 6</span></div>
            <div class="step-track"><span v-for="(weight, index) in BIT_WEIGHTS" :key="weight" :class="{ done: index < gameStep, current: index === gameStep && !isGameComplete }">{{ weight }}</span></div>
            <template v-if="!isGameComplete"><p class="question">你的数字在下面这张卡片中吗？</p><p class="weight-hint">这一轮关注的位权是 <strong>{{ currentWeight }}</strong>。</p><div class="number-sheet"><span v-for="number in currentSheet" :key="number">{{ number }}</span></div><div class="answer-actions"><button class="answer-button yes" @click="submitGameAnswer(true)">有，包含我的数字</button><button class="answer-button no" @click="submitGameAnswer(false)">没有，不包含</button></div></template>
            <template v-else><div class="result-panel"><p>根据你的 6 次选择，你的数字是</p><strong class="result-number">{{ gameResult }}</strong><div class="bit-display"><span v-for="(bit, index) in gameBits" :key="index" :class="{ selected: bit === '1' }"><small>{{ BIT_WEIGHTS[index] }}</small>{{ bit }}</span></div><p class="result-copy">所有回答“有”的位权相加：{{ gameBits.split('').map((bit, index) => bit === '1' ? BIT_WEIGHTS[index] : 0).filter(Boolean).join(' + ') || '0' }} = {{ gameResult }}</p><div class="result-actions"><button class="primary-button" :disabled="aiLoading" @click="explainGame">{{ aiLoading ? 'AI 正在整理讲解…' : '让 AI 解释推断过程' }}</button><button class="secondary-button" @click="resetGame">再来一次</button></div></div></template>
          </article>

          <BinaryDivisionLab v-else-if="activeMode === 'practice'" :ai-loading="aiLoading" @interaction="trackOsInteraction" @practice-result="recordPractice" @explain="handleExperimentExplain" />

          <section v-else class="os-lab"><SchedulingLab :ai-loading="aiLoading" @interaction="trackOsInteraction" @explain="handleExperimentExplain" /><MemoryLab :ai-loading="aiLoading" @interaction="trackOsInteraction" @explain="handleExperimentExplain" /><PermissionLab :ai-loading="aiLoading" @interaction="trackOsInteraction" @explain="handleExperimentExplain" /></section>
          <article v-if="activeMode === 'game'" class="principle-card"><p class="section-label">CORE PRINCIPLE</p><h2>每一位都代表一个固定的位权</h2><p>从左到右依次为 32、16、8、4、2、1。某一位为 1，表示该权重参与相加；为 0，表示不参与。</p><div class="principle-example"><code>43 = 32 + 8 + 2 + 1 = 101011</code></div></article>
          <article v-else-if="activeMode === 'practice'" class="principle-card"><p class="section-label">CLASSROOM METHOD</p><h2>除 2 取余，余数逆序排列</h2><p>每一步将当前被除数除以 2，保留商继续相除，直到商为 0。记录得到的余数顺序是从上到下；把它们从下到上读取，才是最终二进制数。</p><div class="principle-example"><code>43 ÷ 2 → 21 …… 1，…，1 ÷ 2 → 0 …… 1；逆序得到 101011</code></div></article>
          <article v-else class="principle-card"><p class="section-label">SYSTEM CONNECTION</p><h2>二进制是系统概念的共同基础</h2><p>进程调度把 CPU 时间分配给任务；分页把虚拟地址映射到物理内存；权限位把读、写、执行编码为二进制标志。三个独立 Vue 实验组件都使用可验证的简化规则。</p></article>
        </div>

        <aside class="side-column"><article class="ai-card"><div class="card-heading compact"><div><p class="section-label">AI STUDY BUDDY</p><h2>问问 AI 学伴</h2></div><span class="source-pill" :class="aiSource">{{ aiSource === 'ai' ? 'AI' : '本地' }}</span></div><p class="ai-message">{{ aiMessage }}</p><form class="question-form" @submit.prevent="askCustomQuestion"><label for="ai-question">继续追问</label><textarea id="ai-question" v-model="customQuestion" maxlength="500" :placeholder="activeMode === 'os' ? '例如：为什么 FCFS 可能让短任务等待很久？' : '例如：为什么 43 的第一位是 1？'"></textarea><button class="primary-button" :disabled="aiLoading || !customQuestion.trim()">{{ aiLoading ? '思考中…' : '发送问题' }}</button></form></article><article class="progress-card"><p class="section-label">LOCAL PROGRESS</p><h2>你的学习记录</h2><div class="stat-grid"><div><strong>{{ stats.gamesCompleted }}</strong><span>完成猜数</span></div><div><strong>{{ stats.practiceAnswered }}</strong><span>转换作答</span></div><div><strong>{{ stats.osInteractions }}</strong><span>OS 实验操作</span></div><div><strong>{{ practicePercentage }}%</strong><span>练习正确率</span></div></div><p class="progress-note">记录只保存在当前浏览器，不上传个人学习数据。</p></article></aside>
      </section>
    </main>
    <footer>OS Lab · 从二进制课程作业演进的 AI 系统基础交互学习应用</footer>
  </div>
</template>
