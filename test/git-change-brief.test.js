import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../bin/git-change-brief.js', import.meta.url))

function run(cwd, executable, args) {
  const result = spawnSync(executable, args, { cwd, encoding: 'utf8' })
  if (result.error) throw result.error
  return result
}

function git(root, ...args) {
  const result = run(root, 'git', ['--no-optional-locks', ...args])
  assert.equal(result.status, 0, result.stderr)
  return result.stdout
}

function directory(t) {
  const root = mkdtempSync(join(tmpdir(), 'brief fixture '))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  return root
}

function repository(t) {
  const root = directory(t)
  git(root, 'init', '-q')
  writeFileSync(join(root, 'both.txt'), 'before')
  writeFileSync(join(root, 'old name.txt'), 'old')
  git(root, 'add', '.')
  git(root, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid',
    'commit', '-qm', 'initial files')
  return root
}

function makeChanges(root) {
  writeFileSync(join(root, 'both.txt'), 'staged')
  git(root, 'add', 'both.txt')
  writeFileSync(join(root, 'both.txt'), 'staged then changed again')
  writeFileSync(join(root, 'untracked file.txt'), 'new')
  writeFileSync(join(root, 'back`tick.txt'), 'special markdown')
  git(root, 'mv', 'old name.txt', 'new name.txt')
}

test('mixed case, repeated status, complete paths and renames', (t) => {
  const root = repository(t)
  makeChanges(root)
  const result = run(root, process.execPath, [cli])
  assert.equal(result.status, 0, result.stderr)
  const staged = result.stdout.split('## 已暂存\n')[1].split('## 未暂存\n')[0]
  const working = result.stdout.split('## 未暂存\n')[1].split('## 未跟踪\n')[0]
  const untracked = result.stdout.split('## 未跟踪\n')[1]
  assert.ok(staged.includes('- `both.txt`'))
  assert.ok(working.includes('- `both.txt`'))
  assert.ok(staged.includes('- `old name.txt` → `new name.txt`'))
  assert.ok(untracked.includes('- `untracked file.txt`'))
  assert.ok(untracked.includes('- ``back`tick.txt``'))
})

test('running from a subdirectory shows root-level changes', (t) => {
  const root = repository(t)
  mkdirSync(join(root, 'sub'))
  writeFileSync(join(root, 'root file.txt'), 'from root')
  const result = run(join(root, 'sub'), process.execPath, [cli])
  assert.equal(result.status, 0, result.stderr)
  assert.ok(result.stdout.includes('- `root file.txt`'))
})

test('leaves the Git index, working files and status unchanged', (t) => {
  const root = repository(t)
  makeChanges(root)
  const index = readFileSync(join(root, '.git', 'index'))
  const content = readFileSync(join(root, 'both.txt'))
  const status = git(root, 'status', '--porcelain=v1', '-z')
  const result = run(root, process.execPath, [cli])
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(readFileSync(join(root, '.git', 'index')), index)
  assert.deepEqual(readFileSync(join(root, 'both.txt')), content)
  assert.equal(git(root, 'status', '--porcelain=v1', '-z'), status)
})

test('clean Git workspace reports no change', (t) => {
  const result = run(repository(t), process.execPath, [cli])
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /工作区无改动。/)
})

test('outside a Git workspace reports an error and exits nonzero', (t) => {
  const result = run(directory(t), process.execPath, [cli])
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Git 改动简报失败/)
  assert.equal(result.stdout, '')
})
