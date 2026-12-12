#!/usr/bin/env node
import { spawnSync } from 'node:child_process'

const unmerged = new Set(['DD', 'AU', 'UD', 'UA', 'DU', 'AA', 'UU'])
const renamed = (status) => status === 'R' || status === 'C'

function git(args, cwd = process.cwd()) {
  const result = spawnSync('git', ['--no-optional-locks', ...args], {
    cwd, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
  })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(result.stderr.trim() || 'Git 命令执行失败')
  return result.stdout
}

function codeSpan(path) {
  const printable = path.replace(/[\r\n\t]/g, (character) => ({ '\r': '\\r', '\n': '\\n', '\t': '\\t' })[character])
  const longest = Math.max(0, ...(printable.match(/`+/g) ?? []).map((run) => run.length))
  const marker = '`'.repeat(longest + 1)
  const padding = /^\s|`$|^`|\s$/.test(printable) && !/^ +$/.test(printable) ? ' ' : ''
  return `${marker}${padding}${printable}${padding}${marker}`
}

function brief(status) {
  const groups = new Map([['已暂存', []], ['未暂存', []], ['未跟踪', []]])
  const fields = status.split('\0')
  for (let index = 0; index < fields.length - 1; index++) {
    const record = fields[index]
    const [staged, working] = record
    const path = codeSpan(record.slice(3))
    if (`${staged}${working}` === '??') {
      groups.get('未跟踪').push(path)
      continue
    }
    if (unmerged.has(`${staged}${working}`)) {
      groups.get('未暂存').push(`${path}（合并冲突）`)
      continue
    }
    const original = renamed(staged) || renamed(working) ? codeSpan(fields[++index]) : undefined
    if (staged !== ' ') groups.get('已暂存').push(renamed(staged) ? `${original} → ${path}` : path)
    if (working !== ' ') groups.get('未暂存').push(renamed(working) ? `${original} → ${path}` : path)
  }

  const sections = ['# Git 改动简报']
  for (const [title, items] of groups) {
    if (items.length) sections.push(`## ${title}\n\n${items.map((path) => `- ${path}`).join('\n')}`)
  }
  if (sections.length === 1) sections.push('工作区无改动。')
  return sections.join('\n\n')
}

try {
  const root = git(['rev-parse', '--show-toplevel']).replace(/\r?\n$/, '')
  const status = git(['status', '--porcelain=v1', '-z', '--untracked-files=all', '--find-renames'], root)
  console.log(brief(status))
} catch (error) {
  console.error(`Git 改动简报失败：${error.message}`)
  process.exitCode = 1
}
