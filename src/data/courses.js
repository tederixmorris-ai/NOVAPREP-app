export const courses = [
  {
    code: 'MTH 101',
    title: 'Elementary Mathematics',
    department: 'General Studies',
    lecturer: 'Dr. A. Yusuf',
    description: 'Build a dependable foundation in algebra, functions, trigonometry and introductory calculus.',
    progress: 74,
    questions: 120,
    tests: 8,
    color: 'blue',
    testsAvailable: [
      { id: 'mth-algebra', title: 'Algebra basics', questions: 20, duration: '25 min', mode: 'Practice', difficulty: 'Starter' },
      { id: 'mth-functions', title: 'Functions and graphs', questions: 25, duration: '30 min', mode: 'Practice', difficulty: 'Intermediate' },
      { id: 'mth-revision', title: 'MTH 101 revision test', questions: 40, duration: '45 min', mode: 'Examination', difficulty: 'Mixed' },
    ],
  },
  {
    code: 'PHY 101',
    title: 'Introductory Physics',
    department: 'Physical Sciences',
    lecturer: 'Dr. I. Okafor',
    description: 'Explore motion, forces, energy and the physical principles that explain the world around us.',
    progress: 48,
    questions: 84,
    tests: 5,
    color: 'cyan',
    testsAvailable: [
      { id: 'phy-motion', title: 'Motion and forces', questions: 20, duration: '25 min', mode: 'Practice', difficulty: 'Starter' },
      { id: 'phy-energy', title: 'Work, energy and power', questions: 20, duration: '25 min', mode: 'Practice', difficulty: 'Intermediate' },
    ],
  },
  {
    code: 'CHEM 101',
    title: 'Introductory Chemistry',
    department: 'Physical Sciences',
    lecturer: 'Prof. B. Adeyemi',
    description: 'Practise atomic structure, periodic trends, chemical bonding and the language of chemistry.',
    progress: 32,
    questions: 72,
    tests: 4,
    color: 'violet',
    testsAvailable: [
      { id: 'chm-atoms', title: 'Atomic structure', questions: 20, duration: '25 min', mode: 'Practice', difficulty: 'Starter' },
      { id: 'chm-bonding', title: 'Chemical bonding', questions: 20, duration: '25 min', mode: 'Practice', difficulty: 'Intermediate' },
    ],
  },
  {
    code: 'BIO 101',
    title: 'General Biology',
    department: 'Life Sciences',
    lecturer: 'Dr. K. Ibrahim',
    description: 'Review the fundamentals of cells, genetics, ecology and the systems that support life.',
    progress: 19,
    questions: 68,
    tests: 4,
    color: 'emerald',
    testsAvailable: [{ id: 'bio-cells', title: 'Cell biology', questions: 20, duration: '25 min', mode: 'Practice', difficulty: 'Starter' }],
  },
  {
    code: 'GST 101',
    title: 'Use of English',
    department: 'General Studies',
    lecturer: 'Mrs. E. Bello',
    description: 'Strengthen comprehension, grammar, vocabulary and academic communication skills.',
    progress: 0,
    questions: 60,
    tests: 3,
    color: 'orange',
    testsAvailable: [{ id: 'gst-english', title: 'Comprehension and usage', questions: 20, duration: '25 min', mode: 'Practice', difficulty: 'Starter' }],
  },
  {
    code: 'GST 102',
    title: 'Use of English II',
    department: 'General Studies',
    lecturer: 'Mrs. E. Bello',
    description: 'Develop stronger academic writing, vocabulary, comprehension and communication skills.',
    progress: 0,
    questions: 60,
    tests: 3,
    color: 'orange',
    testsAvailable: [{ id: 'gst-102-english', title: 'Academic writing and vocabulary', questions: 20, duration: '25 min', mode: 'Practice', difficulty: 'Intermediate' }],
  },
  {
    code: 'GST 103',
    title: 'Use of English III',
    department: 'General Studies',
    lecturer: 'Mrs. E. Bello',
    description: 'Practise advanced comprehension, critical reading and clear academic expression.',
    progress: 0,
    questions: 60,
    tests: 3,
    color: 'orange',
    testsAvailable: [{ id: 'gst-103-english', title: 'Advanced comprehension', questions: 20, duration: '25 min', mode: 'Practice', difficulty: 'Advanced' }],
  },
]

export function normalizeCourseCode(code) {
  const normalized = String(code || '').trim().toUpperCase().replace(/\s+/g, ' ')
  return normalized.startsWith('CHM ') ? `CHEM ${normalized.slice(4)}` : normalized
}

export function getCourse(code) {
  return courses.find((course) => normalizeCourseCode(course.code) === normalizeCourseCode(code))
}
