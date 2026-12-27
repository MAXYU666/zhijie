/**
 * 一键发布：npm run deploy
 *
 * 做三件事：
 *   1. 构建生产版本（vite build）
 *   2. 把构建结果拷到一个临时目录，单独建一个提交
 *   3. 强制推送到本仓库的 gh-pages 分支 —— GitHub Pages 就从那里取页面
 *
 * 要求：本机已安装 git，且当前仓库的 origin 指向你自己的 GitHub 仓库。
 */
import { execSync } from 'node:child_process'
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' })

const remote = execSync('git remote get-url origin', { encoding: 'utf8' }).trim()
console.log(`→ 目标仓库：${remote}`)

console.log('→ 构建中…')
run('npm run build')

const work = mkdtempSync(join(tmpdir(), 'zhijie-deploy-'))
cpSync('dist', work, { recursive: true })
writeFileSync(join(work, '.nojekyll'), '')

console.log('→ 提交 gh-pages…')
run('git init -b gh-pages', work)
run('git add -A', work)
run('git -c user.name=deploy -c user.email=deploy@local commit -m "publish" --no-verify -q', work)
run(`git push -f "${remote}" gh-pages`, work)

rmSync(work, { recursive: true, force: true })
console.log('✓ 已发布，稍等十几秒 GitHub Pages 就会刷新。')
