import { describe, expect, it } from 'vitest'
import {
  answersToNumber,
  divideByTwoSteps,
  normalizeBinaryAnswer,
  numbersForWeight,
  toBinaryBits,
} from './binary'

describe('binary learning logic', () => {
  it('encodes the two boundaries with six bits', () => {
    expect(toBinaryBits(0)).toBe('000000')
    expect(toBinaryBits(63)).toBe('111111')
  })

  it('maps yes/no responses back to a decimal number', () => {
    expect(answersToNumber([true, false, true, false, true, true])).toBe(43)
  })

  it('builds each number sheet from the matching bit weight', () => {
    const sheet = numbersForWeight(8)
    expect(sheet).toContain(8)
    expect(sheet).toContain(63)
    expect(sheet).not.toContain(7)
  })

  it('derives 43 by repeated division and reads remainders bottom-up', () => {
    const steps = divideByTwoSteps(43)
    expect(steps).toEqual([
      { dividend: 43, quotient: 21, remainder: 1 },
      { dividend: 21, quotient: 10, remainder: 1 },
      { dividend: 10, quotient: 5, remainder: 0 },
      { dividend: 5, quotient: 2, remainder: 1 },
      { dividend: 2, quotient: 1, remainder: 0 },
      { dividend: 1, quotient: 0, remainder: 1 },
    ])
    expect(steps.map((step) => step.remainder).reverse().join('')).toBe('101011')
  })

  it('handles zero and accepts optional leading zeroes in an answer', () => {
    expect(divideByTwoSteps(0)).toEqual([{ dividend: 0, quotient: 0, remainder: 0 }])
    expect(normalizeBinaryAnswer('000101')).toBe('101')
    expect(normalizeBinaryAnswer('102')).toBeNull()
  })
})
