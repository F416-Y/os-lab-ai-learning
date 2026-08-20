<script setup>
import { computed, ref } from 'vue'
import { parseUnixPermission } from '../lib/os'

const props = defineProps({ aiLoading: Boolean })
const emit = defineEmits(['interaction', 'explain'])

const code = ref('754')
const error = ref('')
const result = computed(() => {
  try {
    return parseUnixPermission(code.value)
  } catch {
    return null
  }
})

function validate() {
  if (!result.value) {
    error.value = '请输入三位八进制权限，例如 754。'
    return
  }
  error.value = ''
  emit('interaction')
}

function explainPermission() {
  if (!result.value) return
  emit('explain', { action: 'os-permission', context: result.value })
}
</script>

<template>
  <article class="lesson-card os-card">
    <div class="card-heading"><div><p class="section-label">FILE PERMISSIONS</p><h2>Unix 权限解析</h2></div><span class="round-badge">rwx</span></div>
    <p class="module-copy">输入三位八进制权限。每一位依次描述文件所有者、同组用户和其他用户；4=读、2=写、1=执行。</p>
    <div class="inline-form"><input v-model="code" maxlength="3" inputmode="numeric" aria-label="Unix 八进制权限" placeholder="例如 754" @keyup.enter="validate" /><button class="primary-button" @click="validate">解析权限</button></div>
    <p v-if="error" class="form-error">{{ error }}</p>
    <div v-if="result" class="permission-result"><div><small>所有者</small><strong>{{ result.owner }}</strong></div><div><small>同组用户</small><strong>{{ result.group }}</strong></div><div><small>其他用户</small><strong>{{ result.other }}</strong></div><code>-{{ result.symbolic }}</code></div>
    <button class="secondary-button" :disabled="props.aiLoading" @click="explainPermission">让 AI 解释权限含义</button>
  </article>
</template>
