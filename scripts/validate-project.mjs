import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const required = [
  'package.json', 'index.html', 'src/App.jsx', 'src/main.jsx', 'src/lib/supabase.js',
  'supabase/migrations/001_initial_schema.sql', 'README.md', '.env.example',
]
const missing = required.filter((file) => !existsSync(join(root, file)))
const packageJson = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const requiredScripts = ['dev', 'build', 'lint']
const absentScripts = requiredScripts.filter((script) => !packageJson.scripts?.[script])

if (missing.length || absentScripts.length) {
  if (missing.length) console.error(`Missing files: ${missing.join(', ')}`)
  if (absentScripts.length) console.error(`Missing scripts: ${absentScripts.join(', ')}`)
  process.exit(1)
}

console.log(`NOVAPREP validation passed: ${required.length} required project files and ${requiredScripts.length} core scripts found.`)
