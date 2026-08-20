export const SAMPLE_PROCESSES = [
  { id: 'P1', arrival: 0, burst: 5, priority: 2 },
  { id: 'P2', arrival: 1, burst: 3, priority: 1 },
  { id: 'P3', arrival: 2, burst: 2, priority: 3 },
]

export const PAGE_SIZE = 4096
export const PAGE_TABLE = {
  0: 3,
  1: 1,
  2: null,
  3: 7,
  4: 0,
  5: 4,
  6: null,
  7: 2,
}

function normalizeProcesses(processes) {
  if (!Array.isArray(processes) || processes.length === 0) {
    throw new RangeError('at least one process is required')
  }
  const ids = new Set()
  return processes.map((process) => {
    if (!process.id || typeof process.id !== 'string' || ids.has(process.id)
      || !Number.isInteger(process.arrival) || !Number.isInteger(process.burst)
      || !Number.isInteger(process.priority) || process.arrival < 0 || process.burst <= 0) {
      throw new RangeError('each process needs a unique id, arrival, burst, and priority')
    }
    ids.add(process.id)
    return { ...process }
  })
}

function createSchedule(processes, chooseNext) {
  const pending = normalizeProcesses(processes)
  const segments = []
  const metrics = []
  let time = 0

  while (pending.length > 0) {
    const available = pending.filter((process) => process.arrival <= time)
    if (available.length === 0) {
      time = Math.min(...pending.map((process) => process.arrival))
      continue
    }

    const selected = chooseNext(available)
    const index = pending.findIndex((process) => process.id === selected.id)
    pending.splice(index, 1)

    const start = time
    const end = start + selected.burst
    segments.push({ id: selected.id, start, end, duration: selected.burst })
    metrics.push({
      id: selected.id,
      waiting: start - selected.arrival,
      turnaround: end - selected.arrival,
      response: start - selected.arrival,
    })
    time = end
  }

  return {
    segments,
    metrics,
    averageWaiting: metrics.reduce((sum, item) => sum + item.waiting, 0) / metrics.length,
    makespan: time,
  }
}

export function simulateFcfs(processes = SAMPLE_PROCESSES) {
  return createSchedule(processes, (available) => (
    [...available].sort((a, b) => a.arrival - b.arrival || a.id.localeCompare(b.id))[0]
  ))
}

export function simulatePriorityNonPreemptive(processes = SAMPLE_PROCESSES) {
  return createSchedule(processes, (available) => (
    [...available].sort((a, b) => a.priority - b.priority || a.arrival - b.arrival || a.id.localeCompare(b.id))[0]
  ))
}

export function translateVirtualAddress(address, pageTable = PAGE_TABLE, pageSize = PAGE_SIZE) {
  if (!Number.isInteger(address) || address < 0 || !Number.isInteger(pageSize) || pageSize <= 0) {
    throw new RangeError('address and page size must be valid non-negative integers')
  }
  const page = Math.floor(address / pageSize)
  const offset = address % pageSize
  if (!(page in pageTable) || pageTable[page] === null || pageTable[page] === undefined) {
    return { page, offset, pageFault: true, frame: null, physicalAddress: null }
  }
  const frame = pageTable[page]
  return {
    page,
    offset,
    pageFault: false,
    frame,
    physicalAddress: frame * pageSize + offset,
  }
}

const PERMISSION_BITS = {
  0: '---',
  1: '--x',
  2: '-w-',
  3: '-wx',
  4: 'r--',
  5: 'r-x',
  6: 'rw-',
  7: 'rwx',
}

export function parseUnixPermission(code) {
  const normalized = String(code).trim()
  if (!/^[0-7]{3}$/.test(normalized)) {
    throw new RangeError('permission must be a three-digit octal number')
  }
  const [owner, group, other] = [...normalized].map((digit) => PERMISSION_BITS[digit])
  return {
    code: normalized,
    owner,
    group,
    other,
    symbolic: `${owner}${group}${other}`,
  }
}
