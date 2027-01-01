function parseCsvRows(text) {
  const rows = []
  let row = []
  let value = ''
  let quoted = false
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]
    if (character === '"') {
      if (quoted && text[index + 1] === '"') {
        value += '"'
        index += 1
      } else {
        quoted = !quoted
      }
    } else if (character === ',' && !quoted) {
      row.push(value.trim())
      value = ''
    } else if ((character === '\n' || character === '\r') && !quoted) {
      if (character === '\r' && text[index + 1] === '\n') index += 1
      row.push(value.trim())
      if (row.some((cell) => cell !== '')) rows.push(row)
      row = []
      value = ''
    } else {
      value += character
    }
  }
  row.push(value.trim())
  if (row.some((cell) => cell !== '')) rows.push(row)
  return rows
}

function normalizedQuestion(row) {
  return [row.question, row.option_a, row.option_b, row.option_c, row.option_d]
    .map((value) => String(value || '').trim().replace(/\s+/g, ' ').toLowerCase())
    .join('|')
}

export function parseQuestionsCsv(text) {
  const csvRows = parseCsvRows(String(text || '').replace(/^\uFEFF/, '').trim())
  if (csvRows.length < 2) return { rows: [], errors: ['CSV must include a header row and at least one question.'] }
  const headers = csvRows[0].map((header) => header.trim().toLowerCase())
  const required = ['question', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer']
  const missing = required.filter((header) => !headers.includes(header))
  if (missing.length) return { rows: [], errors: [`Missing required column(s): ${missing.join(', ')}`] }

  const rows = []
  const errors = []
  const fingerprints = new Set()
  csvRows.slice(1).forEach((values, index) => {
    const row = Object.fromEntries(headers.map((header, valueIndex) => [header, values[valueIndex] || '']))
    const rowNumber = index + 2
    if (!row.question || !row.option_a || !row.option_b || !row.option_c || !row.option_d) {
      errors.push(`Row ${rowNumber}: question and all four options are required.`)
    }
    if (!['A', 'B', 'C', 'D'].includes(String(row.correct_answer).trim().toUpperCase())) {
      errors.push(`Row ${rowNumber}: correct_answer must be A, B, C or D.`)
    }
    const options = ['option_a', 'option_b', 'option_c', 'option_d'].map((key) => row[key])
    if (options.every(Boolean) && new Set(options.map((option) => option.trim().toLowerCase())).size !== 4) {
      errors.push(`Row ${rowNumber}: options must be distinct.`)
    }
    const fingerprint = normalizedQuestion(row)
    if (fingerprints.has(fingerprint)) {
      errors.push(`Row ${rowNumber}: duplicate question found within this CSV.`)
    } else {
      fingerprints.add(fingerprint)
    }
    if (!errors.some((error) => error.startsWith(`Row ${rowNumber}:`))) rows.push(row)
  })
  return { rows, errors }
}
