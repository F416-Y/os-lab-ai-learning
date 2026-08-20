<script setup>
import { computed, ref } from 'vue'
import {
  createPracticeNumber,
  divideByTwoSteps,
  normalizeBinaryAnswer,
  toBinaryBits,
} from '../lib/binary'

const props = defineProps({ aiLoading: Boolean })
const emit = defineEmits(['interaction', 'practice-result', 'explain'])

const target = ref(createPracticeNumber())
const answer = ref('')
const feedback = ref(null)
const showSteps = ref(false)

const expected = computed(() => target.value.toString(2))
const paddedExpected = computed(() => toBinaryBits(target.value))
const steps = computed(() => divideByTwoSteps(target.value))
const reverseRemainders = computed(() => (
  steps.value.map((step) => step.remainder).reverse().join('')
))

function revealSteps() {
  showSteps.value = true
  emit('interaction')
}

function checkAnswer() {
  const normalizedAnswer = normalizeBinaryAnswer(answer.value.trim())
  if (!normalizedAnswer) {
    feedback.value = { correct: false, text: '请输入只包含 0 和 1 的二进制数。' }
    return
  }

  const correct = normalizedAnswer === expected.value
  feedback.value = {
    correct,
    text: correct
      ? `正确。${target.value} 连续除以 2 的余数从下往上读就是 ${expected.value}。`
      : `暂时不对。${target.value} 的结果是 ${expected.value}；请展开过程，检查每一步余数和读取方向。`,
  }
  showSteps.value = true
  emit('practice-result', correct)
}

function nextQuestion() {
  target.value = createPracticeNumber()
  answer.value = ''
  feedback.value = null
  showSteps.value = false
  emit('interaction')
}

function explainPractice() {
  if (!feedback.value) return
  const normalizedAnswer = normalizeBinaryAnswer(answer.value.trim()) || '0'
  emit('explain', {
    action: feedback.value.correct ? 'binary-correct' : 'binary-wrong',
    context: {
      target: target.value,
      answer: normalizedAnswer.padStart(6, '0'),
      correctAnswer: paddedExpected.value,
    },
  })
}
</script>

<template>
  <article class="lesson-card division-card">
    <div class="card-heading"><div><p class="section-label">REPEATED DIVISION BY 2</p><h2>十进制除以 2，倒推二进制</h2></div><span class="round-badge">课堂方法</span></div>
    <p class="module-copy">把被除数不断除以 2，记录每一步余数；当商变为 0 时，<strong>从最后一个余数向上读</strong>，就是二进制结果。</p>
    <div class="division-question"><span>请将</span><strong>{{ target }}</strong><span>转换为二进制</span></div>
    <label class="division-answer-label" for="binary-answer">最终二进制结果（无需补前导 0）</label>
    <input id="binary-answer" v-model="answer" class="binary-input" inputmode="numeric" maxlength="6" placeholder="例如：101011" @keyup.enter="checkAnswer" />
    <div class="practice-actions"><button class="primary-button" @click="checkAnswer">检查答案</button><button class="secondary-button" @click="revealSteps">查看除二过程</button><button class="secondary-button" @click="nextQuestion">换一道题</button></div>
    <div v-if="feedback" class="feedback" :class="{ correct: feedback.correct }"><p>{{ feedback.text }}</p><button class="text-button" :disabled="props.aiLoading" @click="explainPractice">{{ props.aiLoading ? 'AI 正在讲解…' : '让 AI 分析我的步骤' }}</button></div>

    <section v-if="showSteps" class="division-work" aria-label="除二取余过程">
      <div class="division-work-heading"><div><p class="section-label">WORKING STEPS</p><h3>逐次除以 2，记录余数</h3></div><span>余数从下往上读</span></div>
      <div class="division-steps"><div v-for="(step, index) in steps" :key="`${step.dividend}-${index}`" class="division-step"><span class="step-index">{{ index + 1 }}</span><code>{{ step.dividend }} ÷ 2 = {{ step.quotient }} …… <strong>{{ step.remainder }}</strong></code><small>余数 {{ step.remainder }}</small></div></div>
      <div class="reverse-result"><span>将余数反向读取</span><div class="remainder-flow"><b v-for="(remainder, index) in reverseRemainders" :key="index">{{ remainder }}</b></div><strong>{{ target }}<sub>10</sub> = {{ reverseRemainders }}<sub>2</sub></strong></div>
    </section>
  </article>
</template>
