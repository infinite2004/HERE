import { copyFile } from 'node:fs/promises'
import process from 'node:process'
import { build } from 'vite'

const base = process.env.PAGES_BASE ?? '/HERE/'
await build({ base: `${base.replace(/\/$/, '')}/` })
await copyFile('dist/index.html', 'dist/404.html')
