"""在隔离副本中验证本次指定的文件，通过后自动提交到当前本地分支。"""
import argparse
import os
from pathlib import Path
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
GAME = Path('outputs/星愿刮刮乐-动效优化版.html')


def git(*args, env=None):
    return subprocess.check_output(['git', '--literal-pathspecs', *args], cwd=ROOT,
                                   env=env, text=True, encoding='utf-8').rstrip('\n')


def validate(folder):
    work = folder / 'work'
    subprocess.run([sys.executable, 'finish_test.py'], cwd=work, check=True)
    env = dict(os.environ, NODE_PATH=str(ROOT / 'work/node_modules'))
    original = (folder / GAME).read_bytes()
    subprocess.run([sys.executable, 'build.py'], cwd=work, check=True)
    if (folder / GAME).read_bytes() != original:
        sys.exit('交付页面与本次源码不一致。请运行 python3 work/build.py 并将更新的 HTML 纳入本次提交。')
    subprocess.run(['node', '--check', 'app-check.js'], cwd=work, check=True)
    for test in ('tab-test.cjs', 'test.cjs', 'grand-test.cjs', 'reward-test.cjs', 'pause-test.cjs', 'checkin-test.cjs',
                 'music-test.cjs', 'series-pixels.cjs'):
        print('验证', test, flush=True)
        subprocess.run(['node', test], cwd=work, env=env, check=True)


def finish(message, files):
    if not message.strip():
        sys.exit('请提供提交说明。')
    if Path(git('rev-parse', '--show-toplevel')) != ROOT:
        sys.exit('当前项目不是 Git 仓库根目录。')
    if any(Path(f).is_absolute() or '..' in Path(f).parts or (ROOT / f).is_dir() for f in files):
        sys.exit('请逐个传入相对项目根目录的文件路径。')
    head = git('rev-parse', 'HEAD')

    def snapshot(env):
        if git('rev-parse', 'HEAD') != head or git('diff', '--cached', '--name-only', '--', *files):
            sys.exit('当前提交已变更或指定文件已有暂存内容，已保留现状。')
        git('read-tree', head, env=env)
        git('add', '-A', '--', *files, env=env)
        return git('write-tree', env=env)

    with tempfile.TemporaryDirectory(prefix='lucky-orbit-') as temp:
        folder = Path(temp) / 'project'
        env = dict(os.environ, GIT_INDEX_FILE=str(Path(temp) / 'index'))
        tree = snapshot(env)
        if tree == git('rev-parse', 'HEAD^{tree}'):
            print('没有改动，跳过提交。')
            return
        git('diff', '--cached', '--check', env=env)
        git('checkout-index', '--all', '--prefix=' + str(folder) + '/', env=env)
        validate(folder)
        if snapshot(env) != tree:
            sys.exit('验证过程中指定文件有变化，本次未提交。')

    # --only 让其他已经暂存的文件留在暂存区。新文件只需先登记路径。
    new = git('ls-files', '--others', '--exclude-standard', '-z', '--', *files)
    if new:
        git('add', '--intent-to-add', '--', *new.rstrip('\0').split('\0'))
    print(git('commit', '--only', '-m', message, '--', *files))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('-m', '--message', required=True)
    parser.add_argument('files', nargs='+')
    args = parser.parse_args()
    try:
        finish(args.message, args.files)
    except subprocess.CalledProcessError as error:
        if error.output:
            print(error.output, file=sys.stderr)
        sys.exit(f'验证或本地提交失败，退出码 {error.returncode}。')
