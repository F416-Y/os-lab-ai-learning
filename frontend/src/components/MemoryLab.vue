<script setup>
import { ref } from 'vue'
import { PAGE_SIZE, PAGE_TABLE, translateVirtualAddress } from '../lib/os'

const props = defineProps({ aiLoading: Boolean })
const emit = defineEmits(['interaction', 'explain'])

const address = ref('4101')
const result = ref(null)
const error = ref('')

function translate() {
  const value = Number(address.value)
  if (!Number.isInteger(value) || value < 0) {
    result.value = null
    error.value = '请输入非负整数形式的虚拟地址。'
    return
  }
  error.value = ''
  result.value = translateVirtualAddress(value)
  emit('interaction')
}

function explainMemory() {
  if (!result.value) return
  emit('explain', {
    action: 'os-memory',
    context: {
      address: Number(address.value),
      page: result.value.page,
      offset: result.value.offset,
      frame: result.value.frame,
      physicalAddress: result.value.physicalAddress,
      pageFault: result.value.pageFault,
      pageSize: PAGE_SIZE,
    },
  })
}
</script>

<template>
  <article class="lesson-card os-card">
    <div class="card-heading"><div><p class="section-label">VIRTUAL MEMORY</p><h2>分页地址转换</h2></div><span class="round-badge">MMU</span></div>
    <p class="module-copy">页大小固定为 {{ PAGE_SIZE }} B。输入虚拟地址，观察它如何拆成页号和页内偏移，再查询教学页表。</p>
    <div class="inline-form"><input v-model="address" inputmode="numeric" aria-label="虚拟地址" placeholder="虚拟地址，例如 4101" @keyup.enter="translate" /><button class="primary-button" @click="translate">翻译地址</button></div>
    <p v-if="error" class="form-error">{{ error }}</p>
    <div v-if="result" class="translation-result" :class="{ fault: result.pageFault }"><template v-if="result.pageFault"><strong>缺页（page fault）</strong><span>虚拟页 {{ result.page }} 当前没有映射到物理帧，需要由操作系统处理。</span></template><template v-else><span>页号 <strong>{{ result.page }}</strong> · 页内偏移 <strong>{{ result.offset }}</strong></span><span>页表映射到物理帧 <strong>{{ result.frame }}</strong>，物理地址为 <strong>{{ result.physicalAddress }}</strong></span></template></div>
    <p class="table-caption">教学页表：{{ Object.entries(PAGE_TABLE).map(([page, frame]) => `页 ${page} → ${frame ?? '缺页'}`).join(' ｜ ') }}</p>
    <button v-if="result" class="secondary-button" :disabled="props.aiLoading" @click="explainMemory">让 AI 解释地址翻译</button>
  </article>
</template>
