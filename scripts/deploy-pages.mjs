/**
 * 把 dist/ 发布到 gh-pages 分支（GitHub Pages 源）。
 * 用法：npm run deploy
 * 说明：需要本机有 git；找不到 git 时会尝试常见路径。
 */
import { execFileSync, execSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const OWNER_REPO = 'feifeigongzhu123/lumicard';
const AUTHOR = [
  '-c',
  'user.name=feifeigongzhu123',
  '-c',
  'user.email=feifeigongzhu123@users.noreply.github.com',
];

function gitBin() {
  const candidates = [
    process.env.GIT_BIN,
    'git',
    'D:/AI/ZCode/tools/PortableGit/bin/git.exe',
    'C:/Program Files/Git/cmd/git.exe',
  ].filter(Boolean);
  for (const bin of candidates) {
    try {
      execFileSync(bin, ['--version'], { stdio: 'ignore' });
      return bin;
    } catch {
      /* try next */
    }
  }
  throw new Error('找不到 git，请安装 Git 或设置 GIT_BIN');
}

const git = gitBin();
const run = (args, cwd) => execFileSync(git, args, { cwd, stdio: 'inherit' });

const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8'));

console.log(`> 构建 v${pkg.version}`);
execSync('npm run build', { stdio: 'inherit' });

const dist = join(process.cwd(), 'dist');
if (!existsSync(dist)) throw new Error('dist 不存在，构建失败');

const work = mkdtempSync(join(tmpdir(), 'lumicard-pages-'));
console.log('> 准备发布目录', work);
cpSync(dist, work, { recursive: true });
writeFileSync(join(work, 'VERSION'), `${pkg.version}\n`);

run(['init', '-b', 'gh-pages'], work);
run(['add', '-A'], work);
try {
  run([...AUTHOR, 'commit', '-m', `deploy: v${pkg.version}`], work);
} catch {
  console.log('没有变更，跳过提交');
}
run(['remote', 'add', 'origin', `https://github.com/${OWNER_REPO}.git`], work);
run(['push', '-f', 'origin', 'gh-pages'], work);

rmSync(work, { recursive: true, force: true });
console.log(`\n✅ 已发布 v${pkg.version}：https://feifeigongzhu123.github.io/lumicard/`);
