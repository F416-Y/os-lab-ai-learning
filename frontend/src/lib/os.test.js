import { describe, expect, it } from 'vitest'
import {
  PAGE_SIZE,
  parseUnixPermission,
  simulateFcfs,
  simulatePriorityNonPreemptive,
  translateVirtualAddress,
} from './os'

describe('operating system learning simulators', () => {
  it('calculates FCFS scheduling in arrival order', () => {
    const schedule = simulateFcfs()
    expect(schedule.segments.map((segment) => segment.id)).toEqual(['P1', 'P2', 'P3'])
    expect(schedule.metrics.map((metric) => metric.waiting)).toEqual([0, 4, 6])
    expect(schedule.averageWaiting).toBeCloseTo(10 / 3)
  })

  it('selects the smallest priority value when the CPU becomes free', () => {
    const schedule = simulatePriorityNonPreemptive()
    expect(schedule.segments.map((segment) => segment.id)).toEqual(['P1', 'P2', 'P3'])
    expect(schedule.segments[1]).toMatchObject({ start: 5, end: 8 })
  })

  it('translates a present page and flags a page fault', () => {
    expect(translateVirtualAddress(PAGE_SIZE + 5)).toMatchObject({
      page: 1,
      offset: 5,
      frame: 1,
      physicalAddress: PAGE_SIZE + 5,
      pageFault: false,
    })
    expect(translateVirtualAddress(PAGE_SIZE * 2 + 3)).toMatchObject({
      page: 2,
      offset: 3,
      pageFault: true,
      physicalAddress: null,
    })
  })

  it('parses Unix octal permission into symbolic permissions', () => {
    expect(parseUnixPermission('754')).toEqual({
      code: '754',
      owner: 'rwx',
      group: 'r-x',
      other: 'r--',
      symbolic: 'rwxr-xr--',
    })
  })

  it('changes the non-preemptive priority order for custom processes', () => {
    const processes = [
      { id: 'P1', arrival: 0, burst: 4, priority: 2 },
      { id: 'P2', arrival: 1, burst: 3, priority: 3 },
      { id: 'P3', arrival: 1, burst: 1, priority: 1 },
    ]
    expect(simulateFcfs(processes).segments.map((segment) => segment.id)).toEqual(['P1', 'P2', 'P3'])
    expect(simulatePriorityNonPreemptive(processes).segments.map((segment) => segment.id)).toEqual(['P1', 'P3', 'P2'])
  })
})
