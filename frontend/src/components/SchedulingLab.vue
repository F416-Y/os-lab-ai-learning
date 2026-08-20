<script setup>
import { computed, ref } from 'vue'
import { SAMPLE_PROCESSES, simulateFcfs, simulatePriorityNonPreemptive } from '../lib/os'

const props = defineProps({ aiLoading: Boolean })
const emit = defineEmits(['interaction', 'explain'])

const processes = ref(SAMPLE_PROCESSES.map((process) => ({ ...process })))
const algorithm = ref('fcfs')
const draft = ref({ arrival: '0', burst: '1', priority: '1' })
const formError = ref('')

const schedule = computed(() => (
  algorithm.value === 'fcfs'
    ? simulateFcfs(processes.value)
    : simulatePriorityNonPreemptive(processes.value)
))
const scheduleWidth = computed(() => Math.max(schedule.value.makespan, 1))

function nextProcessId() {
  const suffixes = processes.value
    .map((process) => Number(process.id.slice(1)))
    .filter(Number.isInteger)
  return `P${Math.max(0, ...suffixes) + 1}`
}

function addProcess() {
  const arrival = Number(draft.value.arrival)
  const burst = Number(draft.value.burst)
  const priority = Number(draft.value.priority)
  if (processes.value.length >= 8) {
    formError.value = '教学实验最多保留 8 个进程。'
    return
  }
  if (!Number.isInteger(arrival) || arrival < 0 || arrival > 99
    || !Number.isInteger(burst) || burst < 1 || burst > 99
    || !Number.isInteger(priority) || priority < 1 || priority > 9) {
    formError.value = '到达时间需为 0–99，运行时间需为 1–99，优先级需为 1–9 的整数。'
    return
  }
  processes.value = [...processes.value, { id: nextProcessId(), arrival, burst, priority }]
  formError.value = ''
  emit('interaction')
}

function removeProcess(id) {
  if (processes.value.length === 1) return
  processes.value = processes.value.filter((process) => process.id !== id)
  emit('interaction')
}

function resetProcesses() {
  processes.value = SAMPLE_PROCESSES.map((process) => ({ ...process }))
  draft.value = { arrival: '0', burst: '1', priority: '1' }
  formError.value = ''
  emit('interaction')
}

function setAlgorithm(nextAlgorithm) {
  algorithm.value = nextAlgorithm
  emit('interaction')
}

function explainSchedule() {
  emit('explain', {
    action: 'os-scheduling',
    context: {
      algorithm: algorithm.value === 'fcfs' ? 'FCFS' : '非抢占优先级',
      processes: processes.value.map((process) => ({ ...process })),
    },
  })
}
</script>

<template>
  <article class="lesson-card os-card">
    <div class="card-heading"><div><p class="section-label">CPU SCHEDULING</p><h2>进程调度实验</h2></div><span class="round-badge">CPU</span></div>
    <p class="module-copy">添加自己的进程，观察到达时间、运行时间和优先级如何改变 CPU 的执行顺序。优先级数值越小，代表优先级越高。</p>
    <div class="algorithm-buttons"><button :class="{ active: algorithm === 'fcfs' }" @click="setAlgorithm('fcfs')">FCFS</button><button :class="{ active: algorithm === 'priority' }" @click="setAlgorithm('priority')">非抢占优先级</button></div>
    <form class="process-form" @submit.prevent="addProcess">
      <label>到达<input v-model="draft.arrival" inputmode="numeric" aria-label="新进程到达时间" /></label>
      <label>运行<input v-model="draft.burst" inputmode="numeric" aria-label="新进程运行时间" /></label>
      <label>优先级<input v-model="draft.priority" inputmode="numeric" aria-label="新进程优先级" /></label>
      <button class="primary-button" type="submit">添加进程</button>
    </form>
    <p v-if="formError" class="form-error">{{ formError }}</p>
    <div class="process-table"><div class="table-row table-head"><span>进程</span><span>到达</span><span>运行</span><span>优先级</span><span>操作</span></div><div v-for="process in processes" :key="process.id" class="table-row process-data"><span>{{ process.id }}</span><span>{{ process.arrival }}</span><span>{{ process.burst }}</span><span>{{ process.priority }}</span><button class="remove-button" :disabled="processes.length === 1" @click="removeProcess(process.id)">删除</button></div></div>
    <button class="text-button reset-button" @click="resetProcesses">恢复教学样例</button>
    <div class="gantt"><div v-for="segment in schedule.segments" :key="segment.id" class="gantt-segment" :style="{ width: `${segment.duration / scheduleWidth * 100}%` }"><span>{{ segment.id }}</span><small>{{ segment.start }}–{{ segment.end }}</small></div></div>
    <p class="calculation-note">执行顺序：{{ schedule.segments.map((item) => item.id).join(' → ') }}；平均等待时间：{{ schedule.averageWaiting.toFixed(2) }} 个时间单位。</p>
    <button class="secondary-button" :disabled="props.aiLoading" @click="explainSchedule">让 AI 解释这次调度</button>
  </article>
</template>
