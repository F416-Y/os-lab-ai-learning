export const BIT_WEIGHTS = [32, 16, 8, 4, 2, 1]
export const MAX_VALUE = 63

export function toBinaryBits(value) {
  if (!Number.isInteger(value) || value < 0 || value > MAX_VALUE) {
    throw new RangeError(`value must be an integer between 0 and ${MAX_VALUE}`)
  }
  return value.toString(2).padStart(BIT_WEIGHTS.length, '0')
}

export function numbersForWeight(weight) {
  if (!BIT_WEIGHTS.includes(weight)) {
    throw new RangeError('weight must be one of the supported binary weights')
  }
  return Array.from({ length: MAX_VALUE + 1 }, (_, value) => value)
    .filter((value) => (value & weight) === weight)
}

export function answersToNumber(answers) {
  if (!Array.isArray(answers) || answers.length !== BIT_WEIGHTS.length) {
    throw new RangeError(`answers must contain ${BIT_WEIGHTS.length} boolean values`)
  }
  return answers.reduce(
    (total, answer, index) => total + (answer ? BIT_WEIGHTS[index] : 0),
    0,
  )
}

export function createPracticeNumber() {
  return Math.floor(Math.random() * (MAX_VALUE + 1))
}

export function divideByTwoSteps(value) {
  if (!Number.isInteger(value) || value < 0 || value > MAX_VALUE) {
    throw new RangeError(`value must be an integer between 0 and ${MAX_VALUE}`)
  }
  if (value === 0) {
    return [{ dividend: 0, quotient: 0, remainder: 0 }]
  }

  const steps = []
  let dividend = value
  while (dividend > 0) {
    const quotient = Math.floor(dividend / 2)
    const remainder = dividend % 2
    steps.push({ dividend, quotient, remainder })
    dividend = quotient
  }
  return steps
}

export function normalizeBinaryAnswer(answer) {
  if (typeof answer !== 'string' || !/^[01]+$/.test(answer)) {
    return null
  }
  return answer.replace(/^0+(?=.)/, '')
}
