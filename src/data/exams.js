const sharedQuestions = [
  { id: 'q1', prompt: 'If 3x + 5 = 20, what is the value of x?', options: ['3', '5', '7', '15'], answer: 1, explanation: 'Subtract 5 from both sides and divide by 3: x = 15 / 3 = 5.' },
  { id: 'q2', prompt: 'Which statement best describes a function?', options: ['Every input has exactly one output', 'Every output has exactly one input', 'Inputs and outputs must be equal', 'A function must always be linear'], answer: 0, explanation: 'A function maps each input in its domain to exactly one output.' },
  { id: 'q3', prompt: 'What is the gradient of the line y = 4x - 2?', options: ['-2', '2', '4', '6'], answer: 2, explanation: 'In y = mx + c, m is the gradient. Here m = 4.' },
  { id: 'q4', prompt: 'Which value is equivalent to 0.75 as a fraction in simplest form?', options: ['1/4', '2/3', '3/4', '4/5'], answer: 2, explanation: '0.75 is 75/100, which simplifies to 3/4.' },
  { id: 'q5', prompt: 'The area of a rectangle is calculated by:', options: ['2(length + width)', 'length × width', 'length ÷ width', 'length + width'], answer: 1, explanation: 'The area of a rectangle is its length multiplied by its width.' },
  { id: 'q6', prompt: 'What is the next prime number after 11?', options: ['12', '13', '14', '15'], answer: 1, explanation: '13 is the next integer after 11 with exactly two positive factors.' },
  { id: 'q7', prompt: 'If a = 2 and b = 3, what is a² + b²?', options: ['5', '10', '13', '25'], answer: 2, explanation: 'a² + b² = 2² + 3² = 4 + 9 = 13.' },
  { id: 'q8', prompt: 'Which graph represents a constant function?', options: ['A horizontal line', 'A vertical line', 'A parabola', 'A circle'], answer: 0, explanation: 'A constant function has the same output for every input, so its graph is horizontal.' },
]

const multiSubjectQuestions = [
  { id: 'mixed-mth', prompt: 'If 3x + 5 = 20, what is x?', options: ['3', '5', '7', '15'], answer: 1, explanation: 'Subtract 5 from both sides, then divide by 3: x = 15 / 3 = 5.', subject: 'MTH 101' },
  { id: 'mixed-phy', prompt: 'Which quantity is measured in newtons?', options: ['Force', 'Energy', 'Power', 'Mass'], answer: 0, explanation: 'The newton is the SI unit of force.', subject: 'PHY 101' },
  { id: 'mixed-chm', prompt: 'What is the charge of an electron?', options: ['Positive', 'Negative', 'Neutral', 'Variable'], answer: 1, explanation: 'An electron carries a negative electric charge.', subject: 'CHEM 101' },
  { id: 'mixed-bio', prompt: 'Which structure controls cell activities?', options: ['Nucleus', 'Cell wall', 'Vacuole', 'Cytoplasm'], answer: 0, explanation: 'The nucleus contains genetic information and directs most cell activities.', subject: 'BIO 101' },
  { id: 'mixed-gst', prompt: 'Which word is the plural of "analysis"?', options: ['Analysises', 'Analyses', 'Analysises', 'Analysis'], answer: 1, explanation: 'The plural of analysis is analyses.', subject: 'GST 101' },
]

export const examCatalog = {
  'multi-subject': { title: 'Five-subject mixed practice', courseCode: 'Mixed subjects', mode: 'Practice', durationMinutes: null, questions: multiSubjectQuestions },
  'mth-algebra': { title: 'Algebra basics', courseCode: 'MTH 101', mode: 'Practice', durationMinutes: null, questions: sharedQuestions },
  'mth-functions': { title: 'Functions and graphs', courseCode: 'MTH 101', mode: 'Practice', durationMinutes: null, questions: sharedQuestions.map((question, index) => ({ ...question, id: `functions-${index + 1}` })) },
  'mth-revision': { title: 'MTH 101 revision test', courseCode: 'MTH 101', mode: 'Examination', durationMinutes: 45, questions: sharedQuestions },
  'phy-motion': { title: 'Motion and forces', courseCode: 'PHY 101', mode: 'Practice', durationMinutes: null, questions: sharedQuestions.map((question, index) => ({ ...question, id: `motion-${index + 1}`, prompt: `Physics practice question ${index + 1}: ${question.prompt}`, explanation: 'This demonstration explanation will be replaced with the official course explanation.' })) },
  'phy-energy': { title: 'Work, energy and power', courseCode: 'PHY 101', mode: 'Practice', durationMinutes: null, questions: sharedQuestions.map((question, index) => ({ ...question, id: `energy-${index + 1}` })) },
  'chm-atoms': { title: 'Atomic structure', courseCode: 'CHEM 101', mode: 'Practice', durationMinutes: null, questions: sharedQuestions.map((question, index) => ({ ...question, id: `atoms-${index + 1}`, prompt: `Chemistry practice question ${index + 1}: ${question.prompt}` })) },
  'chm-bonding': { title: 'Chemical bonding', courseCode: 'CHEM 101', mode: 'Practice', durationMinutes: null, questions: sharedQuestions.map((question, index) => ({ ...question, id: `bonding-${index + 1}` })) },
  'bio-cells': { title: 'Cell biology', courseCode: 'BIO 101', mode: 'Practice', durationMinutes: null, questions: sharedQuestions.map((question, index) => ({ ...question, id: `cells-${index + 1}` })) },
  'gst-english': { title: 'Comprehension and usage', courseCode: 'GST 101', mode: 'Practice', durationMinutes: null, questions: sharedQuestions.map((question, index) => ({ ...question, id: `english-${index + 1}` })) },
  'gst-102-english': { title: 'Academic writing and vocabulary', courseCode: 'GST 102', mode: 'Practice', durationMinutes: null, questions: sharedQuestions.map((question, index) => ({ ...question, id: `gst102-${index + 1}` })) },
  'gst-103-english': { title: 'Advanced comprehension', courseCode: 'GST 103', mode: 'Practice', durationMinutes: null, questions: sharedQuestions.map((question, index) => ({ ...question, id: `gst103-${index + 1}` })) },
}

export function getExam(testId) { return examCatalog[testId] }
