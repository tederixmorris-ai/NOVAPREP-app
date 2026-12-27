export function getScore(questions, answers) {
  return questions.reduce((score, question) => score + (answers[question.id] === question.answer ? 1 : 0), 0)
}

export function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0')
  const seconds = Math.max(totalSeconds % 60, 0).toString().padStart(2, '0')
  return `${minutes}:${seconds}`
}
