import assert from 'node:assert/strict'
import { parseQuestionsCsv } from '../src/utils/csv.js'
import { formatTime, getScore } from '../src/utils/exam.js'

const questions = [
  { id: 'one', answer: 0 },
  { id: 'two', answer: 2 },
  { id: 'three', answer: 1 },
]

assert.equal(getScore(questions, { one: 0, two: 2, three: 1 }), 3)
assert.equal(getScore(questions, { one: 1, two: 2 }), 1)
assert.equal(formatTime(0), '00:00')
assert.equal(formatTime(125), '02:05')

const validCsv = 'question,option_a,option_b,option_c,option_d,correct_answer\nWhat is 2+2?,1,2,3,4,D'
const validResult = parseQuestionsCsv(validCsv)
assert.equal(validResult.rows.length, 1)
assert.equal(validResult.errors.length, 0)

const invalidCsv = 'question,option_a,option_b,option_c,option_d,correct_answer\nIncomplete,1,2,,,E'
const invalidResult = parseQuestionsCsv(invalidCsv)
assert.equal(invalidResult.rows.length, 0)
assert.equal(invalidResult.errors.length, 2)

const quotedCsv = 'question,option_a,option_b,option_c,option_d,correct_answer\n"What is A, B, C?",A,B,C,D,A'
const quotedResult = parseQuestionsCsv(quotedCsv)
assert.equal(quotedResult.rows.length, 1)
assert.equal(quotedResult.errors.length, 0)

const duplicateCsv = 'question,option_a,option_b,option_c,option_d,correct_answer\nSame question?,A,B,C,D,A\nSame question?,A,B,C,D,A'
const duplicateResult = parseQuestionsCsv(duplicateCsv)
assert.equal(duplicateResult.rows.length, 1)
assert.equal(duplicateResult.errors.length, 1)

console.log('Core tests passed: scoring, timer formatting and CSV validation.')
